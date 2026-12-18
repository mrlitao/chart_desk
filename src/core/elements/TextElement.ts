import { BaseElement } from './BaseElement'
import { evaluateScopedCallback } from '../engine/GlobalVariableRuntime'
import { clampNumber } from '../../utils/unit'
import type {
  TextElementConfig,
  TextElementSchema,
  TextGradientPreset
} from '../types/schema'

export type { TextGradientPreset }

export const DEFAULT_TEXT_CALLBACK = [
  '// data 为数据协议返回的响应数据，text 为当前文本内容',
  '// 返回 string 更新展示文本',
  'const nextVal = data?.text ?? data?.value ?? data?.title ?? data?.data?.value',
  'return nextVal !== undefined && nextVal !== null ? String(nextVal) : text'
].join('\n')

const WEEKDAY_CN = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']

export const TEXT_GRADIENT_PRESETS: TextGradientPreset[] = [
  {
    key: 'cyber-blue',
    name: '科技蓝青 (线性渐变)',
    type: 'linear',
    angle: 90,
    stops: [
      { color: '#60a5fa', offset: 0 },
      { color: '#22d3ee', offset: 50 },
      { color: '#34d399', offset: 100 }
    ]
  },
  {
    key: 'neon-pink',
    name: '赛博霓虹 (线性渐变)',
    type: 'linear',
    angle: 115,
    stops: [
      { color: '#f472b6', offset: 0 },
      { color: '#a855f7', offset: 50 },
      { color: '#3b82f6', offset: 100 }
    ]
  },
  {
    key: 'mirror-gold',
    name: '鎏金岁月 (镜像渐变)',
    type: 'mirror',
    angle: 90,
    stops: [
      { color: '#f59e0b', offset: 0 },
      { color: '#fef08a', offset: 50 },
      { color: '#b45309', offset: 100 }
    ]
  },
  {
    key: 'mirror-silver',
    name: '银翼金属 (镜像渐变)',
    type: 'mirror',
    angle: 180,
    stops: [
      { color: '#94a3b8', offset: 0 },
      { color: '#f8fafc', offset: 50 },
      { color: '#475569', offset: 100 }
    ]
  },
  {
    key: 'radial-aurora',
    name: '翡翠极光 (径向/镜像渐变)',
    type: 'radial',
    angle: 0,
    stops: [
      { color: '#a7f3d0', offset: 0 },
      { color: '#10b981', offset: 55 },
      { color: '#0ea5e9', offset: 100 }
    ]
  },
  {
    key: 'radial-nebula',
    name: '紫晶星云 (径向渐变)',
    type: 'radial',
    angle: 0,
    stops: [
      { color: '#f5d0fe', offset: 0 },
      { color: '#c084fc', offset: 50 },
      { color: '#4f46e5', offset: 100 }
    ]
  },
  {
    key: 'conic-holo',
    name: '全息光谱 (锥形渐变)',
    type: 'conic',
    angle: 45,
    stops: [
      { color: '#38bdf8', offset: 0 },
      { color: '#a855f7', offset: 35 },
      { color: '#ec4899', offset: 70 },
      { color: '#38bdf8', offset: 100 }
    ]
  },
  {
    key: 'conic-flame',
    name: '烈焰金环 (锥形渐变)',
    type: 'conic',
    angle: 90,
    stops: [
      { color: '#fde047', offset: 0 },
      { color: '#f97316', offset: 45 },
      { color: '#ef4444', offset: 80 },
      { color: '#fde047', offset: 100 }
    ]
  }
]

export class TextElement extends BaseElement<TextElementSchema> {
  public readonly type = 'text' as const
  public textConfig: TextElementConfig

