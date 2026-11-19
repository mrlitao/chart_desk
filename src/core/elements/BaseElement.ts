import type {
  AnyElementSchema,
  BaseElementSchema,
  ElementDataBinding,
  ElementFrame,
  ElementStyle,
  ElementType
} from '../types/schema'

export abstract class BaseElement<TSchema extends BaseElementSchema = AnyElementSchema> {
  public id: string
  public name: string
  public abstract readonly type: ElementType
  public presetKey: string
  public frame: ElementFrame
  public style: ElementStyle
  public dataBinding: ElementDataBinding

  constructor(schema: BaseElementSchema) {
    this.id = schema.id
    this.name = schema.name
    this.presetKey = schema.presetKey
    this.frame = { ...schema.frame }
    this.style = { ...schema.style }
    this.dataBinding = {
      mode: schema.dataBinding.mode,
      globalSourceId: schema.dataBinding.globalSourceId,
      customSource: schema.dataBinding.customSource
        ? JSON.parse(JSON.stringify(schema.dataBinding.customSource))
        : undefined,
      callbackCode: schema.dataBinding.callbackCode
    }
  }

  public setPosition(x: number, y: number): void {
    if (this.frame.locked) return
    this.frame.x = Math.round(x)
    this.frame.y = Math.round(y)
  }

  public setSize(width: number, height: number): void {
    if (this.frame.locked) return
    this.frame.width = Math.max(40, Math.round(width))
    this.frame.height = Math.max(30, Math.round(height))
  }

  public updateFrame(partial: Partial<ElementFrame>): void {
    Object.assign(this.frame, partial)
  }

  public updateStyle(partial: Partial<ElementStyle>): void {
    Object.assign(this.style, partial)
  }

  public updateDataBinding(partial: Partial<ElementDataBinding>): void {
    Object.assign(this.dataBinding, partial)
  }

  public toBaseJSON(): BaseElementSchema {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      presetKey: this.presetKey,
      frame: { ...this.frame },
      style: { ...this.style },
      dataBinding: JSON.parse(JSON.stringify(this.dataBinding))
    }
  }

  public abstract toJSON(): TSchema
}
