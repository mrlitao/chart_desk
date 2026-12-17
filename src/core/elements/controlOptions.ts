import { evaluateScopedCallback } from '../engine/GlobalVariableRuntime'
import type { ControlOptionItem, ControlOptionValue, DataBindingMode } from '../types/schema'

export const DEFAULT_OPTIONS_CONTROL_CALLBACK = [
  '// data 为数据协议返回的响应数据，options 为当前选项列表',
  '// 返回值必须为 Array<{ label: string, value: string | number | boolean, [key: string]: any }>',
  'const list = Array.isArray(data) ? data : Array.isArray(data?.list) ? data.list : Array.isArray(data?.data) ? data.data : null',
  'if (!list) return options',
  'return list.map((item) => ({',
  '  ...item,',
  '  label: String(item?.label ?? item?.name ?? item?.value ?? ""),',
  '  value: item?.value ?? item?.id ?? ""',
  '}))'
].join('\n')

export function isValidControlOptionValue(val: unknown): val is ControlOptionValue {
  return (
    typeof val === 'string' ||
    (typeof val === 'number' && Number.isFinite(val)) ||
    typeof val === 'boolean'
  )
}

/**
 * Validates and normalizes callback output against:
 * Array<{ label: string, value: string | number | boolean, [key: string]: any }>
 */
export function normalizeControlOptions(res: unknown): ControlOptionItem[] | null {
  if (!Array.isArray(res)) return null
  const normalized: ControlOptionItem[] = []
  for (const item of res) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return null
    const record = item as Record<string, unknown>
    if (typeof record.label !== 'string') return null
    if (!isValidControlOptionValue(record.value)) return null
    normalized.push({
      ...record,
      label: record.label,
      value: record.value
    })
  }
  return normalized
}

export function initControlOptions(
  rawOptions: ControlOptionItem[] | undefined,
  fallbackDefaults: ControlOptionItem[]
): ControlOptionItem[] {
  if (Array.isArray(rawOptions) && rawOptions.length > 0) {
    const valid = rawOptions
      .filter((o): o is ControlOptionItem => Boolean(o && typeof o === 'object' && !Array.isArray(o)))
      .map((o) => ({
        ...o,
        label: String(o.label ?? ''),
        value: isValidControlOptionValue(o.value) ? o.value : String(o.value ?? '')
      }))
    if (valid.length > 0) return valid
  }
  return fallbackDefaults.map((o) => ({ ...o }))
}

export function resolveControlOptionsFromCallback(
  fallbackOptions: ControlOptionItem[],
  bindingMode: DataBindingMode,
  callbackCode: string | undefined,
  runtimePayload?: unknown,
  globalVars?: Record<string, unknown>
): ControlOptionItem[] {
  if (runtimePayload === undefined || bindingMode === 'none') {
    return fallbackOptions
  }
  const code = callbackCode?.trim()
  if (!code) return fallbackOptions

  const clonedOptions = fallbackOptions.map((item) => ({ ...item }))
  const evaluated = evaluateScopedCallback(code, 'options', runtimePayload, clonedOptions, globalVars)
  if (!evaluated.ok) return fallbackOptions
  return normalizeControlOptions(evaluated.value) ?? fallbackOptions
}

export function withResolvedControlOptions<T extends { options: ControlOptionItem[] }>(
  config: T,
  bindingMode: DataBindingMode,
  callbackCode: string | undefined,
  runtimePayload?: unknown,
  globalVars?: Record<string, unknown>
): T {
  const options = resolveControlOptionsFromCallback(
    config.options,
    bindingMode,
    callbackCode,
    runtimePayload,
    globalVars
  )
  if (options === config.options) {
    return config
  }
  return {
    ...config,
    options
  }
}
