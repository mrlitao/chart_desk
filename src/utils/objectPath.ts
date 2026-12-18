/**
 * ChartDesk - 对象深层路径读写工具
 * 支持形如 ['xAxis', 'axisLine', 'lineStyle', 'color'] 或 ['series', 0, 'name'] 的路径访问与写入
 */

function isUnsafePathKey(key: string | number): boolean {
  return key === '__proto__' || key === 'constructor' || key === 'prototype'
}

export function getNestedValue<T = any>(
  obj: Record<string, any> | undefined | null,
  path: (string | number)[],
  defaultValue?: T,
): T {
  if (!obj) return defaultValue as T;
  let current: any = obj;
  for (const key of path) {
    if (isUnsafePathKey(key)) return defaultValue as T;
    if (current === undefined || current === null) return defaultValue as T;
    if (Array.isArray(current) && typeof key === 'string' && Number.isNaN(Number(key))) {
      current = current[0];
      if (current === undefined || current === null) return defaultValue as T;
    }
    current = current[key];
  }
  return (current !== undefined ? current : defaultValue) as T;
}

export function setNestedValue(
  obj: Record<string, any>,
  path: (string | number)[],
  value: any,
): Record<string, any> {
  if (!path.length) return obj;
  let current: any = obj;

  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i]!;
    if (isUnsafePathKey(key)) return obj;
    if (Array.isArray(current) && typeof key === 'string' && Number.isNaN(Number(key))) {
      if (current[0] === undefined || typeof current[0] !== 'object' || current[0] === null) {
        current[0] = {};
      }
      current = current[0];
    }
    if (current[key] === undefined || typeof current[key] !== 'object' || current[key] === null) {
      const nextKey = path[i + 1];
      current[key] = typeof nextKey === 'number' ? [] : {};
    }
    current = current[key];
  }

  const lastKey = path[path.length - 1]!;
  if (isUnsafePathKey(lastKey)) return obj;
  if (Array.isArray(current) && typeof lastKey === 'string' && Number.isNaN(Number(lastKey))) {
    if (current[0] === undefined || typeof current[0] !== 'object' || current[0] === null) {
      current[0] = {};
    }
    current = current[0];
  }
  if (value === undefined) {
    delete current[lastKey];
  } else {
    current[lastKey] = value;
  }
  return obj;
}

/**
 * 根据 ECharts 系列类型返回对应的 Badge 配色类名
 */
export function getSeriesTypeBadgeClass(type?: string): string {
  switch (type) {
    case 'line':
      return 'bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30';
    case 'bar':
    case 'pictorialBar':
      return 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30';
    case 'pie':
    case 'funnel':
    case 'sunburst':
      return 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30';
    case 'scatter':
    case 'effectScatter':
      return 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30';
    case 'radar':
    case 'gauge':
      return 'bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30';
    case 'candlestick':
    case 'boxplot':
      return 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30';
    case 'heatmap':
    case 'treemap':
      return 'bg-orange-500/15 text-orange-700 dark:text-orange-400 border-orange-500/30';
    default:
      return 'bg-primary/15 text-primary border-primary/30';
  }
}
