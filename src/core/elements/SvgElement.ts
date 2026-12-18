import { BaseElement } from './BaseElement'
import { clampFloatValue } from '../../utils/numericInput'
import type { SvgElementConfig, SvgElementSchema } from '../types/schema'

export class SvgElement extends BaseElement<SvgElementSchema> {
  public readonly type = 'svg' as const
  public svgConfig: SvgElementConfig

  constructor(schema: SvgElementSchema) {
    super(schema)
    const cfg = schema.svgConfig
    this.svgConfig = {
      ...cfg,
      svgContent: typeof cfg?.svgContent === 'string' ? cfg.svgContent : '',
      strokeColor: cfg?.strokeColor || '#38bdf8',
      fillColor: cfg?.fillColor || 'none',
      ...(cfg?.strokeWidth !== undefined
        ? { strokeWidth: clampFloatValue(cfg.strokeWidth, 0.5, 8, 1.8) }
        : {})
    }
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
