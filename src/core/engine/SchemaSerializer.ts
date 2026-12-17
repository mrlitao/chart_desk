import type { ChartDeskSchema } from '../types/schema'
import { CanvasModel } from './CanvasModel'
import { parseRelaxedObject, stringifyJsObject } from '../../utils/jsObjectCodec'

export class SchemaSerializer {
  public static readonly CURRENT_VERSION = '1.2.2'

  public serialize(canvas: CanvasModel): ChartDeskSchema {
    return {
      version: SchemaSerializer.CURRENT_VERSION,
      updatedAt: new Date().toISOString(),
      canvas: canvas.toConfigJSON(),
      globalDataSources: JSON.parse(JSON.stringify(canvas.globalDataSources)),
      globalVariables: JSON.parse(JSON.stringify(canvas.globalVariables)),
      elements: canvas.elements.map((el) => el.toJSON())
    }
  }

  public stringify(canvas: CanvasModel, pretty = true): string {
    const schema = this.serialize(canvas)
    return pretty ? stringifyJsObject(schema, 2) : JSON.stringify(schema)
  }

  public deserialize(input: string | ChartDeskSchema): CanvasModel {
    const parsed: ChartDeskSchema =
      typeof input === 'string' ? parseRelaxedObject<ChartDeskSchema>(input) : input

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed) ||
      !parsed.canvas ||
      typeof parsed.canvas !== 'object' ||
      Array.isArray(parsed.canvas)
    ) {
      throw new Error('Invalid ChartDesk JSON schema: missing "canvas" definition.')
    }

    const elements = Array.isArray(parsed.elements) ? parsed.elements : []
    const globalDataSources = Array.isArray(parsed.globalDataSources)
      ? parsed.globalDataSources
      : parsed.canvas.globalDataSources
    const globalVariables = Array.isArray(parsed.globalVariables)
      ? parsed.globalVariables
      : parsed.canvas.globalVariables

    return new CanvasModel(parsed.canvas, elements, globalDataSources, globalVariables)
  }
}
