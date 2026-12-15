import { BaseDataConnector } from './BaseDataConnector'
import { createSseSession, type SseSession } from '@/hooks/useSSE.hook'
import { showGlobalLoading, hideGlobalLoading } from '@/composables/useGlobalLoading'
import type { DataSourceConfig } from '../types/schema'
import {
  resolveProtocolParams,
  appendQueryParams,
  buildProtocolBody
} from './paramResolver'

export class SseConnector extends BaseDataConnector {
  public readonly protocol = 'sse' as const
  private session: SseSession | null = null
  private mockInterval: ReturnType<typeof setInterval> | null = null

  constructor(config: DataSourceConfig, onStatusChange?: () => void) {
    super(config, onStatusChange)
  }

  public loadingRelease: (() => void) | null = null

  public connect(): void {
    this.disconnect()
    if (!this.config.enabled) return

    const sseCfg = this.config.sse
    if (!sseCfg?.url || sseCfg.url.startsWith('mock://')) {
      this.updateStatus('connecting')
      this.triggerMockData()
      const retry = Number(sseCfg?.retryInterval ?? 0)
      if (retry >= 1000 && this.config.mockDataJson) {
        this.mockInterval = setInterval(() => {
          this.updateStatus('connecting')
          this.triggerMockData()
        }, retry)
      }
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
      showGlobalLoading('正在连接 SSE 数据流...')
    }

    const method = sseCfg.method || 'GET'
    const vars = this.getGlobalVars?.() ?? {}
    const resolved = resolveProtocolParams(this.config.params, vars, 'sse', method)
    const finalUrl = appendQueryParams(sseCfg.url, resolved.query)
    const builtBody =
      method === 'POST'
        ? buildProtocolBody(
            this.config.bodyType,
            this.config.rawBodyJson ?? sseCfg.body,
            resolved.body
          )
        : { body: undefined, contentType: undefined }

    const rawRetry = Number(sseCfg.retryInterval ?? 5000)
    const retryDelay = Number.isFinite(rawRetry) ? Math.max(500, Math.floor(rawRetry)) : 5000

    this.session = createSseSession({
      url: finalUrl,
      method,
      headers: sseCfg.headers || {},
      body: builtBody.body,
      contentType: builtBody.contentType,
      retryDelay,
      openWhenHidden: true,
      onMessage: (rawData, eventName) => {
        if (sseCfg.eventName && eventName && eventName !== sseCfg.eventName) {
          return
        }
        try {
          this.emitData(JSON.parse(rawData))
        } catch {
          this.emitData(rawData)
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
    if (this.mockInterval) {
      clearInterval(this.mockInterval)
      this.mockInterval = null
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
