import { BaseElement } from './BaseElement'
import { evaluateScopedCallback } from '../engine/GlobalVariableRuntime'
import type { ImageElementConfig, ImageElementSchema, MediaObjectFit } from '../types/schema'

export const DEFAULT_IMAGE_CALLBACK = [
  '// data 为数据协议返回的响应数据，config 为当前图片配置',
  '// 可直接返回图片 URL 字符串，或返回 { ...config, src, alt }',
  'const nextSrc = typeof data === "string" ? data : (data?.url ?? data?.src ?? data?.image)',
  'return typeof nextSrc === "string" && nextSrc ? { ...config, src: nextSrc } : config'
].join('\n')

const VALID_FITS = new Set<MediaObjectFit>(['cover', 'contain', 'fill', 'none'])

export class ImageElement extends BaseElement<ImageElementSchema> {
  public readonly type = 'image' as const
  public imageConfig: ImageElementConfig

  constructor(schema: ImageElementSchema) {
    super(schema)
    const cfg = schema.imageConfig
    this.imageConfig = {
      src: typeof cfg?.src === 'string' ? cfg.src : '',
      alt: typeof cfg?.alt === 'string' ? cfg.alt : '展示图片',
      fit: cfg?.fit && VALID_FITS.has(cfg.fit) ? cfg.fit : 'cover'
    }
  }

  public resolveRuntimeConfig(
    runtimePayload?: unknown,
    globalVars?: Record<string, unknown>
  ): ImageElementConfig {
    if (runtimePayload === undefined || this.dataBinding.mode === 'none') {
      return this.imageConfig
    }
    const code = this.dataBinding.callbackCode?.trim()
    if (!code) return this.imageConfig

    const baseConfig: ImageElementConfig = { ...this.imageConfig }
    const evaluated = evaluateScopedCallback(code, 'config', runtimePayload, baseConfig, globalVars)
    if (!evaluated.ok) return baseConfig
    const res = evaluated.value
    if (typeof res === 'string') {
      return { ...baseConfig, src: res }
    }
    if (res && typeof res === 'object' && !Array.isArray(res)) {
      const obj = res as Partial<ImageElementConfig>
      return {
        ...baseConfig,
        ...(typeof obj.src === 'string' ? { src: obj.src } : {}),
        ...(typeof obj.alt === 'string' ? { alt: obj.alt } : {}),
        ...(obj.fit && VALID_FITS.has(obj.fit) ? { fit: obj.fit } : {})
      }
    }
    return baseConfig
  }

  public toJSON(): ImageElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'image',
      imageConfig: { ...this.imageConfig }
    }
  }
}
