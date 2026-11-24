import type { EChartsOptionRecord } from '../types/schema'

function isPlainObject(val: unknown): val is Record<string, any> {
  return Object.prototype.toString.call(val) === '[object Object]'
}

export class OptionMerger {
  /**
   * Deeply clones any JSON-compatible ECharts option object.
   */
  public clone<T>(source: T): T {
    if (source === null || typeof source !== 'object') {
      return source
    }
    if (Array.isArray(source)) {
      return source.map((item) => this.clone(item)) as unknown as T
    }
    if (isPlainObject(source)) {
      const copy: Record<string, any> = {}
      const srcObj = source as Record<string, any>
      for (const key of Object.keys(srcObj)) {
        copy[key] = this.clone(srcObj[key])
      }
      return copy as T
    }
    return source
  }

  /**
   * Deep merges base (globalOption) and override (localOption).
   * - Plain objects are recursively merged so global defaults (e.g. title.textStyle,
   *   tooltip, grid, legend, color) flow into individual charts unless overridden.
   * - Arrays (e.g. series, color, xAxis arrays) are replaced by the override when non-empty.
   * - For cartesian charts only (when localOption has xAxis/yAxis), global axis defaults are merged.
   */
  public mergeOptions(
    globalOption: EChartsOptionRecord,
    localOption: EChartsOptionRecord,
    inheritGlobal = true
  ): EChartsOptionRecord {
    if (!inheritGlobal) {
      return this.clone(localOption)
    }

    const base = this.clone(globalOption)
    const local = this.clone(localOption)

    // Avoid injecting cartesian grid/axis into non-cartesian charts (like pie/radar/gauge)
    const cartesianSeries = new Set([
      'bar',
      'line',
      'scatter',
      'candlestick',
      'effectScatter',
      'boxplot',
      'heatmap',
      'pictorialBar',
      'lines'
    ])
    const hasCartesian =
      'xAxis' in local ||
      'yAxis' in local ||
      (Array.isArray(local.series) &&
        local.series.some(
          (s: any) =>
            cartesianSeries.has(s?.type) &&
            (!s?.coordinateSystem || s.coordinateSystem === 'cartesian2d')
        ))

    if (!hasCartesian) {
      delete base.xAxis
      delete base.yAxis
    }

    return this.deepMergeObject(base, local)
  }

  private deepMergeObject(
    target: Record<string, any>,
    source: Record<string, any>
  ): Record<string, any> {
    const output: Record<string, any> = { ...target }
    for (const key of Object.keys(source)) {
      const sourceVal = source[key]
      const targetVal = output[key]

      if (sourceVal === undefined) {
        continue
      }

      if (Array.isArray(sourceVal)) {
        if (
          (key === 'xAxis' || key === 'yAxis' || key === 'grid') &&
          isPlainObject(targetVal)
        ) {
          output[key] = sourceVal.map((item) =>
            isPlainObject(item) ? this.deepMergeObject(targetVal, item) : this.clone(item)
          )
        } else {
          output[key] = this.clone(sourceVal)
        }
      } else if (isPlainObject(sourceVal) && isPlainObject(targetVal)) {
        output[key] = this.deepMergeObject(targetVal, sourceVal)
      } else {
        output[key] = this.clone(sourceVal)
      }
    }
    return output
  }
}
