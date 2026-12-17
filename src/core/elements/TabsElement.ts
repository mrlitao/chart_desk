import { BaseElement } from './BaseElement'
import {
  initControlOptions,
  isValidControlOptionValue,
  withResolvedControlOptions
} from './controlOptions'
import { clampIntegerValue } from '../../utils/numericInput'
import type { TabsElementConfig, TabsElementSchema } from '../types/schema'

const DEFAULT_TABS_OPTIONS = [
  { label: '全部指标', value: 'all' },
  { label: '核心营收', value: 'revenue' },
  { label: '算力集群', value: 'cluster' }
]

export function serializeTabsVariableCode(config: TabsElementConfig): string {
  return JSON.stringify(config.value ?? '')
}

export class TabsElement extends BaseElement<TabsElementSchema> {
  public readonly type = 'tabs' as const
  public tabsConfig: TabsElementConfig

  constructor(schema: TabsElementSchema) {
    super(schema)
    const cfg = schema.tabsConfig
    const options = initControlOptions(cfg?.options, DEFAULT_TABS_OPTIONS)
    this.tabsConfig = {
      options,
      value: isValidControlOptionValue(cfg?.value) ? cfg.value : options[0].value,
      boundVariableId: cfg?.boundVariableId,
      boundVariableName: cfg?.boundVariableName,
      inheritGlobalTheme: cfg?.inheritGlobalTheme ?? true,
      textColor: cfg?.textColor || '#e2e8f0',
      fontSize: clampIntegerValue(cfg?.fontSize, 10, 48, 13)
    }
  }

  public resolveRuntimeConfig(
    runtimePayload?: unknown,
    globalVars?: Record<string, unknown>
  ): TabsElementConfig {
    return withResolvedControlOptions(
      this.tabsConfig,
      this.dataBinding.mode,
      this.dataBinding.callbackCode,
      runtimePayload,
      globalVars
    )
  }

  public toJSON(): TabsElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'tabs',
      tabsConfig: JSON.parse(JSON.stringify(this.tabsConfig))
    }
  }
}
