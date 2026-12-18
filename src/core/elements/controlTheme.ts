import type { BaseBoundControlConfig, EChartsOptionRecord } from '../types/schema'
import {
  isLightHexColor,
  parseColorToHexAndAlpha,
  formatHexAndAlpha
} from '../../utils/color'

export interface ResolvedControlTheme {
  mode: 'light' | 'dark' | 'editor'
  accentColor: string
  accentSoftBg: string
  accentForeground: string
  textColor: string
  mutedTextColor: string
  surfaceBg: string
  borderColor: string
  popoverBg: string
  fontFamily: string
}

export function resolveControlTheme(
  config: BaseBoundControlConfig,
  globalOption?: EChartsOptionRecord,
  globalFontFamily?: string
): ResolvedControlTheme {
  // Standalone UI control fallback (e.g. inside RightInspector) follows editor shadcn tokens
  if (!globalOption) {
    return {
      mode: 'editor',
      accentColor: 'hsl(var(--primary))',
      accentSoftBg: 'hsl(var(--primary) / 0.16)',
      accentForeground: 'hsl(var(--primary-foreground))',
      textColor: config.textColor || 'hsl(var(--foreground))',
      mutedTextColor: 'hsl(var(--muted-foreground))',
      surfaceBg: 'transparent',
      borderColor: 'hsl(var(--border))',
      popoverBg: 'hsl(var(--popover))',
      fontFamily: globalFontFamily || 'inherit'
    }
  }

  const inherit = config.inheritGlobalTheme !== false
  const rawBg = typeof globalOption?.backgroundColor === 'string' ? globalOption.backgroundColor : ''
  const rawText = typeof globalOption?.textStyle?.color === 'string' ? globalOption.textStyle.color : ''

  const bgParsed = rawBg && rawBg !== 'transparent' ? parseColorToHexAndAlpha(rawBg, '#09090b') : null
  const textParsed = rawText ? parseColorToHexAndAlpha(rawText, '#f4f4f5') : null
  const isLight =
    (bgParsed !== null && bgParsed.alpha >= 50 && isLightHexColor(bgParsed.hex)) ||
    (textParsed !== null && textParsed.alpha >= 50 && !isLightHexColor(textParsed.hex))

  const paletteFirst =
    inherit && Array.isArray(globalOption?.color) && typeof globalOption.color[0] === 'string'
      ? globalOption.color[0]
      : ''
  const accentColor = paletteFirst || '#22c55e'
  const accentHex = parseColorToHexAndAlpha(accentColor, '#22c55e').hex
  const accentForeground = isLightHexColor(accentHex) ? '#09090b' : '#ffffff'
  const accentSoftBg = formatHexAndAlpha(accentHex, 20)

  const xAxisObj = Array.isArray(globalOption?.xAxis)
    ? globalOption?.xAxis[0]
    : globalOption?.xAxis
  const axisLineColor =
    typeof xAxisObj?.axisLine?.lineStyle?.color === 'string'
      ? xAxisObj.axisLine.lineStyle.color
      : ''
  const tooltipBg =
    typeof globalOption?.tooltip?.backgroundColor === 'string'
      ? globalOption.tooltip.backgroundColor
      : ''
  const tooltipBorder =
    typeof globalOption?.tooltip?.borderColor === 'string'
      ? globalOption.tooltip.borderColor
      : ''
  const subTextColor =
    typeof globalOption?.title?.subtextStyle?.color === 'string'
      ? globalOption.title.subtextStyle.color
      : ''

  const textColor = inherit
    ? rawText || (isLight ? '#18181b' : '#f4f4f5')
    : config.textColor || '#e2e8f0'
  const mutedTextColor = inherit
    ? subTextColor || (isLight ? '#71717a' : '#a1a1aa')
    : formatHexAndAlpha(parseColorToHexAndAlpha(textColor, '#e2e8f0').hex, 82)
  const borderColor = inherit
    ? axisLineColor || tooltipBorder || (isLight ? '#d4d4d8' : '#3f3f46')
    : 'rgba(148, 163, 184, 0.35)'
  const surfaceBg = inherit
    ? isLight
      ? bgParsed && bgParsed.alpha >= 80
        ? rawBg
        : '#ffffff'
      : tooltipBg || 'rgba(24, 24, 27, 0.82)'
    : 'transparent'
  const tooltipBgParsed = tooltipBg ? parseColorToHexAndAlpha(tooltipBg, '#18181b') : null
  const popoverBg = isLight
    ? '#ffffff'
    : tooltipBgParsed
      ? tooltipBgParsed.alpha >= 85
        ? tooltipBg
        : formatHexAndAlpha(tooltipBgParsed.hex, 96)
      : '#18181b'
  const fontFamily =
    (typeof globalOption?.textStyle?.fontFamily === 'string' && globalOption.textStyle.fontFamily) ||
    globalFontFamily ||
    'inherit'

  return {
    mode: isLight ? 'light' : 'dark',
    accentColor,
    accentSoftBg,
    accentForeground,
    textColor,
    mutedTextColor,
    surfaceBg,
    borderColor,
    popoverBg,
    fontFamily
  }
}
