import type {
  AnyElementSchema,
  ElementStyle,
  ElementType,
  EChartsOptionRecord,
  PresetItem
} from '../types/schema'
import { BUILTIN_MODULAR_PRESETS } from '../../presets'
import { DEFAULT_DATAV_CALLBACK } from '../elements/DataVElement'
import { DEFAULT_PAGINATION_CALLBACK } from '../elements/PaginationElement'
import { DEFAULT_TEXT_CALLBACK } from '../elements/TextElement'
import { DEFAULT_OPTIONS_CONTROL_CALLBACK } from '../elements/controlOptions'
import {
  DEFAULT_TABLE_CALLBACK,
  DEFAULT_TABLE_COLUMNS,
  DEFAULT_TABLE_ROWS
} from '../elements/TableElement'
import { DEFAULT_IMAGE_CALLBACK } from '../elements/ImageElement'
import { DEFAULT_VIDEO_CALLBACK } from '../elements/VideoElement'
import { DEFAULT_IFRAME_BRIDGE_HANDLER, DEFAULT_IFRAME_CALLBACK } from '../elements/IframeElement'

export type { PresetItem }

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

/**
 * 移除预设图表 option 中的默认样式覆盖（颜色、字号、坐标轴样式等），
 * 使其加入画布后能完整继承图纸全局 option 的主题与样式配置。
 */
