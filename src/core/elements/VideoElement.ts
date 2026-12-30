import { BaseElement } from './BaseElement'
import { evaluateScopedCallback } from '../engine/GlobalVariableRuntime'
import { clampNumber } from '../../utils/unit'
import type { VideoElementConfig, VideoElementSchema } from '../types/schema'

export const DEFAULT_VIDEO_CALLBACK = [
  '// data 为数据协议返回的响应数据，config 为当前视频配置',
  '// 可直接返回视频 URL 字符串，或返回 { ...config, src, poster }',
  'const nextSrc = typeof data === "string" ? data : (data?.url ?? data?.src ?? data?.video)',
  'return typeof nextSrc === "string" && nextSrc ? { ...config, src: nextSrc } : config'
].join('\n')

const VALID_VIDEO_FITS = new Set<VideoElementConfig['fit']>(['cover', 'contain', 'fill'])

export class VideoElement extends BaseElement<VideoElementSchema> {
  public readonly type = 'video' as const
  public videoConfig: VideoElementConfig

  constructor(schema: VideoElementSchema) {
    super(schema)
    const cfg = schema.videoConfig
    this.videoConfig = {
      src: typeof cfg?.src === 'string' ? cfg.src : '',
      poster: typeof cfg?.poster === 'string' ? cfg.poster : '',
      fit: cfg?.fit && VALID_VIDEO_FITS.has(cfg.fit) ? cfg.fit : 'cover',
      autoplay: cfg?.autoplay ?? true,
      loop: cfg?.loop ?? true,
      muted: cfg?.muted ?? true,
      controls: cfg?.controls ?? false,
      playbackRate: clampNumber(cfg?.playbackRate, 0.25, 4, 1)
    }
  }

  public resolveRuntimeConfig(
    runtimePayload?: unknown,
    globalVars?: Record<string, unknown>
  ): VideoElementConfig {
    if (runtimePayload === undefined || this.dataBinding.mode === 'none') {
      return this.videoConfig
    }
    const code = this.dataBinding.callbackCode?.trim()
    if (!code) return this.videoConfig

    const baseConfig: VideoElementConfig = { ...this.videoConfig }
    const evaluated = evaluateScopedCallback(code, 'config', runtimePayload, baseConfig, globalVars)
    if (!evaluated.ok) return baseConfig
    const res = evaluated.value
    if (typeof res === 'string') {
      return { ...baseConfig, src: res }
    }
    if (res && typeof res === 'object' && !Array.isArray(res)) {
      const obj = res as Partial<VideoElementConfig>
      return {
        ...baseConfig,
        ...(typeof obj.src === 'string' ? { src: obj.src } : {}),
        ...(typeof obj.poster === 'string' ? { poster: obj.poster } : {}),
        ...(obj.fit && VALID_VIDEO_FITS.has(obj.fit) ? { fit: obj.fit } : {})
      }
    }
    return baseConfig
  }

  public toJSON(): VideoElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'video',
      videoConfig: { ...this.videoConfig }
    }
  }
}
