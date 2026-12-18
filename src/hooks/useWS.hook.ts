import { ref, getCurrentScope, onScopeDispose, type Ref } from 'vue'
import type { WsSessionOptions, WsSession } from '../types/comm'

export type { WsSessionOptions, WsSession }

/**
 * 创建一条 WebSocket 长连接会话（非组件环境也可用）
 */
export function createWsSession(options: WsSessionOptions): WsSession {
  let socket: WebSocket | null = null
  let heartbeatTimer: ReturnType<typeof setInterval> | null = null
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null
  let stopped = false

  const clearTimers = () => {
    if (heartbeatTimer !== null) {
      clearInterval(heartbeatTimer)
      heartbeatTimer = null
    }
    if (reconnectTimer !== null) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
  }

  const stop = (): void => {
    const wasActive = !stopped && (socket !== null || reconnectTimer !== null)
    stopped = true
    clearTimers()
    if (socket) {
      const current = socket
      socket = null
      current.onopen = null
      current.onmessage = null
      current.onerror = null
      current.onclose = null
      try {
        current.close()
      } catch {
        // ignore close errors
      }
    }
    if (wasActive) {
      options.onStatus?.('closed')
    }
  }

  const send = (payload: string): boolean => {
    if (!socket || socket.readyState !== WebSocket.OPEN) return false
    try {
      socket.send(payload)
      return true
    } catch {
      return false
    }
  }

  const connectOnce = (): void => {
    if (stopped || !options.url) return
    clearTimers()
    options.onStatus?.('connecting')

    try {
      const protocols = Array.isArray(options.protocols)
        ? options.protocols.filter(Boolean)
        : options.protocols
          ? options.protocols
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : undefined

      const instance =
        protocols && protocols.length > 0
          ? new WebSocket(options.url, protocols)
          : new WebSocket(options.url)

      socket = instance
      let hadError = false

      instance.onopen = () => {
        if (stopped || socket !== instance) return
        hadError = false
        options.onStatus?.('connected')

        if (options.sendMessage && options.sendMessage.trim()) {
          try {
            instance.send(options.sendMessage)
          } catch (err) {
            options.onStatus?.('error', String((err as Error)?.message || err))
          }
        }

        const hbMs = Number(options.heartbeatInterval ?? 0)
        if (Number.isFinite(hbMs) && hbMs >= 1000) {
          const hbText = options.heartbeatMessage?.trim() || 'ping'
          heartbeatTimer = setInterval(() => {
            if (instance.readyState === WebSocket.OPEN) {
              try {
                instance.send(hbText)
              } catch {
                // ignore heartbeat send errors
              }
            }
          }, Math.floor(hbMs))
        }
      }

      instance.onmessage = (event: MessageEvent) => {
        if (stopped || socket !== instance) return
        const data = typeof event.data === 'string' ? event.data : String(event.data ?? '')
        options.onMessage(data)
      }

      instance.onerror = () => {
        if (stopped || socket !== instance) return
        hadError = true
        options.onStatus?.('error', 'WebSocket 连接异常')
      }

      instance.onclose = () => {
        if (socket !== instance) return
        socket = null
        clearTimers()
        if (stopped) return

        const retryMs = Number(options.retryDelay ?? 0)
        if (!hadError) {
          options.onStatus?.('closed')
        }
        if (Number.isFinite(retryMs) && retryMs >= 500) {
          reconnectTimer = setTimeout(() => {
            if (!stopped) connectOnce()
          }, Math.floor(retryMs))
        }
      }
    } catch (err) {
      options.onStatus?.('error', String((err as Error)?.message || err))
    }
  }

  const start = (): void => {
    if (socket || !options.url) return
    stopped = false
    connectOnce()
  }

  return {
    start,
    stop,
    send,
    isRunning: () => !stopped && (socket !== null || reconnectTimer !== null)
  }
}

/**
 * 组合式封装：在组件 setup 中使用，自动追踪 WebSocket 连接状态
 */
export function useWS(getOptions: () => WsSessionOptions): {
  status: Ref<CommStatus>
  error: Ref<string>
  start: () => void
  stop: () => void
  send: (payload: string) => boolean
} {
  const status = ref<CommStatus>('idle')
  const error = ref('')
  let session: WsSession | null = null

  const getOptionsWithStatus = (): WsSessionOptions => {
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
    session = createWsSession(getOptionsWithStatus())
    session.start()
  }

  const stop = (): void => {
    session?.stop()
    session = null
  }

  const send = (payload: string): boolean => {
    return session ? session.send(payload) : false
  }

  if (getCurrentScope()) {
    onScopeDispose(stop)
  }

  return { status, error, start, stop, send }
}
