import type {
  DataProtocol,
  DataSourceBodyType,
  DataSourceParamItem,
  DataSourceStaticValueType
} from '../../types/comm'

export function protocolSupportsBody(protocol: DataProtocol, method?: string): boolean {
  const upper = (method || 'GET').toUpperCase()
  if (protocol === 'http') {
    return upper === 'POST' || upper === 'PUT' || upper === 'DELETE'
  }
  if (protocol === 'sse') {
    return upper === 'POST'
  }
  return false
}

export function parseStaticParamValue(
  raw: string | undefined,
  type: DataSourceStaticValueType = 'string'
): unknown {
  const text = raw ?? ''
  if (type === 'number') {
    const n = Number(text)
    return Number.isFinite(n) ? n : 0
  }
  if (type === 'boolean') {
    const lower = text.trim().toLowerCase()
    return lower === 'true' || lower === '1'
  }
  if (type === 'json') {
    try {
      return JSON.parse(text)
    } catch {
      return text
    }
  }
  return text
}

export interface ResolvedProtocolParams {
  query: Record<string, unknown>
  body: Record<string, unknown>
  topic: Record<string, unknown>
}

export function resolveProtocolParams(
  params: DataSourceParamItem[] | undefined,
  globalVars: Record<string, unknown>,
  protocol: DataProtocol,
  method?: string
): ResolvedProtocolParams {
  const query: Record<string, unknown> = {}
  const body: Record<string, unknown> = {}
  const topic: Record<string, unknown> = {}
  if (!Array.isArray(params) || params.length === 0) {
    return { query, body, topic }
  }

  const canUseBody = protocolSupportsBody(protocol, method)

  for (const item of params) {
    const key = item.key?.trim()
    if (!key) continue

    let value: unknown
    if (item.source === 'variable') {
      const varName = item.variableName?.trim()
      if (!varName || !(varName in globalVars)) continue
      value = globalVars[varName]
      if (typeof value === 'function') {
        try {
          value = value()
        } catch {
          continue
        }
      }
    } else {
      value = parseStaticParamValue(item.staticValue, item.staticType || 'string')
    }

    if (value === undefined) continue

    if (protocol === 'mqtt') {
      topic[key] = value
    } else if (item.location === 'body' && canUseBody) {
      body[key] = value
    } else {
      query[key] = value
    }
  }

  return { query, body, topic }
}

export function appendQueryParams(
  rawUrl: string,
  query: Record<string, unknown>
): string {
  const entries = Object.entries(query)
  if (entries.length === 0) return rawUrl

  const hashIdx = rawUrl.indexOf('#')
  const beforeHash = hashIdx >= 0 ? rawUrl.slice(0, hashIdx) : rawUrl
  const hashPart = hashIdx >= 0 ? rawUrl.slice(hashIdx) : ''
  const qIdx = beforeHash.indexOf('?')
  const basePath = qIdx >= 0 ? beforeHash.slice(0, qIdx) : beforeHash
  const existingQuery = qIdx >= 0 ? beforeHash.slice(qIdx + 1) : ''

  const search = new URLSearchParams(existingQuery)
  let changed = false
  for (const [k, v] of entries) {
    if (v === null || v === undefined) continue
    search.set(k, serializeScalarOrJson(v))
    changed = true
  }
  if (!changed) return rawUrl
  const qs = search.toString()
  return qs ? `${basePath}?${qs}${hashPart}` : `${basePath}${hashPart}`
}

export function mergeJsonBody(
  existingBody: string | undefined,
  bodyParams: Record<string, unknown>
): string | undefined {
  const keys = Object.keys(bodyParams)
  if (keys.length === 0) return existingBody

  let base: Record<string, unknown> = {}
  if (existingBody && existingBody.trim()) {
    try {
      const parsed = JSON.parse(existingBody)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        base = parsed as Record<string, unknown>
      }
    } catch {
      // keep base empty if existing body is not JSON object
    }
  }
  return JSON.stringify({ ...base, ...bodyParams })
}

export interface BuiltProtocolBody {
  body: BodyInit | undefined
  contentType?: string
}

function serializeScalarOrJson(v: unknown): string {
  if (v === null || v === undefined) return ''
  if (Array.isArray(v) || typeof v === 'object') {
    try {
      return JSON.stringify(v)
    } catch {
      return String(v)
    }
  }
  return String(v)
}

export function buildProtocolBody(
  bodyType: DataSourceBodyType | undefined,
  existingBody: string | undefined,
  bodyParams: Record<string, unknown>
): BuiltProtocolBody {
  const mode: DataSourceBodyType = bodyType || 'json'
  const entries = Object.entries(bodyParams)

  if (mode === 'form-data') {
    if (entries.length === 0) {
      return { body: undefined, contentType: undefined }
    }
    const formData = new FormData()
    for (const [k, v] of entries) {
      if (v === undefined) continue
      formData.append(k, serializeScalarOrJson(v))
    }
    return { body: formData, contentType: undefined }
  }

  if (mode === 'x-www-form-urlencoded') {
    if (entries.length === 0) {
      return { body: undefined, contentType: undefined }
    }
    const search = new URLSearchParams()
    for (const [k, v] of entries) {
      if (v === undefined) continue
      search.append(k, serializeScalarOrJson(v))
    }
    return {
      body: search.toString(),
      contentType: 'application/x-www-form-urlencoded;charset=UTF-8'
    }
  }

  const jsonBody = mergeJsonBody(existingBody, bodyParams)
  return {
    body: jsonBody,
    contentType: jsonBody ? 'application/json' : undefined
  }
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function interpolateMqttTopic(
  rawTopic: string,
  topicParams: Record<string, unknown>
): string {
  let result = rawTopic
  for (const [k, v] of Object.entries(topicParams)) {
    const escapedKey = escapeRegExp(k)
    const str = Array.isArray(v) ? v.join(',') : v === null || v === undefined ? '' : String(v)
    result = result.replace(
      new RegExp(`\\{\\{\\s*${escapedKey}\\s*\\}\\}|\\{\\s*${escapedKey}\\s*\\}`, 'g'),
      () => str
    )
  }
  return result
}
