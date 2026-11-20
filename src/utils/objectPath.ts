/**
 * 函数式深层对象属性读写工具，避免重复编写嵌套路径遍历逻辑。
 */
export function getNestedValue<T = unknown>(
  target: Record<string, any> | undefined | null,
  path: string[],
  fallback: T
): T {
  let cur: any = target
  for (const key of path) {
    if (cur == null || typeof cur !== 'object') return fallback
    cur = cur[key]
  }
  return cur !== undefined ? (cur as T) : fallback
}

export function setNestedValue(
  target: Record<string, any>,
  path: string[],
  value: unknown
): void {
  if (!target || path.length === 0) return
  let cur: Record<string, any> = target
  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i]
    if (cur[key] == null || typeof cur[key] !== 'object') {
      cur[key] = {}
    }
    cur = cur[key]
  }
  cur[path[path.length - 1]] = value
}

export function deleteNestedValue(
  target: Record<string, any> | undefined | null,
  path: string[]
): boolean {
  if (!target || path.length === 0) return false
  let cur: Record<string, any> = target
  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i]
    if (cur[key] == null || typeof cur[key] !== 'object') return false
    cur = cur[key]
  }
  const last = path[path.length - 1]
  if (last in cur) {
    delete cur[last]
    return true
  }
  return false
}

/**
 * 系列类型高对比度彩色 Tag 样式映射表（实心背景色 + 白色字体）。
 */
const SERIES_TYPE_BADGE_MAP: Record<string, string> = {
  bar: 'bg-emerald-600 text-white border-emerald-500',
  pictorialbar: 'bg-teal-600 text-white border-teal-500',
  line: 'bg-sky-600 text-white border-sky-500',
  lines: 'bg-blue-600 text-white border-blue-500',
  pie: 'bg-amber-600 text-white border-amber-500',
  sunburst: 'bg-orange-600 text-white border-orange-500',
  funnel: 'bg-yellow-600 text-white border-yellow-500',
  scatter: 'bg-violet-600 text-white border-violet-500',
  effectscatter: 'bg-purple-600 text-white border-purple-500',
  radar: 'bg-cyan-600 text-white border-cyan-500',
  gauge: 'bg-cyan-700 text-white border-cyan-600',
  candlestick: 'bg-rose-600 text-white border-rose-500',
  heatmap: 'bg-red-600 text-white border-red-500',
  boxplot: 'bg-fuchsia-600 text-white border-fuchsia-500',
  graph: 'bg-pink-600 text-white border-pink-500',
  sankey: 'bg-lime-600 text-white border-lime-500',
  tree: 'bg-green-700 text-white border-green-600',
  treemap: 'bg-emerald-700 text-white border-emerald-600',
  chord: 'bg-purple-700 text-white border-purple-600',
  themeriver: 'bg-sky-700 text-white border-sky-600',
  parallel: 'bg-slate-600 text-white border-slate-500'
}

export function getSeriesTypeBadgeClass(type?: string): string {
  const key = (type || 'bar').toLowerCase()
  if (SERIES_TYPE_BADGE_MAP[key]) return SERIES_TYPE_BADGE_MAP[key]
  if (key.includes('3d')) return 'bg-indigo-600 text-white border-indigo-500'
  return 'bg-zinc-600 text-white border-zinc-500'
}
