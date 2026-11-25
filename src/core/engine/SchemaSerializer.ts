import type { ChartDeskSchema } from '../types/schema'
import { CanvasModel } from './CanvasModel'

export class SchemaSerializer {
  public static readonly CURRENT_VERSION = '1.2.1'

  public serialize(canvas: CanvasModel): ChartDeskSchema {
    return {
      version: SchemaSerializer.CURRENT_VERSION,
      updatedAt: new Date().toISOString(),
      canvas: canvas.toConfigJSON(),
      elements: canvas.elements.map((el) => el.toJSON())
    }
  }

  public stringify(canvas: CanvasModel, pretty = true): string {
    const schema = this.serialize(canvas)
    return JSON.stringify(schema, null, pretty ? 2 : 0)
  }

  public deserialize(input: string | ChartDeskSchema): CanvasModel {
    const parsed: ChartDeskSchema =
      typeof input === 'string' ? (JSON.parse(input) as ChartDeskSchema) : input

    if (!parsed || typeof parsed !== 'object' || !parsed.canvas) {
      throw new Error('Invalid ChartDesk JSON schema: missing "canvas" definition.')
    }

    const elements = Array.isArray(parsed.elements) ? parsed.elements : []
    return new CanvasModel(parsed.canvas, elements)
  }
}
