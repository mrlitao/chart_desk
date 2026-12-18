import type { EChartsOptionRecord } from '../types/schema'

function isPlainObject(val: unknown): val is Record<string, any> {
  return Object.prototype.toString.call(val) === '[object Object]'
}

function isUnsafeKey(key: string): boolean {
  return key === '__proto__' || key === 'constructor' || key === 'prototype'
}

const CARTESIAN_SERIES_TYPES = new Set([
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
        if (isUnsafeKey(key)) continue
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
    const seriesList = Array.isArray(local.series)
      ? local.series
      : isPlainObject(local.series)
        ? [local.series]
        : []
    const hasCartesian =
      local.xAxis !== undefined ||
      local.yAxis !== undefined ||
      seriesList.some(
        (s: any) =>
          CARTESIAN_SERIES_TYPES.has(s?.type) &&
          (!s?.coordinateSystem || s.coordinateSystem === 'cartesian2d')
      )

    if (!hasCartesian) {
      delete base.xAxis
      delete base.yAxis
      if (local.grid === undefined) {
        delete base.grid
      }
      if (isPlainObject(base.tooltip) && base.tooltip.trigger === 'axis') {
        base.tooltip = {
          ...base.tooltip,
          trigger: 'item'
        }
      }
    } else if (isPlainObject(base.grid)) {
      base.grid = [base.grid]
    }

    return this.deepMergeObject(base, local)
  }

  private deepMergeObject(
    target: Record<string, any>,
    source: Record<string, any>
  ): Record<string, any> {
    const output: Record<string, any> = { ...target }
    for (const key of Object.keys(source)) {
      if (isUnsafeKey(key)) continue
      const sourceVal = source[key]
      const targetVal = output[key]

      if (sourceVal === undefined) {
        delete output[key]
        continue
      }

      if (Array.isArray(sourceVal)) {
        if (key === 'grid') {
          // When local option defines its own grid array, keep each grid's explicit
          // top/right/bottom/left (so cleared/undefined sides are not overwritten by global defaults)
          output[key] = this.clone(sourceVal)
        } else if (key === 'xAxis' || key === 'yAxis') {
          const baseTemplate = Array.isArray(targetVal) ? targetVal[0] : targetVal
          output[key] = sourceVal.map((item, idx) => {
            if (!isPlainObject(item)) return this.clone(item)
            const targetItem =
              Array.isArray(targetVal) && isPlainObject(targetVal[idx])
                ? targetVal[idx]
                : baseTemplate
            return isPlainObject(targetItem)
              ? this.deepMergeObject(targetItem, item)
              : this.clone(item)
          })
        } else {
          output[key] = this.clone(sourceVal)
        }
      } else if (
        key === 'grid' &&
        isPlainObject(sourceVal)
      ) {
        output[key] = [this.clone(sourceVal)]
      } else if (
        (key === 'xAxis' || key === 'yAxis') &&
        Array.isArray(targetVal) &&
        isPlainObject(sourceVal) &&
        isPlainObject(targetVal[0])
      ) {
        output[key] = this.deepMergeObject(targetVal[0], sourceVal)
      } else if (isPlainObject(sourceVal) && isPlainObject(targetVal)) {
        output[key] = this.deepMergeObject(targetVal, sourceVal)
      } else {
        output[key] = this.clone(sourceVal)
      }
    }
    return output
  }
}
