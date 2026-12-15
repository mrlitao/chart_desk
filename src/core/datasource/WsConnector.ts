import { BaseDataConnector } from './BaseDataConnector'
import { createWsSession, type WsSession } from '@/hooks/useWS.hook'
import { showGlobalLoading, hideGlobalLoading } from '@/composables/useGlobalLoading'
import type { DataSourceConfig } from '../types/schema'
import {
  resolveProtocolParams,
  appendQueryParams,
  interpolateMqttTopic
} from './paramResolver'

export class WsConnector extends BaseDataConnector {
  public readonly protocol = 'ws' as const
  private session: WsSession | null = null
  private loadingRelease: (() => void) | null = null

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

    const useLoading = Boolean(this.config.loading)
    let loadingReleased = false
    const releaseLoading = () => {
      if (useLoading && !loadingReleased) {
        loadingReleased = true
        this.loadingRelease = null
        hideGlobalLoading()
      }
    }
    if (useLoading) {
      this.loadingRelease = releaseLoading
      showGlobalLoading('正在连接 WebSocket 服务...')
    }

    const vars = this.getGlobalVars?.() ?? {}
    const resolved = resolveProtocolParams(this.config.params, vars, 'ws')
    const finalUrl = appendQueryParams(wsCfg.url, resolved.query)
    const rawSend = wsCfg.sendMessage?.trim()
    const finalSend = rawSend ? interpolateMqttTopic(rawSend, resolved.query) : undefined

    const rawRetry = Number(wsCfg.retryInterval ?? 0)
    const retryDelay =
      !Number.isFinite(rawRetry) || rawRetry <= 0 ? 0 : Math.max(500, Math.floor(rawRetry))

    const rawHb = Number(wsCfg.heartbeatInterval ?? 0)
    const heartbeatInterval =
      !Number.isFinite(rawHb) || rawHb <= 0 ? 0 : Math.max(1000, Math.floor(rawHb))

    this.session = createWsSession({
      url: finalUrl,
      protocols: wsCfg.protocols,
      sendMessage: finalSend,
      heartbeatInterval,
      heartbeatMessage: wsCfg.heartbeatMessage || 'ping',
      retryDelay,
      onMessage: (rawText) => {
        try {
          this.emitData(JSON.parse(rawText))
        } catch {
          this.emitData(rawText)
        }
      },
      onStatus: (next, message) => {
        if (next === 'connected' || next === 'error' || next === 'closed') {
          releaseLoading()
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
    if (this.loadingRelease) {
      this.loadingRelease()
    }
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
