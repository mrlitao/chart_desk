import { BaseDataConnector } from './BaseDataConnector'
import { createSseSession, type SseSession } from '../../hooks/useSSE.hook'
import { clampIntegerValue, MAX_TIMER_INTERVAL_MS } from '../../utils/numericInput'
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

  public connect(): void {
    this.disconnect()
    if (!this.config.enabled) return

    const sseCfg = this.config.sse
    if (!sseCfg?.url || sseCfg.url.startsWith('mock://')) {
      this.updateStatus('connecting')
      this.triggerMockData()
      const retry = Number(sseCfg?.retryInterval ?? 0)
      if (Number.isFinite(retry) && retry >= 1000 && this.config.mockDataJson) {
        this.mockInterval = setInterval(() => {
          this.updateStatus('connecting')
          this.triggerMockData()
        }, Math.min(MAX_TIMER_INTERVAL_MS, Math.floor(retry)))
      }
      return
    }

    this.beginLoading('正在连接 SSE 数据流...')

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

    const retryDelay = clampIntegerValue(
      sseCfg.retryInterval,
      500,
      MAX_TIMER_INTERVAL_MS,
      5000
    )

    this.session = createSseSession({
      url: finalUrl,
      method,
      headers: sseCfg.headers || {},
      body: builtBody.body,
      contentType: builtBody.contentType,
      retryDelay,
      openWhenHidden: true,
      onMessage: (rawData, eventName) => {
        const expectedEvent = sseCfg.eventName?.trim()
        if (expectedEvent && (eventName || 'message') !== expectedEvent) {
          return
        }
        this.emitRawText(rawData)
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
    if (this.mockInterval) {
      clearInterval(this.mockInterval)
      this.mockInterval = null
    }
    if (this.session) {
      this.session.stop()
      this.session = null
    }
    this.resetStatusToIdle()
  }
}
