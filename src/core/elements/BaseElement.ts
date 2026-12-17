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
    this.frame = {
      xUnit: 'px',
      yUnit: 'px',
      widthUnit: 'px',
      heightUnit: 'px',
      ...schema.frame
    }
    this.style = {
      ...schema.style,
      ...(schema.style.borderConfig
        ? { borderConfig: { ...schema.style.borderConfig } }
        : {})
    }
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
    const formatPos = (v: number, unit?: string) => {
      if (!unit || unit === 'px') return Math.round(v)
      const clamped = Math.min(100, Math.max(-100, v))
      return Math.round(clamped * 100) / 100
    }
    if (Number.isFinite(x)) {
      this.frame.x = formatPos(x, this.frame.xUnit)
    }
    if (Number.isFinite(y)) {
      this.frame.y = formatPos(y, this.frame.yUnit)
    }
  }

  public setSize(width: number, height: number): void {
    if (this.frame.locked) return
    const isWidthPx = !this.frame.widthUnit || this.frame.widthUnit === 'px'
    const isHeightPx = !this.frame.heightUnit || this.frame.heightUnit === 'px'
    const minW = isWidthPx ? 20 : 1
    const minH = isHeightPx ? 20 : 1
    const roundSize = (v: number, isPx: boolean) =>
      isPx ? Math.round(v) : Math.round(v * 100) / 100
    if (Number.isFinite(width)) {
      this.frame.width = Math.max(minW, roundSize(width, isWidthPx))
    }
    if (Number.isFinite(height)) {
      this.frame.height = Math.max(minH, roundSize(height, isHeightPx))
    }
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
      style: {
        ...this.style,
        ...(this.style.borderConfig
          ? { borderConfig: { ...this.style.borderConfig } }
          : {})
      },
      dataBinding: JSON.parse(JSON.stringify(this.dataBinding))
    }
  }

  public abstract toJSON(): TSchema
}
