import { BaseElement } from './BaseElement'
import type {
  ChartElementSchema,
  EChartsOptionRecord,
  EChartsRendererType,
  EChartsSetOptionOpts
} from '../types/schema'
import { OptionMerger } from '../option/OptionMerger'

const defaultMerger = new OptionMerger()

function compileFormatterString(formatter: unknown): unknown {
  if (typeof formatter !== 'string') return formatter
  const raw = formatter.trim()
  if (!raw) return formatter
  const looksLikeArrowOrFn =
    raw.startsWith('(') ||
    raw.startsWith('function') ||
    /^[a-zA-Z_$][\w$]*\s*=>/.test(raw)
  if (looksLikeArrowOrFn) {
    try {
      const fn = new Function(`return (${raw})`)()
      if (typeof fn === 'function') return fn
    } catch (err) {
      console.warn(`[ChartDesk] formatter compile error:`, err)
    }
  } else if (/\breturn\b/.test(raw)) {
    try {
      return new Function('params', 'ticket', 'callback', raw)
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

  constructor(schema: ChartElementSchema) {
    super(schema)
    this.option = defaultMerger.clone(schema.option)
    if (
      this.option.grid &&
      typeof this.option.grid === 'object' &&
      !Array.isArray(this.option.grid)
    ) {
      this.option.grid = [this.option.grid]
    }
    this.inheritGlobalOption = schema.inheritGlobalOption ?? true
    this.renderer = schema.renderer || 'canvas'
    this.setOptionOpts = schema.setOptionOpts
      ? defaultMerger.clone(schema.setOptionOpts)
      : { notMerge: false, lazyUpdate: false }
  }

  /**
   * Computes the merged ECharts Option combining the canvas globalOption,
   * this element's local option, and optional runtime callback data.
   */
  public resolveOption(
    globalOption: EChartsOptionRecord,
    runtimePayload?: unknown,
    merger: OptionMerger = defaultMerger
  ): EChartsOptionRecord {
    const merged = merger.mergeOptions(globalOption, this.option, this.inheritGlobalOption)
    const afterData =
      runtimePayload === undefined || this.dataBinding.mode === 'none'
        ? merged
        : this.applyCallbackTransform(runtimePayload, merged)
    return this.compileOptionFunctions(afterData)
  }

  /**
   * Compiles serializable string expressions/callbacks in `tooltip.formatter`,
   * `series[].label.formatter`, `axisLabel.formatter`, and `series[].itemStyle.__customStyleCode`
   * into runtime JS functions.
   */
  public compileOptionFunctions(option: EChartsOptionRecord): EChartsOptionRecord {
    const compiled = defaultMerger.clone(option)

    // 1. Compile tooltip.formatter when written as a JS callback string
    if (compiled.tooltip && typeof compiled.tooltip === 'object' && !Array.isArray(compiled.tooltip)) {
      compiled.tooltip.formatter = compileFormatterString(compiled.tooltip.formatter)
    }

    // 1b. Compile xAxis / yAxis / singleAxis / angleAxis / radiusAxis axisLabel.formatter when written as a JS callback string
    for (const axisKey of ['xAxis', 'yAxis', 'singleAxis', 'angleAxis', 'radiusAxis'] as const) {
      const axis = compiled[axisKey]
      if (!axis) continue
      const list = Array.isArray(axis) ? axis : [axis]
      for (const item of list) {
        if (item && typeof item === 'object' && item.axisLabel && typeof item.axisLabel === 'object') {
          item.axisLabel.formatter = compileFormatterString(item.axisLabel.formatter)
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
        s.label.formatter = compileFormatterString(s.label.formatter)
      }
      if (s.detail && typeof s.detail === 'object') {
        s.detail.formatter = compileFormatterString(s.detail.formatter)
      }
      const customCode = s.itemStyle?.__customStyleCode
      if (typeof customCode === 'string' && customCode.trim()) {
        const code = customCode.trim()
        const fallbackColor =
          typeof s.itemStyle?.color === 'string' && s.itemStyle.color
            ? s.itemStyle.color
            : undefined
        delete s.itemStyle.__customStyleCode
        try {
          const looksLikeFn =
            code.startsWith('(') ||
            code.startsWith('function') ||
            /^[a-zA-Z_$][\w$]*\s*=>/.test(code)
          const userFn = looksLikeFn
            ? new Function(`return (${code})`)()
            : new Function('itemData', 'itemIndex', 'params', code)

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
    currentOption: EChartsOptionRecord
  ): EChartsOptionRecord {
    const code = this.dataBinding.callbackCode?.trim()
    if (!code) return currentOption

    try {
      const clonedOption = defaultMerger.clone(currentOption)
      // Support both function body (`return ...`) and full function expression
      const fn = new Function('data', 'option', code)
      const result = fn(payload, clonedOption)
      if (result && typeof result === 'object') {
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
      setOptionOpts: defaultMerger.clone(this.setOptionOpts)
    }
  }
}
