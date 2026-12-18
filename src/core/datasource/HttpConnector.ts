import { BaseDataConnector } from './BaseDataConnector'
import { createHttpSession, type HttpSession } from '../../hooks/useHTTP.hook'
import { clampZeroOrMinInteger, MAX_TIMER_INTERVAL_MS } from '../../utils/numericInput'
import type { DataSourceConfig } from '../types/schema'
import {
  resolveProtocolParams,
  appendQueryParams,
  buildProtocolBody
} from './paramResolver'

export class HttpConnector extends BaseDataConnector {
  public readonly protocol = 'http' as const
  private session: HttpSession | null = null

  constructor(config: DataSourceConfig, onStatusChange?: () => void) {
    super(config, onStatusChange)
  }

  public connect(): void {
    this.disconnect()
    if (!this.config.enabled) return

    const httpCfg = this.config.http
    if (!httpCfg?.url || httpCfg.url.startsWith('mock://')) {
      this.updateStatus('connecting')
      this.triggerMockData()
      return
    }

    const method = httpCfg.method || 'GET'
    const vars = this.getGlobalVars?.() ?? {}
    const resolved = resolveProtocolParams(this.config.params, vars, 'http', method)
    const finalUrl = appendQueryParams(httpCfg.url, resolved.query)
    const builtBody = buildProtocolBody(
      this.config.bodyType,
      this.config.rawBodyJson ?? httpCfg.body,
      resolved.body
    )

    const normalizedInterval = clampZeroOrMinInteger(
      httpCfg.interval,
      500,
      undefined,
      MAX_TIMER_INTERVAL_MS
    )

    this.session = createHttpSession({
      url: finalUrl,
      method,
      headers: httpCfg.headers || {},
      body: builtBody.body,
      contentType: builtBody.contentType,
      interval: normalizedInterval,
      loading: Boolean(this.config.loading),
      onData: (data) => {
        this.emitData(data)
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

  public async fetchOnce(): Promise<void> {
    // Re-resolve latest global variables / bound control params before executing
    this.connect()
  }

  public disconnect(): void {
    if (this.session) {
      this.session.stop()
      this.session = null
    }
    this.resetStatusToIdle()
  }
}
