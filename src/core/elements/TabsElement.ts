import { BaseElement } from './BaseElement'
import { resolveControlOptionsFromCallback } from './controlOptions'
import type { TabsElementConfig, TabsElementSchema } from '../types/schema'

export function serializeTabsVariableCode(config: TabsElementConfig): string {
  return JSON.stringify(config.value ?? '')
}

export class TabsElement extends BaseElement<TabsElementSchema> {
  public readonly type = 'tabs' as const
  public tabsConfig: TabsElementConfig

  constructor(schema: TabsElementSchema) {
    super(schema)
    const cfg = schema.tabsConfig
    const options = Array.isArray(cfg?.options) && cfg.options.length > 0
      ? cfg.options.map((o) => ({ ...o, label: String(o.label), value: o.value }))
      : [
          { label: '全部指标', value: 'all' },
          { label: '核心营收', value: 'revenue' },
          { label: '算力集群', value: 'cluster' }
        ]
    this.tabsConfig = {
      options,
      value: cfg?.value !== undefined ? cfg.value : options[0].value,
      boundVariableId: cfg?.boundVariableId,
      boundVariableName: cfg?.boundVariableName,
      inheritGlobalTheme: cfg?.inheritGlobalTheme ?? true,
      textColor: cfg?.textColor || '#e2e8f0',
      fontSize: cfg?.fontSize ?? 13
    }
  }

  public resolveRuntimeConfig(
    runtimePayload?: unknown,
    globalVars?: Record<string, unknown>
  ): TabsElementConfig {
    const options = resolveControlOptionsFromCallback(
      this.tabsConfig.options,
      this.dataBinding.mode,
      this.dataBinding.callbackCode,
      runtimePayload,
      globalVars
    )
    if (options === this.tabsConfig.options) {
      return this.tabsConfig
    }
    return {
      ...this.tabsConfig,
      options
    }
  }

  public toJSON(): TabsElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'tabs',
      tabsConfig: JSON.parse(JSON.stringify(this.tabsConfig))
    }
  }
}
