/**
 * 纯函数尺寸与数值边界工具集（SizeUnit 来自全局 src/types/global.d.ts）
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

/**
 * 将元素自身坐标/尺寸（px / % / vw / vh）换算为当前画布下的实际像素值（不做 100px 下限截断）
 */
export function resolveElementUnitPx(
  value: number,
  unit: SizeUnit | undefined,
  percentRefPx: number,
  viewportW: number,
  viewportH: number
): number {
  const num = Number(value) || 0
  if (unit === '%') return (num / 100) * percentRefPx
  if (unit === 'vw') return (num / 100) * viewportW
  if (unit === 'vh') return (num / 100) * viewportH
  return num
}

/**
 * 将画布像素增量 (pxDelta) 换算为目标单位 (px / % / vw / vh) 的增量
 */
export function pxDeltaToUnit(
  pxDelta: number,
  unit: SizeUnit | undefined,
  percentRefPx: number,
  viewportW: number,
  viewportH: number
): number {
  if (unit === '%') return percentRefPx > 0 ? (pxDelta / percentRefPx) * 100 : 0
  if (unit === 'vw') return viewportW > 0 ? (pxDelta / viewportW) * 100 : 0
  if (unit === 'vh') return viewportH > 0 ? (pxDelta / viewportH) * 100 : 0
  return pxDelta
}

/**
 * 将数值从源单位 (fromUnit) 换算为目标单位 (toUnit)
 */
export function convertUnitValue(
  value: number,
  fromUnit: SizeUnit | undefined,
  toUnit: SizeUnit | undefined,
  percentRefPx: number,
  viewportW: number,
  viewportH: number,
  precision = 2
): number {
  const from = fromUnit || 'px'
  const to = toUnit || 'px'
  const num = Number(value) || 0
  if (from === to) return num
  const px = resolveElementUnitPx(num, from, percentRefPx, viewportW, viewportH)
  const raw = pxDeltaToUnit(px, to, percentRefPx, viewportW, viewportH)
  const factor = Math.pow(10, precision)
  return Math.round(raw * factor) / factor
}

/**
 * 解析画布配置在当前视口下的实际像素宽高
 */
export function resolveCanvasPixelSize(
  canvasWidth: number,
  widthUnit: SizeUnit | undefined,
  canvasHeight: number,
  heightUnit: SizeUnit | undefined,
  viewportW: number,
  viewportH: number
): { width: number; height: number } {
  return {
    width: resolveDimensionPx(canvasWidth, widthUnit, viewportW, viewportW, viewportH, 'x'),
    height: resolveDimensionPx(canvasHeight, heightUnit, viewportH, viewportW, viewportH, 'y')
  }
}
