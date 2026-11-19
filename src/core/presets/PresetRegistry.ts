import type {
  AnyElementSchema,
  DataVElementConfig,
  ElementStyle,
  ElementType,
  EChartsOptionRecord,
  SvgElementConfig,
  TextElementConfig
} from '../types/schema'
import { BUILTIN_MODULAR_PRESETS } from '@/presets'

export interface PresetItem {
  key: string
  name: string
  category: ElementType
  subCategory: string
  description: string
  thumbnail?: string
  thumbnailLight?: string
  thumbnailDark?: string
  defaultSize: { width: number; height: number }
  defaultStyle?: Partial<ElementStyle>
  option?: EChartsOptionRecord
  textConfig?: TextElementConfig
  svgConfig?: SvgElementConfig
  datavConfig?: DataVElementConfig
}

const DEFAULT_ELEMENT_STYLE: ElementStyle = {
  backgroundColor: 'rgba(24, 24, 27, 0.75)',
  backgroundImage: '',
  backgroundSize: 'cover',
  borderRadius: 8,
  borderWidth: 1,
  borderColor: '#27272a',
  padding: 12,
  opacity: 1,
  layoutMode: 'free'
}

export class PresetRegistry {
  private presets = new Map<string, PresetItem>()

  constructor(registerDefaults = true) {
    if (registerDefaults) {
      this.registerBuiltInPresets()
    }
  }

  public register(preset: PresetItem): void {
    this.presets.set(preset.key, preset)
  }

  public getPreset(key: string): PresetItem | undefined {
    return this.presets.get(key)
  }

  public getAllPresets(): PresetItem[] {
    return Array.from(this.presets.values())
  }

  public getPresetsByCategory(category: ElementType): PresetItem[] {
    return this.getAllPresets().filter((p) => p.category === category)
  }

  public createElementSchema(
    presetKey: string,
    position: { x: number; y: number },
    zIndex = 1
  ): AnyElementSchema {
    const preset = this.presets.get(presetKey)
    if (!preset) {
      throw new Error(`Preset "${presetKey}" is not registered.`)
    }

    const id = `el_${preset.category}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    const baseFrame = {
      x: Math.round(position.x),
      y: Math.round(position.y),
      width: preset.defaultSize.width,
      height: preset.defaultSize.height,
      zIndex,
      rotation: 0,
      locked: false,
      visible: true
    }

    const baseStyle: ElementStyle = {
      ...DEFAULT_ELEMENT_STYLE,
      ...(preset.defaultStyle || {})
    }

    const defaultCallback =
      preset.category === 'echarts'
        ? `// data 为数据源返回结果，option 为合并全局配置后的 ECharts Option\nif (data && Array.isArray(data.values) && option.series?.[0]) {\n  option.series[0].data = data.values;\n}\nreturn option;`
        : `// data 为数据源返回结果，text 为当前文本\nif (data && data.text) {\n  return data.text;\n}\nreturn text;`

    if (preset.category === 'echarts') {
      return {
        id,
        name: preset.name,
        type: 'echarts',
        presetKey: preset.key,
        frame: baseFrame,
        style: baseStyle,
        inheritGlobalOption: true,
        option: JSON.parse(JSON.stringify(preset.option || {})),
        dataBinding: {
          mode: 'none',
          callbackCode: defaultCallback
        }
      }
    }

    if (preset.category === 'text') {
      return {
        id,
        name: preset.name,
        type: 'text',
        presetKey: preset.key,
        frame: baseFrame,
        style: baseStyle,
        textConfig: JSON.parse(
          JSON.stringify(
            preset.textConfig || {
              content: '文本内容',
              fontSize: 18,
              fontWeight: '600',
              color: '#f4f4f5',
              textAlign: 'left',
              letterSpacing: 0,
              lineHeight: 1.4
            }
          )
        ),
        dataBinding: {
          mode: 'none',
          callbackCode: defaultCallback
        }
      }
    }

    if (preset.category === 'datav') {
      return {
        id,
        name: preset.name,
        type: 'datav',
        presetKey: preset.key,
        frame: baseFrame,
        style: baseStyle,
        datavConfig: JSON.parse(
          JSON.stringify(
            preset.datavConfig || {
              datavType: 'border',
              variant: 'border-box-1',
              primaryColor: '#38bdf8',
              secondaryColor: '#1d4ed8',
              backgroundColor: 'rgba(15, 23, 42, 0.45)',
              duration: 3
            }
          )
        ),
        dataBinding: {
          mode: 'none',
          callbackCode: defaultCallback
        }
      }
    }

    return {
      id,
      name: preset.name,
      type: 'svg',
      presetKey: preset.key,
      frame: baseFrame,
      style: baseStyle,
      svgConfig: JSON.parse(
        JSON.stringify(
          preset.svgConfig || {
            iconKey: 'server',
            svgContent: '',
            strokeColor: '#3b82f6',
            fillColor: 'transparent',
            strokeWidth: 1.8
          }
        )
      ),
      dataBinding: {
        mode: 'none',
        callbackCode: defaultCallback
      }
    }
  }

  private registerBuiltInPresets(): void {
    const categoryOrder: Record<ElementType, number> = {
      echarts: 1,
      text: 2,
      svg: 3,
      datav: 4
    }
    const sorted = [...BUILTIN_MODULAR_PRESETS].sort((a, b) => {
      const catDiff = (categoryOrder[a.category] || 9) - (categoryOrder[b.category] || 9)
      if (catDiff !== 0) return catDiff
      return a.subCategory.localeCompare(b.subCategory)
    })

    for (const item of sorted) {
      this.register(item)
    }
  }
}
