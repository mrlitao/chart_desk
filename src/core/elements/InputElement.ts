import { BaseElement } from './BaseElement'
import { clampIntegerValue } from '../../utils/numericInput'
import type { InputElementConfig, InputElementSchema } from '../types/schema'

export function serializeInputVariableCode(config: InputElementConfig): string {
  if (config.inputType === 'number') {
    const num = Number(config.value)
    return JSON.stringify(Number.isFinite(num) ? num : 0)
  }
  return JSON.stringify(config.value === undefined || config.value === null ? '' : String(config.value))
}

export class InputElement extends BaseElement<InputElementSchema> {
  public readonly type = 'input' as const
  public inputConfig: InputElementConfig

  constructor(schema: InputElementSchema) {
    super(schema)
    const cfg = schema.inputConfig
    const inputType = cfg?.inputType === 'number' ? 'number' : 'text'
    const initialValue =
      inputType === 'number'
        ? cfg?.value !== undefined && Number.isFinite(Number(cfg.value))
          ? Number(cfg.value)
          : 0
        : cfg?.value !== undefined && cfg?.value !== null
          ? String(cfg.value)
          : ''
    this.inputConfig = {
      inputType,
      placeholder: cfg?.placeholder ?? (inputType === 'number' ? '输入数值...' : '输入关键字...'),
      value: initialValue,
      boundVariableId: cfg?.boundVariableId,
      boundVariableName: cfg?.boundVariableName,
      inheritGlobalTheme: cfg?.inheritGlobalTheme ?? true,
      textColor: cfg?.textColor || '#e2e8f0',
      fontSize: clampIntegerValue(cfg?.fontSize, 10, 48, 13)
    }
  }

  public toJSON(): InputElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'input',
      inputConfig: JSON.parse(JSON.stringify(this.inputConfig))
    }
  }
}
