import type {
  ConnectorStatus,
  DataListener,
  DataProtocol,
  DataSourceConfig,
  DataSourceRuntimeStatus
} from '../types/schema'
import { parseRelaxedObject } from '../../utils/jsObjectCodec'
import { showGlobalLoading, hideGlobalLoading } from '../../composables/useGlobalLoading'

export type { ConnectorStatus, DataListener }

export abstract class BaseDataConnector {
  public readonly id: string
  public abstract readonly protocol: DataProtocol
  public config: DataSourceConfig
  public status: ConnectorStatus = 'idle'
  public lastPayload: unknown = undefined
  public lastError: string | null = null
  public requestCount = 0
  public successCount = 0
  public errorCount = 0
  public lastRequestAt?: string
  protected listeners = new Set<DataListener>()
  protected onStatusChange?: () => void
  protected getGlobalVars?: () => Record<string, unknown>
  private loadingActive = false

  protected beginLoading(message: string): void {
    this.releaseLoading()
    if (this.config.loading) {
      this.loadingActive = true
      showGlobalLoading(message)
    }
  }

  protected releaseLoading(): void {
    if (this.loadingActive) {
      this.loadingActive = false
      hideGlobalLoading()
    }
  }

  constructor(config: DataSourceConfig, onStatusChange?: () => void) {
    this.id = config.id
    this.config = JSON.parse(JSON.stringify(config))
    this.onStatusChange = onStatusChange
  }

  public setOnStatusChange(cb: () => void): void {
    this.onStatusChange = cb
  }

  public setVariableResolver(fn: () => Record<string, unknown>): void {
    this.getGlobalVars = fn
  }

  public referencesVariable(varName: string): boolean {
    if (!varName || !Array.isArray(this.config.params)) return false
    return this.config.params.some(
      (p) => p.source === 'variable' && p.variableName?.trim() === varName
    )
  }

  public abstract connect(): void
  public abstract disconnect(): void

  public getRuntimeStatus(): DataSourceRuntimeStatus {
    return {
      id: this.id,
      name: this.config.name,
      protocol: this.protocol,
      status: this.status,
      requestCount: this.requestCount,
      successCount: this.successCount,
      errorCount: this.errorCount,
      lastRequestAt: this.lastRequestAt,
      lastError: this.lastError
    }
  }

  protected updateStatus(next: ConnectorStatus, message?: string): void {
    this.status = next
    if (next === 'connecting') {
      this.requestCount += 1
      this.lastRequestAt = new Date().toISOString()
    } else if (next === 'error') {
      this.lastError = message || this.lastError || '请求失败'
      this.errorCount += 1
    } else if (next === 'connected') {
      this.lastError = null
    }
    this.onStatusChange?.()
  }

  public getListeners(): DataListener[] {
    return Array.from(this.listeners)
  }

  public unsubscribe(listener: DataListener): void {
    this.listeners.delete(listener)
    if (this.listeners.size === 0) {
      this.disconnect()
    }
  }

  public subscribe(listener: DataListener): () => void {
    this.listeners.add(listener)
    if (this.lastPayload !== undefined) {
      try {
        listener(this.lastPayload, this.id)
      } catch (err) {
        console.warn(`[ChartDesk] Data listener replay error on source ${this.id}:`, err)
      }
    }
    if ((this.status === 'idle' || this.status === 'closed') && this.config.enabled) {
      this.connect()
    }
    return () => {
      this.unsubscribe(listener)
    }
  }

  protected resetStatusToIdle(): void {
    if (this.status !== 'idle') {
      this.status = 'idle'
      this.onStatusChange?.()
    }
  }

  protected emitRawText(rawText: string): void {
    try {
      this.emitData(JSON.parse(rawText))
    } catch {
      this.emitData(rawText)
    }
  }

  public emitData(payload: unknown): void {
    this.lastPayload = payload
    this.lastError = null
    this.status = 'connected'
    this.successCount += 1
    this.lastRequestAt = this.lastRequestAt || new Date().toISOString()
    this.onStatusChange?.()
    for (const listener of Array.from(this.listeners)) {
      try {
        listener(payload, this.id)
      } catch (err) {
        console.warn(`[ChartDesk] Data listener error on source ${this.id}:`, err)
      }
    }
  }

  public triggerMockData(): boolean {
    if (!this.config.mockDataJson?.trim()) return false
    if (this.status !== 'connecting') {
      this.requestCount += 1
      this.lastRequestAt = new Date().toISOString()
    }
    try {
      const parsed = parseRelaxedObject(this.config.mockDataJson)
      this.emitData(parsed)
      return true
    } catch (err) {
      this.updateStatus('error', err instanceof Error ? err.message : String(err))
      return false
    }
  }
}
