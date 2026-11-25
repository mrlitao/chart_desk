import { BaseElement } from './BaseElement'
import type { DataVElementConfig, DataVElementSchema } from '../types/schema'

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
