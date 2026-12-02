import { BaseElement } from './BaseElement'
import type {
  ContainerBorderConfig,
  DataVElementConfig,
  DataVElementSchema
} from '../types/schema'

/**
 * 将容器边框配置转换为 DataVNodeRenderer 可直接渲染的 DataVElementConfig
 */
export function toBorderDataVConfig(
  bc?: ContainerBorderConfig
): DataVElementConfig | null {
  if (!bc || !bc.variant) return null
  return {
    datavType: 'border',
    variant: bc.variant,
    primaryColor: bc.primaryColor || '#38bdf8',
    secondaryColor: bc.secondaryColor || '#1d4ed8',
    backgroundColor: bc.backgroundColor || 'transparent',
    title: bc.title,
    titleWidth: bc.titleWidth,
    fontSize: bc.fontSize,
    textColor: bc.textColor,
    duration: bc.duration ?? 3,
    reverse: bc.reverse
  }
}

export class DataVElement extends BaseElement<DataVElementSchema> {
  public readonly type = 'datav' as const
  public datavConfig: DataVElementConfig

  constructor(schema: DataVElementSchema) {
    super(schema)
    this.datavConfig = { ...schema.datavConfig }
  }

  public updateConfig(patch: Partial<DataVElementConfig>): void {
    this.datavConfig = { ...this.datavConfig, ...patch }
  }

  public toJSON(): DataVElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'datav',
      datavConfig: { ...this.datavConfig }
    }
  }
}
