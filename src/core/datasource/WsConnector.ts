import { BaseDataConnector } from './BaseDataConnector'
import { createWsSession, type WsSession } from '../../hooks/useWS.hook'
import { clampZeroOrMinInteger, MAX_TIMER_INTERVAL_MS } from '../../utils/numericInput'
import type { DataSourceConfig } from '../types/schema'
import {
  resolveProtocolParams,
  appendQueryParams,
  interpolateMqttTopic
} from './paramResolver'

export class WsConnector extends BaseDataConnector {
  public readonly protocol = 'ws' as const
  private session: WsSession | null = null

  constructor(config: DataSourceConfig, onStatusChange?: () => void) {
    super(config, onStatusChange)
  }

  public connect(): void {
    this.disconnect()
    if (!this.config.enabled) return

    const wsCfg = this.config.ws
    if (!wsCfg?.url || wsCfg.url.startsWith('mock://')) {
      this.updateStatus('connecting')
      this.triggerMockData()
      return
    }

    this.beginLoading('正在连接 WebSocket 服务...')

    const vars = this.getGlobalVars?.() ?? {}
    const resolved = resolveProtocolParams(this.config.params, vars, 'ws')
    const finalUrl = appendQueryParams(wsCfg.url, resolved.query)
    const rawSend = wsCfg.sendMessage?.trim()
    const finalSend = rawSend ? interpolateMqttTopic(rawSend, resolved.query) : undefined

    const retryDelay = clampZeroOrMinInteger(
      wsCfg.retryInterval,
      500,
      undefined,
      MAX_TIMER_INTERVAL_MS
    )
    const heartbeatInterval = clampZeroOrMinInteger(
      wsCfg.heartbeatInterval,
      1000,
      undefined,
      MAX_TIMER_INTERVAL_MS
    )

    this.session = createWsSession({
      url: finalUrl,
      protocols: wsCfg.protocols,
      sendMessage: finalSend,
      heartbeatInterval,
      heartbeatMessage: wsCfg.heartbeatMessage || 'ping',
      retryDelay,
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
