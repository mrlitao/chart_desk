import { BaseElement } from './BaseElement'
import { resolveControlOptionsFromCallback } from './controlOptions'
import type { RadioGroupElementConfig, RadioGroupElementSchema } from '../types/schema'

export function serializeRadioGroupVariableCode(config: RadioGroupElementConfig): string {
  return JSON.stringify(config.value ?? '')
}

export class RadioGroupElement extends BaseElement<RadioGroupElementSchema> {
  public readonly type = 'radio-group' as const
  public radioGroupConfig: RadioGroupElementConfig

  constructor(schema: RadioGroupElementSchema) {
    super(schema)
    const cfg = schema.radioGroupConfig
    const options = Array.isArray(cfg?.options) && cfg.options.length > 0
      ? cfg.options.map((o) => ({ ...o, label: String(o.label), value: o.value }))
      : [
          { label: '日维度', value: 'day' },
          { label: '周维度', value: 'week' },
          { label: '月维度', value: 'month' }
        ]
    this.radioGroupConfig = {
      options,
      direction: cfg?.direction === 'vertical' ? 'vertical' : 'horizontal',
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
  ): RadioGroupElementConfig {
    const options = resolveControlOptionsFromCallback(
      this.radioGroupConfig.options,
      this.dataBinding.mode,
      this.dataBinding.callbackCode,
      runtimePayload,
      globalVars
    )
    if (options === this.radioGroupConfig.options) {
      return this.radioGroupConfig
    }
    return {
      ...this.radioGroupConfig,
      options
    }
  }

  public toJSON(): RadioGroupElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'radio-group',
      radioGroupConfig: JSON.parse(JSON.stringify(this.radioGroupConfig))
    }
  }
}
