import { fetchEventSource } from '@microsoft/fetch-event-source'
import { showGlobalLoading, hideGlobalLoading } from '@/composables/useGlobalLoading'

export const CHART_DESK_AUTH_STORAGE_KEY = 'CHART-DESK-AUTHORIZATION'
export const CHART_DESK_AUTH_UNDERSCORE_KEY = 'CHART-DESK_AUTHORIZATION'

/**
 * 构建带身份认证的请求头，自动读取 localStorage['CHART-DESK-AUTHORIZATION'] 或 ['CHART-DESK_AUTHORIZATION'] 写入 Authorization-X
 */
export function buildAuthHeaders(baseHeaders?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...(baseHeaders || {}) }
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const token =
        window.localStorage.getItem(CHART_DESK_AUTH_STORAGE_KEY) ||
        window.localStorage.getItem(CHART_DESK_AUTH_UNDERSCORE_KEY)
      if (token && !headers['Authorization-X']) {
        headers['Authorization-X'] = token
      }
    } catch {
      // ignore storage access errors
    }
  }
  return headers
}

export interface HttpRequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | string
  headers?: Record<string, string>
  body?: string
  signal?: AbortSignal
  /** 是否在请求期间激活全屏 Loading 遮罩，默认 false */
  loading?: boolean
}

/**
 * 二次封装原生 fetch：统一处理 Authorization-X 认证头与可选全屏 Loading 遮罩
 */
export async function requestHttp<T = unknown>(options: HttpRequestOptions): Promise<T> {
  const useLoading = options.loading === true
  if (useLoading) {
    showGlobalLoading('正在请求 HTTP 数据...')
  }
  try {
    const init: RequestInit = {
      method: options.method || 'GET',
      headers: buildAuthHeaders(options.headers),
      signal: options.signal
    }
    if (init.method !== 'GET' && options.body) {
      init.body = options.body
    }
    const response = await fetch(options.url, init)
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`)
    }
    const contentType = response.headers.get('content-type') || ''
    if (contentType.includes('application/json')) {
      return (await response.json()) as T
    }
    const text = await response.text()
    try {
      return JSON.parse(text) as T
    } catch {
      return text as unknown as T
    }
  } finally {
    if (useLoading) {
      hideGlobalLoading()
    }
  }
}

export interface SseConnectOptions {
  url: string
  method?: 'GET' | 'POST'
  headers?: Record<string, string>
  body?: string
  signal?: AbortSignal
  eventName?: string
  /** 是否在建立连接期间激活全屏 Loading 遮罩，默认 false */
  loading?: boolean
  onopen?: (response: Response) => Promise<void> | void
  onmessage: (payload: unknown) => void
  onerror?: (err: unknown) => void
}

/**
 * 二次封装 @microsoft/fetch-event-source：统一注入 Authorization-X 认证头与可选全屏 Loading 遮罩
 */
export async function connectSse(options: SseConnectOptions): Promise<void> {
  const useLoading = options.loading === true
  let loadingReleased = false
  const releaseLoading = () => {
    if (useLoading && !loadingReleased) {
      loadingReleased = true
      hideGlobalLoading()
    }
  }

  if (useLoading) {
    showGlobalLoading('正在连接 SSE 数据流...')
  }

  try {
    await fetchEventSource(options.url, {
      method: options.method || 'GET',
      headers: buildAuthHeaders(options.headers),
      body: options.method === 'POST' ? options.body : undefined,
      signal: options.signal,
      openWhenHidden: true,
      onopen: async (response) => {
        releaseLoading()
        if (!response.ok) {
          throw new Error(`SSE HTTP ${response.status}`)
        }
        await options.onopen?.(response)
      },
      onmessage: (event) => {
        if (options.eventName && event.event && event.event !== options.eventName) {
          return
        }
        if (!event.data) return
        try {
          options.onmessage(JSON.parse(event.data))
        } catch {
          options.onmessage(event.data)
        }
      },
      onerror: (err) => {
        releaseLoading()
        options.onerror?.(err)
        throw err
      }
    })
  } finally {
    releaseLoading()
  }
}
