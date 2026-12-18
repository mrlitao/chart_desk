import { BaseDataConnector } from './BaseDataConnector'
import { createMqttSession, type MqttSession } from '../../hooks/useMQTT.hook'
import type { DataSourceConfig } from '../types/schema'
import { resolveProtocolParams, interpolateMqttTopic } from './paramResolver'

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

    this.beginLoading('正在连接 MQTT Broker...')

    const vars = this.getGlobalVars?.() ?? {}
    const resolved = resolveProtocolParams(this.config.params, vars, 'mqtt')
    const finalTopic = interpolateMqttTopic(mqttCfg.topic, resolved.topic)

    this.session = createMqttSession({
      brokerUrl: mqttCfg.brokerUrl,
      topic: finalTopic,
      clientId: mqttCfg.clientId,
      username: mqttCfg.username,
      password: mqttCfg.password,
      qos: mqttCfg.qos ?? 0,
      onMessage: (rawText) => {
        this.emitRawText(rawText)
      },
      onStatus: (next, message) => {
        if (next === 'connected' || next === 'error' || next === 'closed') {
          this.releaseLoading()
        }
        this.updateStatus(next, message)
        if (next === 'error' && this.config.mockDataJson) {
          this.triggerMockData()
        }
      }
    })
    this.session.start()
  }

  public disconnect(): void {
    this.releaseLoading()
    if (this.session) {
      this.session.stop()
      this.session = null
    }
    this.resetStatusToIdle()
  }
}