  constructor(schema: TextElementSchema) {
    super(schema)
    const cfg = (schema.textConfig ?? {}) as Partial<TextElementConfig>
    const normalizedStops = Array.isArray(cfg.gradientStops)
      ? cfg.gradientStops
          .filter((s): s is { color: string; offset: number } => Boolean(s && typeof s === 'object'))
          .map((s) => ({
            color: typeof s.color === 'string' && s.color ? s.color : '#38bdf8',
            offset: clampNumber(s.offset, 0, 100, 0)
          }))
      : []

    this.textConfig = {
      content: '文本内容',
      fontWeight: '600',
      color: '#f8fafc',
      textAlign: 'left',
      ...cfg,
      fontSize: clampNumber(cfg.fontSize, 8, 240, 16),
      letterSpacing: clampNumber(cfg.letterSpacing, -20, 100, 0),
      lineHeight: clampNumber(cfg.lineHeight, 0.8, 4, 1.4),
      gradientStops:
        normalizedStops.length > 0
          ? normalizedStops
          : [
              { color: '#60a5fa', offset: 0 },
              { color: '#22d3ee', offset: 50 },
              { color: '#34d399', offset: 100 }
            ]
    }
  }

  public static formatDateTime(date: Date, pattern = 'YYYY-MM-DD HH:mm:ss'): string {
    const pad = (n: number) => String(n).padStart(2, '0')
    const YYYY = String(date.getFullYear())
    const MM = pad(date.getMonth() + 1)
    const DD = pad(date.getDate())
    const HH = pad(date.getHours())
    const mm = pad(date.getMinutes())
    const ss = pad(date.getSeconds())
    const dddd = WEEKDAY_CN[date.getDay()]

    return pattern
      .replace(/YYYY/g, YYYY)
      .replace(/MM/g, MM)
      .replace(/DD/g, DD)
      .replace(/HH/g, HH)
      .replace(/mm/g, mm)
      .replace(/ss/g, ss)
      .replace(/dddd/g, dddd)
  }

  public buildGradientCss(): string | undefined {
    if (!this.textConfig.enableGradient) return undefined
    const stops = this.textConfig.gradientStops ?? []
    if (stops.length === 0) return undefined

    const sorted = [...stops].sort((a, b) => a.offset - b.offset)
    if (sorted.length === 1) {
      const c = sorted[0].color
      return `linear-gradient(90deg, ${c} 0%, ${c} 100%)`
    }
    const type = this.textConfig.gradientType || 'linear'
    const angle = clampNumber(this.textConfig.gradientAngle, 0, 360, 90)

    if (type === 'mirror') {
      // Symmetrical mirrored gradient: 0..50% forward, 50..100% reflected
      const firstHalf = sorted.map((s) => `${s.color} ${Math.round(s.offset * 0.5)}%`)
      const secondHalf = [...sorted]
        .reverse()
        .map((s) => `${s.color} ${Math.round(50 + (100 - s.offset) * 0.5)}%`)
      return `linear-gradient(${angle}deg, ${[...firstHalf, ...secondHalf].join(', ')})`
    }

    const stopStr = sorted.map((s) => `${s.color} ${s.offset}%`).join(', ')
    if (type === 'radial') {
      return `radial-gradient(circle at center, ${stopStr})`
    }
    if (type === 'conic') {
      return `conic-gradient(from ${angle}deg at 50% 50%, ${stopStr})`
    }
    return `linear-gradient(${angle}deg, ${stopStr})`
  }

  public resolveDisplayContent(
    runtimePayload?: unknown,
    now?: Date,
    globalVars?: Record<string, unknown>
  ): string {
    let baseText = this.textConfig.content
    if (this.textConfig.isDateTime) {
      const formatted = TextElement.formatDateTime(
        now ?? new Date(),
        this.textConfig.dateTimeFormat || 'YYYY-MM-DD HH:mm:ss'
      )
      const pre = this.textConfig.prefixText ? `${this.textConfig.prefixText} ` : ''
      const suf = this.textConfig.suffixText ? ` ${this.textConfig.suffixText}` : ''
      baseText = `${pre}${formatted}${suf}`
    }

    if (runtimePayload === undefined || this.dataBinding.mode === 'none') {
      return baseText
    }
    const code = this.dataBinding.callbackCode?.trim()
    if (!code) return baseText

    const evaluated = evaluateScopedCallback(code, 'text', runtimePayload, baseText, globalVars)
    if (!evaluated.ok) return baseText
    return evaluated.value !== undefined && evaluated.value !== null
      ? String(evaluated.value)
      : baseText
  }

  public toJSON(): TextElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'text',
      textConfig: JSON.parse(JSON.stringify(this.textConfig))
    }
  }
}
