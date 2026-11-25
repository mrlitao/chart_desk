import { BaseElement } from './BaseElement'
import type { SvgElementConfig, SvgElementSchema } from '../types/schema'

export class SvgElement extends BaseElement<SvgElementSchema> {
  public readonly type = 'svg' as const
  public svgConfig: SvgElementConfig

  constructor(schema: SvgElementSchema) {
    super(schema)
    this.svgConfig = { ...schema.svgConfig }
  }

  public updateConfig(patch: Partial<SvgElementConfig>): void {
    this.svgConfig = { ...this.svgConfig, ...patch }
  }

  public toJSON(): SvgElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'svg',
      svgConfig: { ...this.svgConfig }
    }
  }
}
