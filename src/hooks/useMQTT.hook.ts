import { ref, type Ref } from 'vue'
import mqtt, { type MqttClient } from 'mqtt'

/**
 * MQTT 连接会话配置（参照 useSSE.hook.ts 规范）
 */
export interface MqttSessionOptions {
  brokerUrl: string
  topic: string
  clientId?: string
  username?: string
  password?: string
  qos?: 0 | 1 | 2
  reconnectPeriod?: number
  onMessage: (data: string, topic: string) => void
  onStatus?: (status: CommStatus, message?: string) => void
}

export interface MqttSession {
  start: () => void
  stop: () => void
  isRunning: () => boolean
}

/**
 * 创建一条 MQTT 订阅会话（非组件环境也可用）
 */
export function createMqttSession(options: MqttSessionOptions): MqttSession {
  let client: MqttClient | null = null

  const stop = (): void => {
    if (client) {
      try {
        client.end(true)
      } catch {
        // ignore close errors
      }
      client = null
    }
    options.onStatus?.('closed')
  }

  const start = (): void => {
    if (client || !options.brokerUrl) return
    options.onStatus?.('connecting')
    try {
      const instance = mqtt.connect(options.brokerUrl, {
        clientId: options.clientId || `chartdesk_${Math.random().toString(16).slice(2, 10)}`,
        username: options.username || undefined,
        password: options.password || undefined,
        reconnectPeriod: options.reconnectPeriod ?? 5000,
        connectTimeout: 8000
      })

      instance.on('connect', () => {
        options.onStatus?.('connected')
        if (options.topic) {
          instance.subscribe(options.topic, { qos: options.qos ?? 0 }, (err) => {
            if (err) {
              options.onStatus?.('error', err.message)
            }
          })
        }
      })

      instance.on('message', (topic, payloadBuffer) => {
        options.onMessage(payloadBuffer.toString('utf-8'), topic)
      })

      instance.on('error', (err) => {
        options.onStatus?.('error', err.message)
      })

      instance.on('close', () => {
        if (client === instance) {
          options.onStatus?.('closed')
        }
      })

      client = instance
    } catch (err) {
      options.onStatus?.('error', String((err as Error)?.message || err))
    }
  }

  return { start, stop, isRunning: () => !!client }
}

/**
 * 组合式封装：在组件 setup 中使用，自动追踪 MQTT 连接状态
 */
export function useMQTT(getOptions: () => MqttSessionOptions): {
  status: Ref<CommStatus>
  error: Ref<string>
  start: () => void
  stop: () => void
} {
  const status = ref<CommStatus>('idle')
  const error = ref('')
  let session: MqttSession | null = null

  const getOptionsWithStatus = (): MqttSessionOptions => ({
    ...getOptions(),
    onStatus: (next, message) => {
      status.value = next
      if (message) error.value = message
      else if (next === 'connected') error.value = ''
    }
  })

  const start = (): void => {
    session?.stop()
    session = createMqttSession(getOptionsWithStatus())
    session.start()
  }

  const stop = (): void => {
    session?.stop()
    session = null
  }

  return { status, error, start, stop }
}
