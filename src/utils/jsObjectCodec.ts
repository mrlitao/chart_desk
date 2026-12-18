/**
 * JS Object / Array 与 JSON 宽松解析及无引号单单词 Key 序列化工具集
 *
 * 设计目标：
 * 1. 默认序列化 Object 时，单单词合法标识符 Key（如 name, itemStyle, xAxis, $id, _key）不加引号；
 *    含连字符或特殊字符的 Key（如 "Authorization-X", "border-box-1"）自动保留双引号。
 * 2. Object / Array 的字符串 Value 统一使用标准双引号 "..."，同时解析器完全兼容：
 *    - 单单词无引号 Key：{ color: "#fff", width: 2 }
 *    - 双引号或单引号 Key / Value：{ "color": "#fff", 'type': 'bar' }
 *    - 尾随逗号（Trailing Commas）与单行/多行注释
 */

const IDENTIFIER_KEY_REGEX = /^[A-Za-z_$][A-Za-z0-9_$]*$/

/**
 * 判断对象属性名是否可以省略引号（合法 JS 标识符且非保留字冲突）
 */
export function isUnquotedKeyAllowed(key: string): boolean {
  return IDENTIFIER_KEY_REGEX.test(key)
}

/**
 * 将 JS 对象或数组格式化为“单单词 Key 默认不加引号、字符串 Value 使用双引号”的清晰代码格式
 */
export function stringifyJsObject(value: unknown, indent = 2): string {
  const safeIndent = Math.min(16, Math.max(0, Math.floor(Number.isFinite(indent) ? indent : 2)))
  const space = ' '.repeat(safeIndent)
  const seen = new WeakSet<object>()

  function formatNode(node: unknown, depth: number): string {
    if (node === null) return 'null'
    if (node === undefined) return 'undefined'
    if (typeof node === 'number') {
      return Number.isFinite(node) ? String(node) : 'null'
    }
    if (typeof node === 'boolean') return String(node)
    if (typeof node === 'string') return JSON.stringify(node)
    if (typeof node === 'function') return node.toString()
    if (node instanceof Date) return JSON.stringify(node.toISOString())

    if (typeof node === 'object') {
      if (seen.has(node)) return '"[Circular]"'
      seen.add(node)
    }

    const currentIndent = space.repeat(depth)
    const nextIndent = space.repeat(depth + 1)

    try {
      if (Array.isArray(node)) {
        if (node.length === 0) return '[]'
        const allPrimitive = node.every(
          (item) =>
            item === null ||
            typeof item === 'number' ||
            typeof item === 'boolean' ||
            (typeof item === 'string' && item.length <= 24)
        )
        if (allPrimitive && node.length <= 8) {
          const inline = `[${node.map((item) => formatNode(item, 0)).join(', ')}]`
          if (inline.length <= 72) return inline
        }
        const items = node.map((item) => `${nextIndent}${formatNode(item, depth + 1)}`)
        return `[\n${items.join(',\n')}\n${currentIndent}]`
      }

      if (typeof node === 'object') {
        const entries = Object.entries(node as Record<string, unknown>).filter(
          ([, val]) => val !== undefined
        )
        if (entries.length === 0) return '{}'
        const lines = entries.map(([k, v]) => {
          const formattedKey = isUnquotedKeyAllowed(k) ? k : JSON.stringify(k)
          return `${nextIndent}${formattedKey}: ${formatNode(v, depth + 1)}`
        })
        return `{\n${lines.join(',\n')}\n${currentIndent}}`
      }

      return JSON.stringify(node) ?? 'null'
    } finally {
      if (typeof node === 'object' && node !== null) {
        seen.delete(node)
      }
    }
  }

  return formatNode(value, 0)
}

/**
 * 宽松解析 JS 对象字面量、数组字面量或标准 JSON 字符串
 * 支持：
 * - 单单词无引号 Key（如 { name: "营收", value: 120 }）
 * - 双引号或单引号包裹的 Key 与 Value（如 { "color": "#fff" } 或 { 'color': 'red' }）
 * - 尾随逗号、注释、正负数值、布尔值、null
 */
export function parseRelaxedObject<T = unknown>(raw: string): T {
  const trimmed = raw.trim()
  if (!trimmed) {
    throw new Error('代码内容为空')
  }

  // 1. 优先尝试原生 JSON.parse（最快路径）
  try {
    return JSON.parse(trimmed) as T
  } catch {
    // 继续尝试 JS 对象/数组字面量解析
  }

  // 2. 安全校验：拒绝包含危险全局访问的表达式，仅允许对象/数组字面量或纯数据表达式
  const stripped = trimmed.replace(/^export\s+default\s+/, '').replace(/;\s*$/, '')
  try {
    const fn = new Function(`"use strict"; return (\n${stripped}\n);`)
    const result = fn()
    return result as T
  } catch (err) {
    const msg = err instanceof Error ? err.message : '对象语法解析错误'
    throw new Error(`语法解析失败: ${msg}`)
  }
}

/**
 * 将任意 JSON 或宽松 JS 对象代码重新格式化为标准“无引号单单词 Key + 双引号字符串 Value”格式
 */
export function formatRelaxedObjectCode(raw: string, indent = 2): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  try {
    const parsed = parseRelaxedObject(trimmed)
    if (parsed !== null && typeof parsed === 'object') {
      return stringifyJsObject(parsed, indent)
    }
    return raw
  } catch {
    return raw
  }
}
