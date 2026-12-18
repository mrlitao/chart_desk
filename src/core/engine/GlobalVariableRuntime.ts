import type { GlobalVariableItem } from '../types/schema'

const JS_RESERVED_WORDS = new Set([
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'debugger',
  'default',
  'delete',
  'do',
  'else',
  'enum',
  'export',
  'extends',
  'false',
  'finally',
  'for',
  'function',
  'if',
  'import',
  'in',
  'instanceof',
  'let',
  'new',
  'null',
  'return',
  'super',
  'switch',
  'this',
  'throw',
  'true',
  'try',
  'typeof',
  'var',
  'void',
  'while',
  'with',
  'yield',
  'await',
  'static',
  'implements',
  'interface',
  'package',
  'private',
  'protected',
  'public',
  'arguments',
  'eval',
  '__proto__',
  'prototype',
  'constructor'
])

export const GLOBAL_VAR_COLORS = [
  '#22c55e',
  '#38bdf8',
  '#a855f7',
  '#f59e0b',
  '#ec4899',
  '#14b8a6',
  '#6366f1',
  '#f97316'
]

export function isValidJsIdentifier(name: string): boolean {
  const trimmed = name.trim()
  if (!trimmed) return false
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(trimmed)) return false
  return !JS_RESERVED_WORDS.has(trimmed)
}

export function validateVariableName(
  name: string,
  allVars: GlobalVariableItem[],
  currentId?: string
): { valid: boolean; reason?: string } {
  const trimmed = name.trim()
  if (!trimmed) {
    return { valid: false, reason: '变量名不能为空' }
  }
  if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(trimmed)) {
    return { valid: false, reason: '须以字母、_ 或 $ 开头，仅含字母/数字/_/$' }
  }
  if (JS_RESERVED_WORDS.has(trimmed)) {
    return { valid: false, reason: '不能使用 JS 保留字' }
  }
  const dup = allVars.find((v) => v.id !== currentId && v.name.trim() === trimmed)
  if (dup) {
    return { valid: false, reason: '变量名已存在' }
  }
  return { valid: true }
}

export function generateUniqueVariableName(
  base: string,
  existing: GlobalVariableItem[]
): string {
  const cleanBase = isValidJsIdentifier(base) ? base : 'varItem'
  const used = new Set(existing.map((v) => v.name.trim()))
  if (!used.has(cleanBase)) return cleanBase
  let idx = 1
  while (used.has(`${cleanBase}${idx}`)) {
    idx++
  }
  return `${cleanBase}${idx}`
}

export interface EvaluatedVariableResult {
  ok: boolean
  value: unknown
  typeLabel: string
  error?: string
}

export function getJsValueTypeLabel(value: unknown): string {
  if (value === null) return 'null'
  if (value === undefined) return 'undefined'
  if (Array.isArray(value)) return `Array(${value.length})`
  const t = typeof value
  if (t === 'function') return 'Function'
  if (t === 'object') return 'Object'
  if (t === 'string') return 'String'
  if (t === 'number') return 'Number'
  if (t === 'boolean') return 'Boolean'
  return t
}

export function evaluateVariableCode(code: string): EvaluatedVariableResult {
  const trimmed = (code ?? '').trim()
  if (!trimmed) {
    return { ok: true, value: undefined, typeLabel: 'undefined' }
  }
  const expr = trimmed.replace(/;+\s*$/, '')
  // Fast path for standard JSON literals (covers all bound interactive controls without new Function overhead)
  try {
    const jsonVal = JSON.parse(expr)
    return {
      ok: true,
      value: jsonVal,
      typeLabel: getJsValueTypeLabel(jsonVal)
    }
  } catch {
    // Fall back to JS expression evaluation for non-JSON expressions (e.g. functions, Date, unquoted keys)
  }
  try {
    const fn = new Function(`"use strict"; return (${expr})`)
    const value = fn()
    return {
      ok: true,
      value,
      typeLabel: getJsValueTypeLabel(value)
    }
  } catch (err) {
    return {
      ok: false,
      value: undefined,
      typeLabel: 'Error',
      error: err instanceof Error ? err.message : String(err)
    }
  }
}

export function buildGlobalVariableMap(
  vars: GlobalVariableItem[] | undefined
): Record<string, unknown> {
  const map: Record<string, unknown> = {}
  if (!Array.isArray(vars) || vars.length === 0) return map
  for (const item of vars) {
    const key = item.name?.trim()
    if (!key || !isValidJsIdentifier(key)) continue
    const res = evaluateVariableCode(item.valueCode)
    if (res.ok) {
      map[key] = res.value
    }
  }
  return map
}

/**
 * Splits a global variable dictionary into safe parameter names & values
 * that do not collide with a function's own formal parameters.
 */
export function buildScopeEntries(
  globalVars: Record<string, unknown> | undefined,
  reservedParamNames: string[]
): { names: string[]; values: unknown[] } {
  const names: string[] = []
  const values: unknown[] = []
  if (!globalVars) return { names, values }
  const blocked = new Set(reservedParamNames)
  for (const [k, v] of Object.entries(globalVars)) {
    if (!blocked.has(k) && isValidJsIdentifier(k)) {
      names.push(k)
      values.push(v)
    }
  }
  return { names, values }
}

/**
 * Safely executes a user-defined callback body with `(data, <targetParamName>, vars, ...globalScope)`
 * and returns `{ ok: true, value }` or `{ ok: false }`.
 */
export function evaluateScopedCallback(
  code: string,
  targetParamName: string,
  runtimePayload: unknown,
  targetValue: unknown,
  globalVars?: Record<string, unknown>
): { ok: true; value: unknown } | { ok: false } {
  try {
    const varsObj = globalVars ?? {}
    const scope = buildScopeEntries(varsObj, ['data', targetParamName, 'vars'])
    const fn = new Function('data', targetParamName, 'vars', ...scope.names, code)
    return {
      ok: true,
      value: fn(runtimePayload, targetValue, varsObj, ...scope.values)
    }
  } catch {
    return { ok: false }
  }
}
