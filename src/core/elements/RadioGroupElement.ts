import { BaseElement } from './BaseElement'
import {
  initControlOptions,
  isValidControlOptionValue,
  withResolvedControlOptions
} from './controlOptions'
import { clampIntegerValue } from '../../utils/numericInput'
import type { RadioGroupElementConfig, RadioGroupElementSchema } from '../types/schema'

const DEFAULT_RADIO_GROUP_OPTIONS = [
  { label: '日维度', value: 'day' },
  { label: '周维度', value: 'week' },
  { label: '月维度', value: 'month' }
]

export function serializeRadioGroupVariableCode(config: RadioGroupElementConfig): string {
  return JSON.stringify(config.value ?? '')
}

export class RadioGroupElement extends BaseElement<RadioGroupElementSchema> {
  public readonly type = 'radio-group' as const
  public radioGroupConfig: RadioGroupElementConfig

  constructor(schema: RadioGroupElementSchema) {
    super(schema)
    const cfg = schema.radioGroupConfig
    const options = initControlOptions(cfg?.options, DEFAULT_RADIO_GROUP_OPTIONS)
    this.radioGroupConfig = {
      options,
      direction: cfg?.direction === 'vertical' ? 'vertical' : 'horizontal',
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
  ): RadioGroupElementConfig {
    return withResolvedControlOptions(
      this.radioGroupConfig,
      this.dataBinding.mode,
      this.dataBinding.callbackCode,
      runtimePayload,
      globalVars
    )
  }

  public toJSON(): RadioGroupElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'radio-group',
      radioGroupConfig: JSON.parse(JSON.stringify(this.radioGroupConfig))
    }
  }
}
