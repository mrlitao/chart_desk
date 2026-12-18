import { ref, getCurrentScope, onScopeDispose, type Ref } from 'vue'
import type { HttpSessionOptions, HttpSession } from '../types/comm'
import { showGlobalLoading, hideGlobalLoading } from '../composables/useGlobalLoading'

export type { HttpSessionOptions, HttpSession }

/**
 * 读取本地存储中的身份认证标识，兼容 `CHART-DESK_AUTHORIZATION` 与 `CHART-DESK-AUTHORIZATION`
 */
export function resolveAuthToken(): string {
  if (typeof window === 'undefined' || !window.localStorage) return ''
  try {
    return (
      window.localStorage.getItem('CHART-DESK_AUTHORIZATION') ||
      window.localStorage.getItem('CHART-DESK-AUTHORIZATION') ||
      ''
    )
  } catch {
    return ''
  }
}

/**
 * 创建一条 HTTP 请求/轮询会话（非组件环境也可用）
 */
export function createHttpSession(options: HttpSessionOptions): HttpSession {
  let controller: AbortController | null = null
  let timer: ReturnType<typeof setInterval> | null = null
  let running = false

  const fetchOnce = async (): Promise<void> => {
    if (!options.url) return
    controller?.abort()
    controller = new AbortController()
    const signal = controller.signal

    options.onStatus?.('connecting')
    const useLoading = options.loading === true
    if (useLoading) {
      showGlobalLoading('正在请求 HTTP 数据...')
    }

    try {
      const token = resolveAuthToken()
      const headers: Record<string, string> = {
        Accept: 'application/json',
        ...(token ? { 'Authorization-X': token.startsWith('Bearer ') ? token : `Bearer ${token}` } : {}),
        ...(options.headers || {})
      }

      const method = (options.method || 'GET').toUpperCase()
      const isBodyMethod = method !== 'GET' && method !== 'HEAD'
      if (isBodyMethod && options.body) {
        if (options.body instanceof FormData) {
          // Let fetch automatically generate the multipart boundary
          delete headers['Content-Type']
          delete headers['content-type']
        } else if (!headers['Content-Type'] && !headers['content-type']) {
          headers['Content-Type'] = options.contentType || 'application/json'
        }
      }

      const response = await fetch(options.url, {
        method,
        headers,
        body: isBodyMethod ? options.body : undefined,
        signal
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`)
      }

      const contentType = response.headers.get('content-type') || ''
      let payload: unknown
      if (contentType.includes('application/json')) {
        payload = await response.json()
      } else {
        const text = await response.text()
        try {
          payload = JSON.parse(text)
        } catch {
          payload = text
        }
      }

      if (signal.aborted) return
      options.onStatus?.('connected')
      options.onData(payload)
    } catch (err) {
      if (signal.aborted) return
      options.onStatus?.('error', String((err as Error)?.message || err))
    } finally {
      if (useLoading) {
        hideGlobalLoading()
      }
    }
  }

  const stop = (): void => {
    const wasActive = running || controller !== null || timer !== null
    running = false
    if (timer) {
      clearInterval(timer)
      timer = null
    }
    controller?.abort()
    controller = null
    if (wasActive) {
      options.onStatus?.('closed')
    }
  }

  const start = (): void => {
    if (running) return
    running = true
    void fetchOnce()

    const interval = Number(options.interval ?? 0)
    if (Number.isFinite(interval) && interval >= 500) {
      timer = setInterval(() => {
        if (running) void fetchOnce()
      }, Math.floor(interval))
    }
  }

  return { start, stop, fetchOnce, isRunning: () => running }
}

/**
 * 组合式封装：在组件 setup 中使用，自动追踪 HTTP 请求状态
 */
export function useHTTP(getOptions: () => HttpSessionOptions): {
  status: Ref<CommStatus>
  error: Ref<string>
  start: () => void
  stop: () => void
  fetchOnce: () => Promise<void>
} {
  const status = ref<CommStatus>('idle')
  const error = ref('')
  let session: HttpSession | null = null

  const getOptionsWithStatus = (): HttpSessionOptions => {
    const base = getOptions()
    return {
      ...base,
      onStatus: (next, message) => {
        status.value = next
        if (message) error.value = message
        else if (next === 'connected') error.value = ''
        base.onStatus?.(next, message)
      }
    }
  }

  const start = (): void => {
    session?.stop()
    session = createHttpSession(getOptionsWithStatus())
    session.start()
  }

  const stop = (): void => {
    session?.stop()
    session = null
  }

  const fetchOnce = async (): Promise<void> => {
    if (!session) {
      session = createHttpSession(getOptionsWithStatus())
    }
    await session.fetchOnce()
  }

  if (getCurrentScope()) {
    onScopeDispose(stop)
  }

  return { status, error, start, stop, fetchOnce }
}
