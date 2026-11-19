import { fetchEventSource } from '@microsoft/fetch-event-source'
import { BaseDataConnector } from './BaseDataConnector'
import type { DataSourceConfig } from '../types/schema'

export class SseConnector extends BaseDataConnector {
  public readonly protocol = 'sse' as const
  private abortController: AbortController | null = null
  private mockInterval: ReturnType<typeof setInterval> | null = null

  constructor(config: DataSourceConfig) {
    super(config)
  }

  public connect(): void {
    this.disconnect()
    if (!this.config.enabled) return

    const sseCfg = this.config.sse
    if (!sseCfg?.url || sseCfg.url.startsWith('mock://')) {
      this.triggerMockData()
      const retry = Number(sseCfg?.retryInterval ?? 0)
      if (retry >= 1000 && this.config.mockDataJson) {
        this.mockInterval = setInterval(() => {
          this.triggerMockData()
        }, retry)
      }
      return
    }

    this.status = 'connecting'
    this.abortController = new AbortController()

    void fetchEventSource(sseCfg.url, {
      method: sseCfg.method || 'GET',
      headers: sseCfg.headers || {},
      body: sseCfg.method === 'POST' ? sseCfg.body : undefined,
      signal: this.abortController.signal,
      openWhenHidden: true,
      onopen: async (response) => {
        if (response.ok) {
          this.status = 'connected'
          this.lastError = null
        } else {
          throw new Error(`SSE HTTP ${response.status}`)
        }
      },
      onmessage: (event) => {
        if (sseCfg.eventName && event.event && event.event !== sseCfg.eventName) {
          return
        }
        if (!event.data) return
        try {
          const parsed = JSON.parse(event.data)
          this.emitData(parsed)
        } catch {
          this.emitData(event.data)
        }
      },
      onerror: (err) => {
        this.lastError = err instanceof Error ? err.message : String(err)
        this.status = 'error'
        if (this.config.mockDataJson) {
          this.triggerMockData()
        }
        throw err
      }
    }).catch(() => {
      // Handled in onerror
    })
  }

  public disconnect(): void {
    if (this.mockInterval) {
      clearInterval(this.mockInterval)
      this.mockInterval = null
    }
    if (this.abortController) {
      this.abortController.abort()
      this.abortController = null
    }
    this.status = 'idle'
  }
}
