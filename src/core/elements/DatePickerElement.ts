import { BaseElement } from './BaseElement'
import { clampIntegerValue } from '../../utils/numericInput'
import type { DatePickerElementConfig, DatePickerElementSchema } from '../types/schema'
import { resolveControlTheme, type ResolvedControlTheme } from './controlTheme'

export type ResolvedDatePickerTheme = ResolvedControlTheme
export const resolveDatePickerTheme = resolveControlTheme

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
      fontSize: clampIntegerValue(cfg?.fontSize, 10, 48, 13)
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