function stripPresetStyleOverrides(option: EChartsOptionRecord): EChartsOptionRecord {
  const clean: EChartsOptionRecord = JSON.parse(JSON.stringify(option || {}))
  delete clean.color
  delete clean.backgroundColor
  delete clean.textStyle

  if (clean.grid && (!Array.isArray(clean.grid) || clean.grid.length <= 1)) {
    delete clean.grid
  }

  if (clean.title) {
    const titles = Array.isArray(clean.title) ? clean.title : [clean.title]
    for (const t of titles) {
      if (t && typeof t === 'object') {
        delete t.textStyle
        delete t.subtextStyle
      }
    }
  }
  if (clean.legend) {
    const legends = Array.isArray(clean.legend) ? clean.legend : [clean.legend]
    for (const l of legends) {
      if (l && typeof l === 'object') {
        delete l.textStyle
      }
    }
  }
  if (clean.tooltip && typeof clean.tooltip === 'object') {
    delete clean.tooltip.backgroundColor
    delete clean.tooltip.borderColor
    delete clean.tooltip.textStyle
  }

  for (const axisKey of ['xAxis', 'yAxis', 'singleAxis'] as const) {
    const axis = clean[axisKey]
    if (!axis) continue
    const list = Array.isArray(axis) ? axis : [axis]
    for (const item of list) {
      if (!item || typeof item !== 'object') continue
      delete item.axisLabel
      delete item.axisLine
      delete item.splitLine
      delete item.nameTextStyle
    }
  }

  if (clean.radar) {
    const radars = Array.isArray(clean.radar) ? clean.radar : [clean.radar]
    for (const r of radars) {
      if (r && typeof r === 'object') {
        if (r.axisName && typeof r.axisName === 'object') {
          delete r.axisName.color
        }
        delete r.splitArea
        delete r.axisLine
        delete r.splitLine
      }
    }
  }

  if (clean.visualMap) {
    const vms = Array.isArray(clean.visualMap) ? clean.visualMap : [clean.visualMap]
    for (const vm of vms) {
      if (vm && typeof vm === 'object') {
        delete vm.textStyle
      }
    }
  }

  if (clean.calendar) {
    const cals = Array.isArray(clean.calendar) ? clean.calendar : [clean.calendar]
    for (const cal of cals) {
      if (cal && typeof cal === 'object') {
        if (cal.dayLabel && typeof cal.dayLabel === 'object') delete cal.dayLabel.color
        if (cal.monthLabel && typeof cal.monthLabel === 'object') delete cal.monthLabel.color
        if (cal.yearLabel && typeof cal.yearLabel === 'object') delete cal.yearLabel.color
      }
    }
  }

  if (clean.parallel) {
    const pars = Array.isArray(clean.parallel) ? clean.parallel : [clean.parallel]
    for (const p of pars) {
      if (p && typeof p === 'object' && p.parallelAxisDefault && typeof p.parallelAxisDefault === 'object') {
        delete p.parallelAxisDefault.axisLabel
        delete p.parallelAxisDefault.nameTextStyle
        delete p.parallelAxisDefault.axisLine
      }
    }
  }

  if (Array.isArray(clean.series)) {
    for (const s of clean.series) {
      if (!s || typeof s !== 'object') continue
      if (s.type !== 'candlestick' && s.type !== 'lines3D' && s.type !== 'map3D') {
        if (s.itemStyle && typeof s.itemStyle === 'object') {
          delete s.itemStyle.color
          delete s.itemStyle.borderColor
          if (Object.keys(s.itemStyle).length === 0) delete s.itemStyle
        }
        if (s.lineStyle && typeof s.lineStyle === 'object') {
          if (
            s.lineStyle.color !== 'gradient' &&
            s.lineStyle.color !== 'source' &&
            s.lineStyle.color !== 'target'
          ) {
            delete s.lineStyle.color
          }
          if (Object.keys(s.lineStyle).length === 0) delete s.lineStyle
        }
      }
      if (s.areaStyle && typeof s.areaStyle === 'object') {
        delete s.areaStyle.color
      }
      if (s.label && typeof s.label === 'object') {
        delete s.label.color
        delete s.label.fontSize
        delete s.label.fontFamily
        delete s.label.fontWeight
      }
      if (s.type === 'gauge') {
        if (s.detail && typeof s.detail === 'object') delete s.detail.color
        if (s.title && typeof s.title === 'object') delete s.title.color
        if (s.axisLabel && typeof s.axisLabel === 'object') delete s.axisLabel.color
      }
    }
  }

  return clean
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

  public unregister(key: string): boolean {
    return this.presets.delete(key)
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

    const id = `el_${preset.category}_${Date.now()}_${zIndex}_${Math.random().toString(36).slice(2, 6)}`
    const baseFrame = {
      x: Number.isFinite(position.x) ? Math.round(position.x) : 0,
      y: Number.isFinite(position.y) ? Math.round(position.y) : 0,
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

    const defaultEchartsCallback = `// data 为数据源返回结果，option 为合并全局配置后的 ECharts Option\nif (data && Array.isArray(data.values) && option.series?.[0]) {\n  option.series[0].data = data.values;\n}\nreturn option;`

    if (preset.category === 'echarts') {
      const cleanedOption = stripPresetStyleOverrides(preset.option || {})
      if (!cleanedOption.title) {
        cleanedOption.title = { text: preset.name }
      } else if (
        typeof cleanedOption.title === 'object' &&
        !Array.isArray(cleanedOption.title) &&
        cleanedOption.title.text === undefined
      ) {
        cleanedOption.title.text = preset.name
      }
      return {
        id,
        name: preset.name,
        type: 'echarts',
        presetKey: preset.key,
        frame: baseFrame,
        style: baseStyle,
        inheritGlobalOption: true,
        option: cleanedOption,
        dataBinding: {
          mode: 'none',
          callbackCode: defaultEchartsCallback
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
          callbackCode: DEFAULT_TEXT_CALLBACK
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
          callbackCode: DEFAULT_DATAV_CALLBACK
        }
      }
    }

    if (preset.category === 'date-picker') {
      return {
        id,
        name: preset.name,
        type: 'date-picker',
        presetKey: preset.key,
        frame: baseFrame,
        style: baseStyle,
        datePickerConfig: JSON.parse(
          JSON.stringify(
            preset.datePickerConfig || {
              mode: 'single',
              showPresets: false,
              placeholder: '选择日期',
              displayFormat: 'YYYY-MM-DD',
              valueFormat: 'YYYY-MM-DD',
              value: null,
              textColor: '#e2e8f0',
              fontSize: 13
            }
          )
        ),
        dataBinding: {
          mode: 'none',
          callbackCode: DEFAULT_TEXT_CALLBACK
        }
      }
    }

    if (preset.category === 'input') {
      return {
        id,
        name: preset.name,
        type: 'input',
        presetKey: preset.key,
        frame: baseFrame,
        style: baseStyle,
        inputConfig: JSON.parse(
          JSON.stringify(
            preset.inputConfig || {
              inputType: 'text',
              placeholder: '请输入内容...',
              value: '',
              inheritGlobalTheme: true,
              textColor: '#e2e8f0',
              fontSize: 13
            }
          )
        ),
        dataBinding: {
          mode: 'none',
          callbackCode: DEFAULT_TEXT_CALLBACK
        }
      }
    }

    if (preset.category === 'pagination') {
      return {
        id,
        name: preset.name,
        type: 'pagination',
        presetKey: preset.key,
        frame: baseFrame,
        style: baseStyle,
        paginationConfig: JSON.parse(
          JSON.stringify(
            preset.paginationConfig || {
              currentPage: 1,
              total: 100,
              pageSize: 10,
              siblingCount: 1,
              inheritGlobalTheme: true,
              textColor: '#e2e8f0',
              fontSize: 13
            }
          )
        ),
        dataBinding: {
          mode: 'none',
          callbackCode: DEFAULT_PAGINATION_CALLBACK
        }
      }
    }

    if (preset.category === 'radio-group') {
      return {
        id,
        name: preset.name,
        type: 'radio-group',
        presetKey: preset.key,
        frame: baseFrame,
        style: baseStyle,
        radioGroupConfig: JSON.parse(
          JSON.stringify(
            preset.radioGroupConfig || {
              options: [
                { label: '选项 A', value: 'option_a' },
                { label: '选项 B', value: 'option_b' }
              ],
              direction: 'horizontal',
              value: 'option_a',
              inheritGlobalTheme: true,
              textColor: '#e2e8f0',
              fontSize: 13
            }
          )
        ),
        dataBinding: {
          mode: 'none',
          callbackCode: DEFAULT_OPTIONS_CONTROL_CALLBACK
        }
      }
    }

    if (preset.category === 'tabs') {
      return {
        id,
        name: preset.name,
        type: 'tabs',
        presetKey: preset.key,
        frame: baseFrame,
        style: baseStyle,
        tabsConfig: JSON.parse(
          JSON.stringify(
            preset.tabsConfig || {
              options: [
                { label: '日视图', value: 'day' },
                { label: '周视图', value: 'week' }
              ],
              value: 'day',
              inheritGlobalTheme: true,
              textColor: '#e2e8f0',
              fontSize: 13
            }
          )
        ),
        dataBinding: {
          mode: 'none',
          callbackCode: DEFAULT_OPTIONS_CONTROL_CALLBACK
        }
      }
    }

    if (preset.category === 'toggle-group') {
      return {
        id,
        name: preset.name,
        type: 'toggle-group',
        presetKey: preset.key,
        frame: baseFrame,
        style: baseStyle,
        toggleGroupConfig: JSON.parse(
          JSON.stringify(
            preset.toggleGroupConfig || {
              options: [
                { label: '华东', value: 'east' },
                { label: '华南', value: 'south' }
              ],
              value: ['east'],
              variant: 'outline',
              inheritGlobalTheme: true,
              textColor: '#e2e8f0',
              fontSize: 13
            }
          )
        ),
        dataBinding: {
          mode: 'none',
          callbackCode: DEFAULT_OPTIONS_CONTROL_CALLBACK
        }
      }
    }

    if (preset.category === 'table') {
      return {
        id,
        name: preset.name,
        type: 'table',
        presetKey: preset.key,
        frame: baseFrame,
        style: baseStyle,
        tableConfig: JSON.parse(
          JSON.stringify(
            preset.tableConfig || {
              columns: DEFAULT_TABLE_COLUMNS,
              rows: DEFAULT_TABLE_ROWS,
              fixedHeader: true,
              striped: true,
              cellBorderMode: 'horizontal',
              cellBorderStyle: 'solid',
              headFontSize: 12,
              headBold: true,
              rowHeight: 36,
              scrollMode: 'none',
              scrollSpeed: 28,
              scrollIntervalMs: 2000,
              pauseOnHover: true,
              inheritGlobalTheme: true,
              textColor: '#e2e8f0',
              fontSize: 13
            }
          )
        ),
        dataBinding: {
          mode: 'none',
          callbackCode: DEFAULT_TABLE_CALLBACK
        }
      }
    }

    if (preset.category === 'image') {
      return {
        id,
        name: preset.name,
        type: 'image',
        presetKey: preset.key,
        frame: baseFrame,
        style: baseStyle,
        imageConfig: JSON.parse(
          JSON.stringify(
            preset.imageConfig || {
              src: '',
              alt: preset.name,
              fit: 'cover'
            }
          )
        ),
        dataBinding: {
          mode: 'none',
          callbackCode: DEFAULT_IMAGE_CALLBACK
        }
      }
    }

    if (preset.category === 'video') {
      return {
        id,
        name: preset.name,
        type: 'video',
        presetKey: preset.key,
        frame: baseFrame,
        style: baseStyle,
        videoConfig: JSON.parse(
          JSON.stringify(
            preset.videoConfig || {
              src: '',
              poster: '',
              fit: 'cover',
              autoplay: true,
              loop: true,
              muted: true,
              controls: true,
              playbackRate: 1
            }
          )
        ),
        dataBinding: {
          mode: 'none',
          callbackCode: DEFAULT_VIDEO_CALLBACK
        }
      }
    }

    if (preset.category === 'iframe') {
      return {
        id,
        name: preset.name,
        type: 'iframe',
        presetKey: preset.key,
        frame: baseFrame,
        style: baseStyle,
        iframeConfig: JSON.parse(
          JSON.stringify(
            preset.iframeConfig || {
              src: '',
              title: preset.name,
              sandbox: 'allow-scripts allow-same-origin allow-forms allow-popups',
              allowFullscreen: true,
              enableBridge: true,
              bridgeChannel: 'chart-desk-bridge',
              bridgeTargetOrigin: '*',
              bridgeSyncVariables: true,
              bridgeMessageHandlerCode: DEFAULT_IFRAME_BRIDGE_HANDLER
            }
          )
        ),
        dataBinding: {
          mode: 'none',
          callbackCode: DEFAULT_IFRAME_CALLBACK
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
        callbackCode: DEFAULT_TEXT_CALLBACK
      }
    }
  }

  private registerBuiltInPresets(): void {
    const categoryOrder: Record<ElementType, number> = {
      echarts: 1,
      text: 2,
      svg: 3,
      datav: 4,
      'date-picker': 5,
      input: 6,
      pagination: 7,
      'radio-group': 8,
      tabs: 9,
      'toggle-group': 10,
      table: 11,
      image: 12,
      video: 13,
      iframe: 14
    }
    const sorted = [...BUILTIN_MODULAR_PRESETS].sort((a, b) => {
      const catDiff = (categoryOrder[a.category] || 99) - (categoryOrder[b.category] || 99)
      if (catDiff !== 0) return catDiff
      const subDiff = a.subCategory.localeCompare(b.subCategory, 'zh-CN')
      if (subDiff !== 0) return subDiff
      return a.key.localeCompare(b.key, 'en', { numeric: true })
    })

    for (const item of sorted) {
      this.register(item)
    }
  }
}
