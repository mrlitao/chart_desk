/**
 * 纯函数颜色解析与对比度判断工具集
 */

/**
 * 判断颜色（支持 #RGB / #RGBA / #RRGGBB / #RRGGBBAA / rgb() / rgba()）是否为高亮度浅色
 * （用于浅色主题下的文字与网格点对比度自适应）
 */
export function isLightHexColor(color: string): boolean {
  const str = (color || '').trim()
  if (!str || str === 'transparent' || str === 'none') return false
  const parsed = parseColorToHexAndAlpha(str, '')
  if (!parsed.hex || parsed.alpha === 0) return false
  const hex = parsed.hex.replace(/^#/, '')
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return false
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.7
}

/**
 * 将 #RGB、#RGBA、#RRGGBB、#RRGGBBAA 或 rgb/rgba(r,g,b,a) 字符串解析为 { hex, alpha }，alpha 范围 0~100
 */
export function parseColorToHexAndAlpha(
  raw: string | undefined,
  fallbackHex = '#3b82f6'
): { hex: string; alpha: number } {
  const str = (raw || '').trim()
  if (!str || str === 'transparent' || str === 'none') {
    return { hex: '#000000', alpha: 0 }
  }
  if (/^#[0-9a-fA-F]{6}$/.test(str)) {
    return { hex: str.toLowerCase(), alpha: 100 }
  }
  if (/^#[0-9a-fA-F]{8}$/.test(str)) {
    const hex = str.slice(0, 7).toLowerCase()
    const a = parseInt(str.slice(7, 9), 16) / 255
    return { hex, alpha: Math.round(a * 100) }
  }
  if (/^#[0-9a-fA-F]{3}$/.test(str)) {
    const r = str[1]
    const g = str[2]
    const b = str[3]
    return { hex: `#${r}${r}${g}${g}${b}${b}`.toLowerCase(), alpha: 100 }
  }
  if (/^#[0-9a-fA-F]{4}$/.test(str)) {
    const r = str[1]
    const g = str[2]
    const b = str[3]
    const a = parseInt(`${str[4]}${str[4]}`, 16) / 255
    return { hex: `#${r}${r}${g}${g}${b}${b}`.toLowerCase(), alpha: Math.round(a * 100) }
  }
  const rgbaMatch = str.match(
    /^rgba?\(\s*(\d+)\s*[,\s]\s*(\d+)\s*[,\s]\s*(\d+)\s*(?:[,/]\s*([\d.]+%?)\s*)?\)$/i
  )
  if (rgbaMatch) {
    const r = Math.min(255, Math.max(0, Number(rgbaMatch[1])))
    const g = Math.min(255, Math.max(0, Number(rgbaMatch[2])))
    const b = Math.min(255, Math.max(0, Number(rgbaMatch[3])))
    let rawA = 1
    if (rgbaMatch[4] !== undefined) {
      rawA = rgbaMatch[4].endsWith('%')
        ? Number(rgbaMatch[4].slice(0, -1)) / 100
        : Number(rgbaMatch[4])
    }
    const a = Number.isFinite(rawA) ? Math.min(1, Math.max(0, rawA)) : 1
    const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
    return { hex, alpha: Math.round(a * 100) }
  }
  return { hex: fallbackHex, alpha: 100 }
}

/**
 * 将 hex 与 alpha(0~100) 格式化为 CSS 颜色字符串
 */
export function formatHexAndAlpha(hex: string, alphaPercent: number): string {
  const clamped = Number.isFinite(alphaPercent)
    ? Math.min(100, Math.max(0, Math.round(alphaPercent)))
    : 100
  if (clamped === 0) return 'transparent'
  if (clamped >= 100) return hex
  const raw = hex.trim().replace(/^#/, '')
  const clean =
    raw.length === 3 ? `${raw[0]}${raw[0]}${raw[1]}${raw[1]}${raw[2]}${raw[2]}` : raw
  const r = parseInt(clean.slice(0, 2), 16) || 0
  const g = parseInt(clean.slice(2, 4), 16) || 0
  const b = parseInt(clean.slice(4, 6), 16) || 0
  return `rgba(${r}, ${g}, ${b}, ${Number((clamped / 100).toFixed(2))})`
}
