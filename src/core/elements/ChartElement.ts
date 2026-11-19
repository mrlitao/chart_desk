import { BaseElement } from './BaseElement'
import type { ChartElementSchema, EChartsOptionRecord } from '../types/schema'
import { OptionMerger } from '../option/OptionMerger'

const defaultMerger = new OptionMerger()

export class ChartElement extends BaseElement<ChartElementSchema> {
  public readonly type = 'echarts' as const
  public option: EChartsOptionRecord
  public inheritGlobalOption: boolean

  constructor(schema: ChartElementSchema) {
    super(schema)
    this.option = defaultMerger.clone(schema.option)
    this.inheritGlobalOption = schema.inheritGlobalOption ?? true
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
    if (runtimePayload === undefined || this.dataBinding.mode === 'none') {
      return merged
    }

    return this.applyCallbackTransform(runtimePayload, merged)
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
      inheritGlobalOption: this.inheritGlobalOption
    }
  }
}
