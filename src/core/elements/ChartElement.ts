import { BaseElement } from './BaseElement'
import type {
  ChartElementSchema,
  ChartEventBinding,
  EChartsOptionRecord,
  EChartsRendererType,
  EChartsSetOptionOpts
} from '../types/schema'
import { OptionMerger } from '../option/OptionMerger'
import { buildScopeEntries } from '../engine/GlobalVariableRuntime'

const defaultMerger = new OptionMerger()

function compileFormatterString(
  formatter: unknown,
  globalVars?: Record<string, unknown>
): unknown {
  if (typeof formatter !== 'string') return formatter
  const raw = formatter.trim()
  if (!raw) return formatter
  const varsObj = globalVars ?? {}
  const looksLikeArrowOrFn =
    raw.startsWith('(') ||
    raw.startsWith('function') ||
    /^[a-zA-Z_$][\w$]*\s*=>/.test(raw)
  if (looksLikeArrowOrFn) {
    try {
      const scope = buildScopeEntries(varsObj, ['vars'])
      const fn = new Function('vars', ...scope.names, `return (${raw})`)(varsObj, ...scope.values)
      if (typeof fn === 'function') {
        return (...args: any[]) => {
          try {
            return fn(...args)
          } catch {
            return ''
          }
        }
      }
    } catch (err) {
      console.warn(`[ChartDesk] formatter compile error:`, err)
    }
  } else if (/\breturn\b/.test(raw)) {
    try {
      const scope = buildScopeEntries(varsObj, ['params', 'ticket', 'callback', 'vars'])
      const inner = new Function('params', 'ticket', 'callback', 'vars', ...scope.names, raw)
      return (params: any, ticket?: any, callback?: any) => {
        try {
          return inner(params, ticket, callback, varsObj, ...scope.values)
        } catch {
          return ''
        }
      }
    } catch (err) {
      console.warn(`[ChartDesk] formatter body compile error:`, err)
    }
  }
  return formatter
}

export class ChartElement extends BaseElement<ChartElementSchema> {
  public readonly type = 'echarts' as const
  public option: EChartsOptionRecord
  public inheritGlobalOption: boolean
  public renderer: EChartsRendererType
  public setOptionOpts: EChartsSetOptionOpts
  public events: ChartEventBinding[]

