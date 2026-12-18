/**
 * 纯函数尺寸与数值边界工具集（SizeUnit 来自全局 src/types/global.d.ts）
 */

/**
 * 将数值限制在 [min, max] 区间内，并处理 NaN 边界
 */
export function clampNumber(value: unknown, min: number, max: number, fallback = min): number {
  if (value === '' || value === null || value === undefined) return fallback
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

function toFiniteNumber(value: unknown, fallback = 0): number {
  const num = Number(value)
  return Number.isFinite(num) ? num : fallback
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
  const num = toFiniteNumber(value, 0)
  if (unit === '%') return Math.max(100, (num / 100) * toFiniteNumber(percentRefPx, 0))
  if (unit === 'vw') return Math.max(100, (num / 100) * toFiniteNumber(viewportW, 0))
  if (unit === 'vh') return Math.max(100, (num / 100) * toFiniteNumber(viewportH, 0))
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
  const num = toFiniteNumber(value, 0)
  if (unit === '%') return (num / 100) * toFiniteNumber(percentRefPx, 0)
  if (unit === 'vw') return (num / 100) * toFiniteNumber(viewportW, 0)
  if (unit === 'vh') return (num / 100) * toFiniteNumber(viewportH, 0)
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
  const delta = toFiniteNumber(pxDelta, 0)
  if (unit === '%') {
    const ref = toFiniteNumber(percentRefPx, 0)
    return ref > 0 ? (delta / ref) * 100 : 0
  }
  if (unit === 'vw') {
    const vw = toFiniteNumber(viewportW, 0)
    return vw > 0 ? (delta / vw) * 100 : 0
  }
  if (unit === 'vh') {
    const vh = toFiniteNumber(viewportH, 0)
    return vh > 0 ? (delta / vh) * 100 : 0
  }
  return delta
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
  const num = toFiniteNumber(value, 0)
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

/**
 * 步进递增/递减数值并按 step 精度取整、按 min/max 边界截断
 */
export function stepClampedNumber(
  currentValue: string | number | undefined | null,
  direction: 1 | -1,
  step?: string | number,
  min?: string | number,
  max?: string | number
): number {
  const stepVal = step !== undefined && step !== '' ? Number(step) : 1
  const validStep = Number.isFinite(stepVal) && stepVal > 0 ? stepVal : 1
  const currentNum =
    currentValue === '' || currentValue === undefined || currentValue === null
      ? 0
      : Number(currentValue)
  const base = Number.isFinite(currentNum) ? currentNum : 0
  const precision = (String(validStep).split('.')[1] || '').length
  let next = Number((base + direction * validStep).toFixed(Math.max(precision, 4)))
  if (min !== undefined && min !== '' && Number.isFinite(Number(min))) {
    next = Math.max(Number(min), next)
  }
  if (max !== undefined && max !== '' && Number.isFinite(Number(max))) {
    next = Math.min(Number(max), next)
  }
  return next
}
