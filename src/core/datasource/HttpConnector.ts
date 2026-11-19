import { BaseDataConnector } from './BaseDataConnector'
import type { DataSourceConfig } from '../types/schema'

export class HttpConnector extends BaseDataConnector {
  public readonly protocol = 'http' as const
  private timer: ReturnType<typeof setInterval> | null = null
  private abortController: AbortController | null = null

  constructor(config: DataSourceConfig) {
    super(config)
  }

  public connect(): void {
    this.disconnect()
    if (!this.config.enabled) return

    const httpCfg = this.config.http
    if (!httpCfg?.url) {
      this.triggerMockData()
      return
    }

    this.status = 'connecting'
    void this.fetchOnce()

    const interval = Number(httpCfg.interval ?? 0)
    if (interval >= 1000) {
      this.timer = setInterval(() => {
        void this.fetchOnce()
      }, interval)
    }
  }

  public async fetchOnce(): Promise<void> {
    const httpCfg = this.config.http
    if (!httpCfg?.url) return

    if (httpCfg.url.startsWith('mock://')) {
      this.triggerMockData()
      return
    }

    try {
      this.abortController?.abort()
      this.abortController = new AbortController()

      const init: RequestInit = {
        method: httpCfg.method || 'GET',
        headers: httpCfg.headers || {},
        signal: this.abortController.signal
      }

      if (httpCfg.method !== 'GET' && httpCfg.body) {
        init.body = httpCfg.body
      }

      const response = await fetch(httpCfg.url, init)
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`)
      }
      const data = await response.json()
      this.emitData(data)
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return
      this.lastError = err instanceof Error ? err.message : String(err)
      this.status = 'error'
      // Fallback to mockDataJson if configured so charts still preview gracefully
      if (this.config.mockDataJson) {
        this.triggerMockData()
      }
    }
  }

  public disconnect(): void {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
    if (this.abortController) {
      this.abortController.abort()
      this.abortController = null
    }
    this.status = 'idle'
  }
}
