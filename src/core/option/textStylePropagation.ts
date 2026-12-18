import type { EChartsOptionRecord } from '../types/schema'

const TEXT_STYLE_KEYS = ['color', 'fontSize', 'fontFamily', 'fontWeight', 'fontStyle'] as const
const TEXT_STYLE_KEYS_NO_SIZE = ['color', 'fontFamily', 'fontWeight', 'fontStyle'] as const
const PROPAGATED_AXIS_KEYS = [
  'xAxis',
  'yAxis',
  'singleAxis',
  'angleAxis',
  'radiusAxis',
  'parallelAxis',
  'xAxis3D',
  'yAxis3D',
  'zAxis3D'
] as const
const DEFAULT_LABELED_SERIES_TYPES = new Set([
  'pie',
  'funnel',
  'radar',
  'sankey',
  'tree',
  'treemap',
  'sunburst',
  'graph',
  'chord'
])

function mergeTextStyleFallback(
  target: Record<string, any> | undefined,
  base: Record<string, any>,
  includeFontSize = true
): Record<string, any> {
  const next: Record<string, any> = target && typeof target === 'object' ? { ...target } : {}
  const keys = includeFontSize ? TEXT_STYLE_KEYS : TEXT_STYLE_KEYS_NO_SIZE
  for (const k of keys) {
    if (base[k] !== undefined && next[k] === undefined) {
      next[k] = base[k]
    }
  }
  return next
}

/**
 * Propagates `option.textStyle` defaults into ECharts sub-components
 * (title, legend, axes, radar, visualMap, calendar, parallel, series labels/gauge)
 * whenever those sub-components leave typography fields unspecified.
 */
export function propagateBaseTextStyle(opt: EChartsOptionRecord): void {
  const ts = opt.textStyle
  if (!ts || typeof ts !== 'object') return

  if (opt.title) {
    const titles = Array.isArray(opt.title) ? opt.title : [opt.title]
    for (const t of titles) {
      if (t && typeof t === 'object') {
        t.textStyle = mergeTextStyleFallback(t.textStyle, ts, false)
        t.subtextStyle = mergeTextStyleFallback(t.subtextStyle, ts, false)
      }
    }
  }
  if (opt.legend) {
    const legends = Array.isArray(opt.legend) ? opt.legend : [opt.legend]
    for (const l of legends) {
      if (l && typeof l === 'object') {
        l.textStyle = mergeTextStyleFallback(l.textStyle, ts, true)
      }
    }
  }
  for (const axisKey of PROPAGATED_AXIS_KEYS) {
    const axis = opt[axisKey]
    if (!axis) continue
    const list = Array.isArray(axis) ? axis : [axis]
    for (const item of list) {
      if (!item || typeof item !== 'object') continue
      item.axisLabel = mergeTextStyleFallback(item.axisLabel, ts, true)
      item.nameTextStyle = mergeTextStyleFallback(item.nameTextStyle, ts, true)
    }
  }
  if (opt.grid3D && typeof opt.grid3D === 'object' && !Array.isArray(opt.grid3D)) {
    opt.grid3D.axisLabel = mergeTextStyleFallback(opt.grid3D.axisLabel, ts, true)
    opt.grid3D.nameTextStyle = mergeTextStyleFallback(opt.grid3D.nameTextStyle, ts, true)
  }
  if (opt.radar) {
    const radars = Array.isArray(opt.radar) ? opt.radar : [opt.radar]
    for (const r of radars) {
      if (r && typeof r === 'object') {
        r.axisName = mergeTextStyleFallback(r.axisName, ts, true)
      }
    }
  }
  if (opt.visualMap) {
    const vms = Array.isArray(opt.visualMap) ? opt.visualMap : [opt.visualMap]
    for (const vm of vms) {
      if (vm && typeof vm === 'object') {
        vm.textStyle = mergeTextStyleFallback(vm.textStyle, ts, true)
      }
    }
  }
  if (opt.calendar) {
    const cals = Array.isArray(opt.calendar) ? opt.calendar : [opt.calendar]
    for (const cal of cals) {
      if (cal && typeof cal === 'object') {
        cal.dayLabel = mergeTextStyleFallback(cal.dayLabel, ts, true)
        cal.monthLabel = mergeTextStyleFallback(cal.monthLabel, ts, true)
        cal.yearLabel = mergeTextStyleFallback(cal.yearLabel, ts, true)
      }
    }
  }
  if (opt.parallel) {
    const pars = Array.isArray(opt.parallel) ? opt.parallel : [opt.parallel]
    for (const p of pars) {
      if (p && typeof p === 'object') {
        const pad =
          p.parallelAxisDefault && typeof p.parallelAxisDefault === 'object'
            ? p.parallelAxisDefault
            : {}
        pad.axisLabel = mergeTextStyleFallback(pad.axisLabel, ts, true)
        pad.nameTextStyle = mergeTextStyleFallback(pad.nameTextStyle, ts, true)
        p.parallelAxisDefault = pad
      }
    }
  }
  const seriesList = Array.isArray(opt.series)
    ? opt.series
    : opt.series && typeof opt.series === 'object'
      ? [opt.series]
      : []
  for (const s of seriesList) {
    if (!s || typeof s !== 'object') continue
    if (s.label || DEFAULT_LABELED_SERIES_TYPES.has(s.type)) {
      s.label = mergeTextStyleFallback(s.label, ts, true)
    }
    if (s.type === 'tree' && s.leaves && typeof s.leaves === 'object') {
      s.leaves.label = mergeTextStyleFallback(s.leaves.label, ts, true)
    }
    if (s.type === 'gauge') {
      s.detail = mergeTextStyleFallback(s.detail, ts, false)
      s.title = mergeTextStyleFallback(s.title, ts, false)
      s.axisLabel = mergeTextStyleFallback(s.axisLabel, ts, false)
    }
  }
}
