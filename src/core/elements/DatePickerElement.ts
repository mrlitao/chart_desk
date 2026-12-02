import { BaseElement } from './BaseElement'
import type {
  DatePickerElementConfig,
  DatePickerElementSchema,
  EChartsOptionRecord
} from '../types/schema'
import {
  isLightHexColor,
  parseColorToHexAndAlpha,
  formatHexAndAlpha
} from '@/utils/color'

export interface ResolvedDatePickerTheme {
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

export function resolveDatePickerTheme(
  config: DatePickerElementConfig,
  globalOption?: EChartsOptionRecord,
  globalFontFamily?: string
): ResolvedDatePickerTheme {
  // When used as a standalone UI control without canvas globalOption (e.g. in RightInspector),
  // follow the editor's shadcn CSS design tokens so Light/Dark mode stays 100% native.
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
    : 'rgba(148, 163, 184, 0.75)'
  const borderColor = inherit
    ? axisLineColor || tooltipBorder || (isLight ? '#d4d4d8' : '#3f3f46')
    : 'transparent'
  const surfaceBg = inherit
    ? isLight
      ? bgParsed && bgParsed.alpha >= 80
        ? rawBg
        : '#ffffff'
      : tooltipBg || 'rgba(24, 24, 27, 0.82)'
    : 'transparent'
  const popoverBg = isLight ? '#ffffff' : tooltipBg || '#18181b'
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

export const DATE_PICKER_FORMAT_OPTIONS = [
  { label: 'YYYY-MM-DD', value: 'YYYY-MM-DD' },
  { label: 'YYYY-MM-DD HH:mm:ss', value: 'YYYY-MM-DD HH:mm:ss' },
  { label: 'YYYY-MM-DD HH:mm', value: 'YYYY-MM-DD HH:mm' },
  { label: 'YYYY/MM/DD', value: 'YYYY/MM/DD' },
  { label: 'YYYY/MM/DD HH:mm:ss', value: 'YYYY/MM/DD HH:mm:ss' },
  { label: 'YYYY年MM月DD日', value: 'YYYY年MM月DD日' },
  { label: 'YYYY年MM月DD日 HH:mm:ss', value: 'YYYY年MM月DD日 HH:mm:ss' }
]

const pad2 = (n: number) => String(n).padStart(2, '0')

export function dateToIso(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function getTodayIso(): string {
  return dateToIso(new Date())
}

export function shiftDaysIso(offsetDays: number, base: Date = new Date()): string {
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offsetDays)
  return dateToIso(next)
}

export function getMonthRangeIso(monthOffset = 0, base: Date = new Date()): [string, string] {
  const start = new Date(base.getFullYear(), base.getMonth() + monthOffset, 1)
  const end = new Date(base.getFullYear(), base.getMonth() + monthOffset + 1, 0)
  return [dateToIso(start), dateToIso(end)]
}

/**
 * Formats an ISO date string (`YYYY-MM-DD`) using a pattern such as
 * `YYYY-MM-DD` or `YYYY-MM-DD HH:mm:ss`.
 * When time tokens (`HH`, `mm`, `ss`) are present:
 * - `boundary === 'start'` pads `00:00:00`
 * - `boundary === 'end'` pads `23:59:59`
 */
export function formatIsoDateWithPattern(
  isoDate: string,
  pattern = 'YYYY-MM-DD',
  boundary: 'start' | 'end' = 'start'
): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec((isoDate || '').trim())
  if (!match) return isoDate
  const [, YYYY, MM, DD] = match
  const HH = boundary === 'end' ? '23' : '00'
  const mm = boundary === 'end' ? '59' : '00'
  const ss = boundary === 'end' ? '59' : '00'
  return (pattern || 'YYYY-MM-DD')
    .replace(/YYYY/g, YYYY)
    .replace(/MM/g, MM)
    .replace(/DD/g, DD)
    .replace(/HH/g, HH)
    .replace(/mm/g, mm)
    .replace(/ss/g, ss)
}

export function formatDatePickerOutput(
  config: DatePickerElementConfig
): string | [string, string] | null {
  const fmt = config.valueFormat || 'YYYY-MM-DD'
  if (config.mode === 'range') {
    if (Array.isArray(config.value) && config.value[0] && config.value[1]) {
      const begin = formatIsoDateWithPattern(config.value[0], fmt, 'start')
      const end = formatIsoDateWithPattern(config.value[1], fmt, 'end')
      return [begin, end]
    }
    return null
  }
  if (typeof config.value === 'string' && config.value.trim()) {
    return formatIsoDateWithPattern(config.value, fmt, 'start')
  }
  if (Array.isArray(config.value) && config.value[0]) {
    return formatIsoDateWithPattern(config.value[0], fmt, 'start')
  }
  return null
}

export function formatDatePickerDisplay(config: DatePickerElementConfig): string {
  const fmt = config.displayFormat || 'YYYY-MM-DD'
  if (config.mode === 'range') {
    if (Array.isArray(config.value) && config.value[0] && config.value[1]) {
      const begin = formatIsoDateWithPattern(config.value[0], fmt, 'start')
      const end = formatIsoDateWithPattern(config.value[1], fmt, 'end')
      return `${begin} ~ ${end}`
    }
    return ''
  }
  if (typeof config.value === 'string' && config.value.trim()) {
    return formatIsoDateWithPattern(config.value, fmt, 'start')
  }
  if (Array.isArray(config.value) && config.value[0]) {
    return formatIsoDateWithPattern(config.value[0], fmt, 'start')
  }
  return ''
}

export function serializeDatePickerVariableCode(config: DatePickerElementConfig): string {
  const output = formatDatePickerOutput(config)
  return JSON.stringify(output)
}

export class DatePickerElement extends BaseElement<DatePickerElementSchema> {
  public readonly type = 'date-picker' as const
  public datePickerConfig: DatePickerElementConfig

  constructor(schema: DatePickerElementSchema) {
    super(schema)
    const cfg = schema.datePickerConfig
    const mode = cfg?.mode || 'single'
    this.datePickerConfig = {
      mode,
      showPresets: Boolean(cfg?.showPresets),
      placeholder: cfg?.placeholder || (mode === 'range' ? '选择日期范围' : '选择日期'),
      displayFormat: cfg?.displayFormat || 'YYYY-MM-DD',
      valueFormat: cfg?.valueFormat || 'YYYY-MM-DD',
      value:
        cfg?.value !== undefined
          ? Array.isArray(cfg.value)
            ? [cfg.value[0], cfg.value[1]]
            : cfg.value
          : mode === 'range'
            ? [shiftDaysIso(-6), getTodayIso()]
            : getTodayIso(),
      boundVariableId: cfg?.boundVariableId,
      boundVariableName: cfg?.boundVariableName,
      inheritGlobalTheme: cfg?.inheritGlobalTheme ?? true,
      textColor: cfg?.textColor || '#e2e8f0',
      fontSize: cfg?.fontSize ?? 13
    }
  }

  public toJSON(): DatePickerElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'date-picker',
      datePickerConfig: JSON.parse(JSON.stringify(this.datePickerConfig))
    }
  }
}
