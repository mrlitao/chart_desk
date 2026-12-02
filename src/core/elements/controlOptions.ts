import { buildScopeEntries } from '../engine/GlobalVariableRuntime'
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
  try {
    const varsObj = globalVars ?? {}
    const scope = buildScopeEntries(varsObj, ['data', 'options', 'vars'])
    const fn = new Function('data', 'options', 'vars', ...scope.names, code)
    const res = fn(runtimePayload, clonedOptions, varsObj, ...scope.values)
    return normalizeControlOptions(res) ?? fallbackOptions
  } catch {
    return fallbackOptions
  }
}
