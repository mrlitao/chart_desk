import { BaseDataConnector } from './BaseDataConnector'
import { createMqttSession, type MqttSession } from '@/hooks/useMQTT.hook'
import type { DataSourceConfig } from '../types/schema'

export class MqttConnector extends BaseDataConnector {
  public readonly protocol = 'mqtt' as const
  private session: MqttSession | null = null

  constructor(config: DataSourceConfig, onStatusChange?: () => void) {
    super(config, onStatusChange)
  }

  public connect(): void {
    this.disconnect()
    if (!this.config.enabled) return

    const mqttCfg = this.config.mqtt
    if (!mqttCfg?.brokerUrl || mqttCfg.brokerUrl.startsWith('mock://')) {
      this.updateStatus('connecting')
      this.triggerMockData()
      return
    }

    this.session = createMqttSession({
      brokerUrl: mqttCfg.brokerUrl,
      topic: mqttCfg.topic,
      clientId: mqttCfg.clientId,
      username: mqttCfg.username,
      password: mqttCfg.password,
      qos: mqttCfg.qos ?? 0,
      onMessage: (rawText) => {
        try {
          this.emitData(JSON.parse(rawText))
        } catch {
          this.emitData(rawText)
        }
      },
      onStatus: (next, message) => {
        this.updateStatus(next, message)
        if (next === 'error' && this.config.mockDataJson) {
          this.triggerMockData()
        }
      }
    })
    this.session.start()
  }

  public disconnect(): void {
    if (this.session) {
      this.session.stop()
      this.session = null
    }
    if (this.status !== 'idle') {
      this.status = 'idle'
      this.onStatusChange?.()
    }
  }
}
