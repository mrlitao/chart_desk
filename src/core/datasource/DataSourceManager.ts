import { ref } from 'vue'
import type {
  DataSourceConfig,
  DataSourceRuntimeStatus,
  ElementDataBinding,
  GlobalDataRequestStats
} from '../types/schema'
import { BaseDataConnector, type DataListener } from './BaseDataConnector'
import { HttpConnector } from './HttpConnector'
import { SseConnector } from './SseConnector'
import { MqttConnector } from './MqttConnector'
import { WsConnector } from './WsConnector'

export class DataSourceManager {
  private globalConnectors = new Map<string, BaseDataConnector>()
  private customConnectors = new Map<string, BaseDataConnector>()
  private variableResolver?: () => Record<string, unknown>
  /** Reactive counter bumped whenever any connector's status or payload updates */
  public readonly statusVersion = ref(0)

  private bumpStatus = () => {
    this.statusVersion.value += 1
  }

  private *allConnectors(): Iterable<BaseDataConnector> {
    yield* this.globalConnectors.values()
    yield* this.customConnectors.values()
  }

  public setVariableResolver(fn: () => Record<string, unknown>): void {
    this.variableResolver = fn
    for (const connector of this.allConnectors()) {
      connector.setVariableResolver(fn)
    }
  }

  /**
   * Re-triggers any enabled global or custom data source whose request params
   * reference the updated global variable (e.g., DatePicker change).
   */
  public notifyVariableChanged(varName: string): void {
    if (!varName) return
    for (const connector of this.allConnectors()) {
      if (connector.config.enabled && connector.referencesVariable(varName)) {
        this.triggerConnectorTest(connector)
      }
    }
  }

  public static createConnector(
    config: DataSourceConfig,
    onStatusChange?: () => void
  ): BaseDataConnector {
    switch (config.protocol) {
      case 'http':
        return new HttpConnector(config, onStatusChange)
      case 'sse':
        return new SseConnector(config, onStatusChange)
      case 'mqtt':
        return new MqttConnector(config, onStatusChange)
      case 'ws':
        return new WsConnector(config, onStatusChange)
      default: {
        const neverProtocol: never = config.protocol
        throw new Error(`Unsupported data source protocol: ${String(neverProtocol)}`)
      }
    }
  }

  public syncGlobalSources(configs: DataSourceConfig[]): void {
    const incomingIds = new Set(configs.map((c) => c.id))

    // Remove deleted sources
    for (const [id, connector] of this.globalConnectors.entries()) {
      if (!incomingIds.has(id)) {
        connector.disconnect()
        this.globalConnectors.delete(id)
      }
    }

    // Add or update existing sources
    for (const cfg of configs) {
      const existing = this.globalConnectors.get(cfg.id)
      const prevSerialized = existing ? JSON.stringify(existing.config) : ''
      const nextSerialized = JSON.stringify(cfg)
      if (!existing || existing.protocol !== cfg.protocol) {
        const prevListeners = existing ? existing.getListeners() : []
        existing?.disconnect()
        const created = DataSourceManager.createConnector(cfg, this.bumpStatus)
        if (this.variableResolver) created.setVariableResolver(this.variableResolver)
        this.globalConnectors.set(cfg.id, created)
        for (const listener of prevListeners) {
          created.subscribe(listener)
        }
      } else if (prevSerialized !== nextSerialized) {
        const transportChanged =
          JSON.stringify({ ...existing.config, name: '' }) !==
          JSON.stringify({ ...cfg, name: '' })
        existing.setOnStatusChange(this.bumpStatus)
        existing.config = JSON.parse(nextSerialized)
        if (transportChanged) {
          if (!cfg.enabled) {
            existing.disconnect()
          } else {
            existing.connect()
          }
        }
      }
    }
    this.bumpStatus()
  }

  public getGlobalConnector(id: string): BaseDataConnector | undefined {
    return this.globalConnectors.get(id)
  }

  public getSourceStatus(id: string): DataSourceRuntimeStatus | undefined {
    void this.statusVersion.value
    return this.globalConnectors.get(id)?.getRuntimeStatus()
  }

  public connectEnabledGlobalSources(): void {
    for (const connector of this.globalConnectors.values()) {
      if (
        connector.config.enabled &&
        (connector.status === 'idle' || connector.status === 'closed')
      ) {
        connector.connect()
      }
    }
  }

  public getStats(configs: DataSourceConfig[] = []): GlobalDataRequestStats {
    void this.statusVersion.value
    const sources: DataSourceRuntimeStatus[] = configs.map((cfg) => {
      const conn = this.globalConnectors.get(cfg.id)
      if (conn) return conn.getRuntimeStatus()
      return {
        id: cfg.id,
        name: cfg.name,
        protocol: cfg.protocol,
        status: 'idle',
        requestCount: 0,
        successCount: 0,
        errorCount: 0
      }
    })
    const runningCount = sources.filter(
      (s) => s.status === 'connecting' || s.status === 'connected'
    ).length
    const errorCount = sources.filter((s) => s.status === 'error').length
    const idleCount = sources.filter(
      (s) => s.status === 'idle' || s.status === 'closed'
    ).length
    return {
      totalSources: sources.length,
      runningCount,
      errorCount,
      idleCount,
      sources
    }
  }

  public bindElement(
    elementId: string,
    binding: ElementDataBinding,
    listener: DataListener
  ): () => void {
    this.unbindCustomElement(elementId)

    if (binding.mode === 'none') {
      return () => {}
    }

    if (binding.mode === 'global' && binding.globalSourceId) {
      const sourceId = binding.globalSourceId
      const connector = this.globalConnectors.get(sourceId)
      if (!connector) return () => {}
      connector.subscribe(listener)
      return () => {
        this.globalConnectors.get(sourceId)?.unsubscribe(listener)
      }
    }

    if (binding.mode === 'custom' && binding.customSource) {
      const connector = DataSourceManager.createConnector(binding.customSource, this.bumpStatus)
      if (this.variableResolver) connector.setVariableResolver(this.variableResolver)
      this.customConnectors.set(elementId, connector)
      const unsub = connector.subscribe(listener)
      return () => {
        unsub()
        connector.disconnect()
        if (this.customConnectors.get(elementId) === connector) {
          this.customConnectors.delete(elementId)
        }
      }
    }

    return () => {}
  }

  private triggerConnectorTest(connector: BaseDataConnector | undefined): boolean {
    if (!connector) return false
    const cfg = connector.config
    const url =
      cfg.protocol === 'http'
        ? cfg.http?.url
        : cfg.protocol === 'sse'
          ? cfg.sse?.url
          : cfg.protocol === 'ws'
            ? cfg.ws?.url
            : cfg.mqtt?.brokerUrl

    if (!url || url.startsWith('mock://')) {
      return connector.triggerMockData()
    }
    connector.connect()
    return true
  }

  public triggerSourceTest(sourceId: string): boolean {
    return this.triggerConnectorTest(this.globalConnectors.get(sourceId))
  }

  public triggerCustomElementTest(elementId: string): boolean {
    return this.triggerConnectorTest(this.customConnectors.get(elementId))
  }

  public unbindCustomElement(elementId: string): void {
    const existing = this.customConnectors.get(elementId)
    if (existing) {
      existing.disconnect()
      this.customConnectors.delete(elementId)
    }
  }

  public disposeAll(): void {
    for (const connector of this.allConnectors()) {
      connector.disconnect()
    }
    this.globalConnectors.clear()
    this.customConnectors.clear()
    this.bumpStatus()
  }
}
