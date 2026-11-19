import type { DataProtocol, DataSourceConfig } from '../types/schema'

export type DataListener = (payload: unknown, sourceId: string) => void

export type ConnectorStatus = 'idle' | 'connecting' | 'connected' | 'error'

export abstract class BaseDataConnector {
  public readonly id: string
  public abstract readonly protocol: DataProtocol
  public config: DataSourceConfig
  public status: ConnectorStatus = 'idle'
  public lastPayload: unknown = undefined
  public lastError: string | null = null
  protected listeners = new Set<DataListener>()

  constructor(config: DataSourceConfig) {
    this.id = config.id
    this.config = JSON.parse(JSON.stringify(config))
  }

  public abstract connect(): void
  public abstract disconnect(): void

  public subscribe(listener: DataListener): () => void {
    this.listeners.add(listener)
    if (this.lastPayload !== undefined) {
      listener(this.lastPayload, this.id)
    }
    if (this.status === 'idle' && this.config.enabled) {
      this.connect()
    }
    return () => {
      this.listeners.delete(listener)
      if (this.listeners.size === 0) {
        this.disconnect()
      }
    }
  }

  public emitData(payload: unknown): void {
    this.lastPayload = payload
    this.lastError = null
    this.status = 'connected'
    for (const listener of this.listeners) {
      try {
        listener(payload, this.id)
      } catch (err) {
        console.warn(`[ChartDesk] Data listener error on source ${this.id}:`, err)
      }
    }
  }

  public triggerMockData(): boolean {
    if (!this.config.mockDataJson?.trim()) return false
    try {
      const parsed = JSON.parse(this.config.mockDataJson)
      this.emitData(parsed)
      return true
    } catch (err) {
      this.lastError = err instanceof Error ? err.message : String(err)
      return false
    }
  }
}
