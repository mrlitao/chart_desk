import type { SizeUnit } from '@/core/types/schema'

/**
 * 纯函数尺寸与数值边界工具集
 */

/**
 * 将数值限制在 [min, max] 区间内，并处理 NaN 边界
 */
export function clampNumber(value: unknown, min: number, max: number, fallback = min): number {
  const num = Number(value)
  if (!Number.isFinite(num)) return fallback
  return Math.min(max, Math.max(min, num))
}

/**
 * 格式化带单位的 CSS 尺寸字符串（如 1280px、80vw、100%）
 */
export function formatCssSize(value: number, unit: SizeUnit = 'px'): string {
  const safeVal = Number.isFinite(value) ? value : 0
  return `${safeVal}${unit || 'px'}`
}

/**
 * 将带单位（px / % / vw / vh）的尺寸换算为像素值，用于自适应缩放与居中计算
 */
export function resolveDimensionPx(
  value: number,
  unit: SizeUnit | undefined,
  percentRefPx: number,
  viewportW: number,
  viewportH: number,
  axis: 'x' | 'y' = 'x'
): number {
  const num = Number(value) || 0
  if (unit === '%') return Math.max(100, (num / 100) * percentRefPx)
  if (unit === 'vw') return Math.max(100, (num / 100) * viewportW)
  if (unit === 'vh') return Math.max(100, (num / 100) * viewportH)
  return Math.max(100, num || (axis === 'x' ? 1280 : 760))
}
