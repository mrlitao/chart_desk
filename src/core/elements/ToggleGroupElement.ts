import { BaseElement } from './BaseElement'
import {
  initControlOptions,
  isValidControlOptionValue,
  withResolvedControlOptions
} from './controlOptions'
import { clampIntegerValue } from '../../utils/numericInput'
import type { ToggleGroupElementConfig, ToggleGroupElementSchema } from '../types/schema'

const DEFAULT_TOGGLE_GROUP_OPTIONS = [
  { label: '华东', value: 'east' },
  { label: '华南', value: 'south' },
  { label: '华北', value: 'north' }
]

export function serializeToggleGroupVariableCode(config: ToggleGroupElementConfig): string {
  return JSON.stringify(Array.isArray(config.value) ? config.value : [])
}

export class ToggleGroupElement extends BaseElement<ToggleGroupElementSchema> {
  public readonly type = 'toggle-group' as const
  public toggleGroupConfig: ToggleGroupElementConfig

  constructor(schema: ToggleGroupElementSchema) {
    super(schema)
    const cfg = schema.toggleGroupConfig
    const options = initControlOptions(cfg?.options, DEFAULT_TOGGLE_GROUP_OPTIONS)
    this.toggleGroupConfig = {
      options,
      value: Array.isArray(cfg?.value)
        ? Array.from(new Set(cfg.value.filter(isValidControlOptionValue)))
        : [options[0].value],
      variant: cfg?.variant === 'outline' ? 'outline' : 'default',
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
  ): ToggleGroupElementConfig {
    return withResolvedControlOptions(
      this.toggleGroupConfig,
      this.dataBinding.mode,
      this.dataBinding.callbackCode,
      runtimePayload,
      globalVars
    )
  }

  public toJSON(): ToggleGroupElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'toggle-group',
      toggleGroupConfig: JSON.parse(JSON.stringify(this.toggleGroupConfig))
    }
  }
}
