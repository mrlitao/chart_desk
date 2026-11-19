import mqtt, { type MqttClient } from 'mqtt'
import { BaseDataConnector } from './BaseDataConnector'
import type { DataSourceConfig } from '../types/schema'

export class MqttConnector extends BaseDataConnector {
  public readonly protocol = 'mqtt' as const
  private client: MqttClient | null = null

  constructor(config: DataSourceConfig) {
    super(config)
  }

  public connect(): void {
    this.disconnect()
    if (!this.config.enabled) return

    const mqttCfg = this.config.mqtt
    if (!mqttCfg?.brokerUrl || mqttCfg.brokerUrl.startsWith('mock://')) {
      this.triggerMockData()
      return
    }

    this.status = 'connecting'
    try {
      const client = mqtt.connect(mqttCfg.brokerUrl, {
        clientId:
          mqttCfg.clientId || `chartdesk_${Math.random().toString(16).slice(2, 10)}`,
        username: mqttCfg.username || undefined,
        password: mqttCfg.password || undefined,
        reconnectPeriod: 5000,
        connectTimeout: 8000
      })

      client.on('connect', () => {
        this.status = 'connected'
        this.lastError = null
        if (mqttCfg.topic) {
          client.subscribe(mqttCfg.topic, { qos: mqttCfg.qos ?? 0 })
        }
      })

      client.on('message', (_topic, payloadBuffer) => {
        const rawText = payloadBuffer.toString('utf-8')
        try {
          const parsed = JSON.parse(rawText)
          this.emitData(parsed)
        } catch {
          this.emitData(rawText)
        }
      })

      client.on('error', (err) => {
        this.lastError = err.message
        this.status = 'error'
        if (this.config.mockDataJson) {
          this.triggerMockData()
        }
      })

      this.client = client
    } catch (err) {
      this.lastError = err instanceof Error ? err.message : String(err)
      this.status = 'error'
      if (this.config.mockDataJson) {
        this.triggerMockData()
      }
    }
  }

  public disconnect(): void {
    if (this.client) {
      try {
        this.client.end(true)
      } catch {
        // Ignore close errors
      }
      this.client = null
    }
    this.status = 'idle'
  }
}
