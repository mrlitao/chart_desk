import type { DataSourceConfig, ElementDataBinding } from '../types/schema'
import { BaseDataConnector, type DataListener } from './BaseDataConnector'
import { HttpConnector } from './HttpConnector'
import { SseConnector } from './SseConnector'
import { MqttConnector } from './MqttConnector'

export class DataSourceManager {
  private globalConnectors = new Map<string, BaseDataConnector>()
  private customConnectors = new Map<string, BaseDataConnector>()

  public static createConnector(config: DataSourceConfig): BaseDataConnector {
    switch (config.protocol) {
      case 'http':
        return new HttpConnector(config)
      case 'sse':
        return new SseConnector(config)
      case 'mqtt':
        return new MqttConnector(config)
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
      if (!existing || existing.protocol !== cfg.protocol) {
        existing?.disconnect()
        const created = DataSourceManager.createConnector(cfg)
        this.globalConnectors.set(cfg.id, created)
      } else {
        existing.config = JSON.parse(JSON.stringify(cfg))
      }
    }
  }

  public getGlobalConnector(id: string): BaseDataConnector | undefined {
    return this.globalConnectors.get(id)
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
      const connector = this.globalConnectors.get(binding.globalSourceId)
      if (!connector) return () => {}
      return connector.subscribe(listener)
    }

    if (binding.mode === 'custom' && binding.customSource) {
      const connector = DataSourceManager.createConnector(binding.customSource)
      this.customConnectors.set(elementId, connector)
      const unsub = connector.subscribe(listener)
      return () => {
        unsub()
        connector.disconnect()
        this.customConnectors.delete(elementId)
      }
    }

    return () => {}
  }

  public triggerSourceTest(sourceId: string): boolean {
    const connector = this.globalConnectors.get(sourceId)
    if (!connector) return false
    if (connector.triggerMockData()) {
      return true
    }
    connector.connect()
    return true
  }

  public unbindCustomElement(elementId: string): void {
    const existing = this.customConnectors.get(elementId)
    if (existing) {
      existing.disconnect()
      this.customConnectors.delete(elementId)
    }
  }

  public disposeAll(): void {
    for (const connector of this.globalConnectors.values()) {
      connector.disconnect()
    }
    for (const connector of this.customConnectors.values()) {
      connector.disconnect()
    }
    this.globalConnectors.clear()
    this.customConnectors.clear()
  }
}
