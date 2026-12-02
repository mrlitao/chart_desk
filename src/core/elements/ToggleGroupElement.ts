import { BaseElement } from './BaseElement'
import { resolveControlOptionsFromCallback } from './controlOptions'
import type { ToggleGroupElementConfig, ToggleGroupElementSchema } from '../types/schema'

export function serializeToggleGroupVariableCode(config: ToggleGroupElementConfig): string {
  return JSON.stringify(Array.isArray(config.value) ? config.value : [])
}

export class ToggleGroupElement extends BaseElement<ToggleGroupElementSchema> {
  public readonly type = 'toggle-group' as const
  public toggleGroupConfig: ToggleGroupElementConfig

  constructor(schema: ToggleGroupElementSchema) {
    super(schema)
    const cfg = schema.toggleGroupConfig
    const options = Array.isArray(cfg?.options) && cfg.options.length > 0
      ? cfg.options.map((o) => ({ ...o, label: String(o.label), value: o.value }))
      : [
          { label: '华东', value: 'east' },
          { label: '华南', value: 'south' },
          { label: '华北', value: 'north' }
        ]
    this.toggleGroupConfig = {
      options,
      value: Array.isArray(cfg?.value) ? [...cfg.value] : [options[0].value],
      variant: cfg?.variant === 'outline' ? 'outline' : 'default',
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
  ): ToggleGroupElementConfig {
    const options = resolveControlOptionsFromCallback(
      this.toggleGroupConfig.options,
      this.dataBinding.mode,
      this.dataBinding.callbackCode,
      runtimePayload,
      globalVars
    )
    if (options === this.toggleGroupConfig.options) {
      return this.toggleGroupConfig
    }
    return {
      ...this.toggleGroupConfig,
      options
    }
  }

  public toJSON(): ToggleGroupElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'toggle-group',
      toggleGroupConfig: JSON.parse(JSON.stringify(this.toggleGroupConfig))
    }
  }
}