  constructor(schema: ChartElementSchema) {
    super(schema)
    const rawOpt =
      schema.option && typeof schema.option === 'object' && !Array.isArray(schema.option)
        ? schema.option
        : {}
    this.option = defaultMerger.clone(rawOpt)
    if (
      this.option.grid &&
      typeof this.option.grid === 'object' &&
      !Array.isArray(this.option.grid)
    ) {
      this.option.grid = [this.option.grid]
    }
    this.inheritGlobalOption = schema.inheritGlobalOption ?? true
    this.renderer = schema.renderer === 'svg' ? 'svg' : 'canvas'
    this.setOptionOpts = schema.setOptionOpts
      ? defaultMerger.clone(schema.setOptionOpts)
      : { notMerge: false, lazyUpdate: false }
    this.events = Array.isArray(schema.events)
      ? schema.events
          .filter((e): e is ChartEventBinding => Boolean(e && typeof e === 'object' && e.eventName))
          .map((e) => ({
            id: e.id || `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
            eventName: e.eventName,
            enabled: e.enabled !== false,
            ...(typeof e.query === 'string' && e.query.trim() ? { query: e.query.trim() } : {}),
            handlerCode: typeof e.handlerCode === 'string' ? e.handlerCode : ''
          }))
      : []
  }

  /**
   * Computes the merged ECharts Option combining the canvas globalOption,
   * this element's local option, and optional runtime callback data.
   */
  public resolveOption(
    globalOption: EChartsOptionRecord,
    runtimePayload?: unknown,
    merger: OptionMerger = defaultMerger,
    globalVars?: Record<string, unknown>
  ): EChartsOptionRecord {
    const merged = merger.mergeOptions(globalOption, this.option, this.inheritGlobalOption)
    const afterData =
      runtimePayload === undefined || this.dataBinding.mode === 'none'
        ? merged
        : this.applyCallbackTransform(runtimePayload, merged, globalVars)
    return this.compileOptionFunctions(afterData, globalVars)
  }

  /**
   * Compiles serializable string expressions/callbacks in `tooltip.formatter`,
   * `series[].label.formatter`, `axisLabel.formatter`, and `series[].itemStyle.__customStyleCode`
   * into runtime JS functions.
   */
  public compileOptionFunctions(
    option: EChartsOptionRecord,
    globalVars?: Record<string, unknown>
  ): EChartsOptionRecord {
    const compiled = defaultMerger.clone(option)
    const varsObj = globalVars ?? {}

    // 1. Compile tooltip.formatter when written as a JS callback string
    if (compiled.tooltip && typeof compiled.tooltip === 'object' && !Array.isArray(compiled.tooltip)) {
      compiled.tooltip.formatter = compileFormatterString(compiled.tooltip.formatter, varsObj)
    }

    // 1b. Compile xAxis / yAxis / singleAxis / angleAxis / radiusAxis axisLabel.formatter when written as a JS callback string
    for (const axisKey of ['xAxis', 'yAxis', 'singleAxis', 'angleAxis', 'radiusAxis'] as const) {
      const axis = compiled[axisKey]
      if (!axis) continue
      const list = Array.isArray(axis) ? axis : [axis]
      for (const item of list) {
        if (item && typeof item === 'object' && item.axisLabel && typeof item.axisLabel === 'object') {
          item.axisLabel.formatter = compileFormatterString(item.axisLabel.formatter, varsObj)
        }
      }
    }

    // 2. Compile series[].label.formatter, series[].detail.formatter (gauge) & series[].itemStyle.__customStyleCode
    const seriesList = Array.isArray(compiled.series)
      ? compiled.series
      : compiled.series
        ? [compiled.series]
        : []

    for (const s of seriesList) {
      if (!s || typeof s !== 'object') continue
      if (s.label && typeof s.label === 'object') {
        s.label.formatter = compileFormatterString(s.label.formatter, varsObj)
      }
      if (s.detail && typeof s.detail === 'object') {
        s.detail.formatter = compileFormatterString(s.detail.formatter, varsObj)
      }
      const customCode = s.itemStyle?.__customStyleCode
      if (s.itemStyle && '__customStyleCode' in s.itemStyle) {
        delete s.itemStyle.__customStyleCode
      }
      if (typeof customCode === 'string' && customCode.trim()) {
        const code = customCode.trim()
        const fallbackColor =
          typeof s.itemStyle?.color === 'string' && s.itemStyle.color
            ? s.itemStyle.color
            : undefined
        try {
          const looksLikeFn =
            code.startsWith('(') ||
            code.startsWith('function') ||
            /^[a-zA-Z_$][\w$]*\s*=>/.test(code)
          const fnScope = buildScopeEntries(varsObj, ['itemData', 'itemIndex', 'params', 'vars'])
          let compiledFn: unknown
          if (looksLikeFn) {
            compiledFn = new Function('vars', ...fnScope.names, `return (${code})`)(varsObj, ...fnScope.values)
          } else {
            // Compile once (surfaces syntax errors immediately), then bind global variables per call
            const bodyFn = new Function('itemData', 'itemIndex', 'params', 'vars', ...fnScope.names, code)
            compiledFn = (itemData: any, itemIndex: number, params: any) =>
              bodyFn(itemData, itemIndex, params, varsObj, ...fnScope.values)
          }
          const userFn = compiledFn as ((...args: any[]) => any) | undefined

          if (typeof userFn === 'function') {
            // If series.data is an array, pre-evaluate per-item style objects for properties like borderColor/opacity
            if (Array.isArray(s.data)) {
              s.data = s.data.map((d: any, idx: number) => {
                try {
                  const res = userFn(d, idx, { data: d, dataIndex: idx, value: d })
                  if (typeof res === 'string') {
                    if (d && typeof d === 'object' && !Array.isArray(d)) {
                      return { ...d, itemStyle: { ...(d.itemStyle || {}), color: res } }
                    }
                    return { value: d, itemStyle: { color: res } }
                  }
                  if (res && typeof res === 'object' && !('colorStops' in res)) {
                    if (d && typeof d === 'object' && !Array.isArray(d)) {
                      return { ...d, itemStyle: { ...(d.itemStyle || {}), ...res } }
                    }
                    return { value: d, itemStyle: res }
                  }
                } catch {
                  // fallback to color callback below
                }
                return d
              })
            }

            s.itemStyle.color = (params: any) => {
              try {
                const res = userFn(params?.data, params?.dataIndex ?? 0, params)
                if (typeof res === 'string') return res
                if (res && typeof res === 'object') {
                  if ('colorStops' in res) return res
                  if (res.color) return res.color
                }
              } catch (err) {
                console.warn(`[ChartDesk] itemStyle custom code error:`, err)
              }
              return fallbackColor ?? params?.color ?? '#3b82f6'
            }
          }
        } catch (err) {
          console.warn(`[ChartDesk] itemStyle.__customStyleCode compile error:`, err)
        }
      }
    }

    return compiled
  }

  public applyCallbackTransform(
    payload: unknown,
    currentOption: EChartsOptionRecord,
    globalVars?: Record<string, unknown>
  ): EChartsOptionRecord {
    const code = this.dataBinding.callbackCode?.trim()
    if (!code) return currentOption

    try {
      const clonedOption = defaultMerger.clone(currentOption)
      const varsObj = globalVars ?? {}
      const scope = buildScopeEntries(varsObj, ['data', 'option', 'vars'])
      // Support both function body (`return ...`) and full function expression
      const fn = new Function('data', 'option', 'vars', ...scope.names, code)
      const result = fn(payload, clonedOption, varsObj, ...scope.values)
      if (result && typeof result === 'object' && !Array.isArray(result)) {
        return result as EChartsOptionRecord
      }
      return clonedOption
    } catch (err) {
      console.warn(`[ChartDesk] Callback execution error on element "${this.name}":`, err)
      return currentOption
    }
  }

  public toJSON(): ChartElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'echarts',
      option: defaultMerger.clone(this.option),
      inheritGlobalOption: this.inheritGlobalOption,
      renderer: this.renderer,
      setOptionOpts: defaultMerger.clone(this.setOptionOpts),
      ...(this.events.length > 0 ? { events: JSON.parse(JSON.stringify(this.events)) } : {})
    }
  }
}
