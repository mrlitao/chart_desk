import { clampNumber } from '../../utils/unit'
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
    this.id = schema.id || `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    this.name = schema.name || '未命名组件'
    this.presetKey = schema.presetKey || ''
    const rawFrame = (schema.frame ?? {}) as Partial<ElementFrame>
    const rawStyle = (schema.style ?? {}) as Partial<ElementStyle>
    const rawBinding = (schema.dataBinding ?? {}) as Partial<ElementDataBinding>
    this.frame = {
      visible: true,
      locked: false,
      xUnit: 'px',
      yUnit: 'px',
      widthUnit: 'px',
      heightUnit: 'px',
      ...rawFrame,
      x: typeof rawFrame.x === 'number' && Number.isFinite(rawFrame.x) ? rawFrame.x : 0,
      y: typeof rawFrame.y === 'number' && Number.isFinite(rawFrame.y) ? rawFrame.y : 0,
      width: clampNumber(rawFrame.width, 1, 100000, 240),
      height: clampNumber(rawFrame.height, 1, 100000, 160),
      zIndex: Math.floor(clampNumber(rawFrame.zIndex, 1, 9999, 1)),
      rotation: clampNumber(rawFrame.rotation, -360, 360, 0)
    }
    this.style = {
      backgroundColor: 'transparent',
      backgroundImage: '',
      backgroundSize: 'cover',
      borderColor: 'transparent',
      layoutMode: 'free',
      ...rawStyle,
      ...(typeof rawStyle.backgroundVideo === 'string' && rawStyle.backgroundVideo
        ? {
            backgroundVideo: rawStyle.backgroundVideo,
            backgroundVideoFit:
              rawStyle.backgroundVideoFit === 'contain' || rawStyle.backgroundVideoFit === 'fill'
                ? rawStyle.backgroundVideoFit
                : 'cover',
            backgroundVideoOpacity: clampNumber(rawStyle.backgroundVideoOpacity, 0, 1, 1)
          }
        : {}),
      borderRadius: clampNumber(rawStyle.borderRadius, 0, 200, 0),
      borderWidth: clampNumber(rawStyle.borderWidth, 0, 50, 0),
      padding: clampNumber(rawStyle.padding, 0, 200, 0),
      opacity: clampNumber(rawStyle.opacity, 0, 1, 1),
      ...(rawStyle.borderConfig
        ? { borderConfig: { ...rawStyle.borderConfig } }
        : {})
    }
    this.dataBinding = {
      mode: rawBinding.mode || 'none',
      globalSourceId: rawBinding.globalSourceId,
      customSource: rawBinding.customSource
        ? JSON.parse(JSON.stringify(rawBinding.customSource))
        : undefined,
      callbackCode: rawBinding.callbackCode ?? ''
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
