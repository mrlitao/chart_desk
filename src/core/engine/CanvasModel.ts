import type {
  AnyElementSchema,
  CanvasConfig,
  CanvasLayoutMode,
  ContainerBorderConfig,
  DataSourceConfig,
  EChartsOptionRecord,
  GlobalVariableItem
} from '../types/schema'
import { createDefaultGlobalOption } from '../option/defaultGlobalOption'
import { DEFAULT_FONT_FAMILY } from '../presets/fontPresets'
import { BaseElement } from '../elements/BaseElement'
import { ChartElement } from '../elements/ChartElement'
import { TextElement } from '../elements/TextElement'
import { SvgElement } from '../elements/SvgElement'
import { DataVElement } from '../elements/DataVElement'
import {
  DatePickerElement,
  serializeDatePickerVariableCode
} from '../elements/DatePickerElement'
import { InputElement, serializeInputVariableCode } from '../elements/InputElement'
import {
  PaginationElement,
  serializePaginationVariableCode
} from '../elements/PaginationElement'
import {
  RadioGroupElement,
  serializeRadioGroupVariableCode
} from '../elements/RadioGroupElement'
import { TabsElement, serializeTabsVariableCode } from '../elements/TabsElement'
import {
  ToggleGroupElement,
  serializeToggleGroupVariableCode
} from '../elements/ToggleGroupElement'
import { TableElement } from '../elements/TableElement'
import { ImageElement } from '../elements/ImageElement'
import { VideoElement } from '../elements/VideoElement'
import { IframeElement } from '../elements/IframeElement'
import { generateUniqueVariableName } from './GlobalVariableRuntime'
import { clampNumber } from '../../utils/unit'

export type AnyElementInstance =
  | ChartElement
  | TextElement
  | SvgElement
  | DataVElement
  | DatePickerElement
  | InputElement
  | PaginationElement
  | RadioGroupElement
  | TabsElement
  | ToggleGroupElement
  | TableElement
  | ImageElement
  | VideoElement
  | IframeElement

export type BoundControlElementInstance =
  | DatePickerElement
  | InputElement
  | PaginationElement
  | RadioGroupElement
  | TabsElement
  | ToggleGroupElement

export function isBoundControlElement(el: AnyElementInstance): el is BoundControlElementInstance {
  return (
    el instanceof DatePickerElement ||
    el instanceof InputElement ||
    el instanceof PaginationElement ||
    el instanceof RadioGroupElement ||
    el instanceof TabsElement ||
    el instanceof ToggleGroupElement
  )
}

export class CanvasModel {
  public name: string
  public width: number
  public height: number
  public widthUnit: SizeUnit
  public heightUnit: SizeUnit
  public fontFamily: string
  public backgroundColor: string
  public backgroundImage: string
  public backgroundSize: 'cover' | 'contain' | '100% 100%'
  public backgroundVideo: string
  public backgroundVideoFit: 'cover' | 'contain' | 'fill'
  public backgroundVideoOpacity: number
  public layoutMode: CanvasLayoutMode
  public gridSize: number
  public showGrid: boolean
  public borderConfig?: ContainerBorderConfig
  public globalOption: EChartsOptionRecord
  public globalDataSources: DataSourceConfig[]
  public globalVariables: GlobalVariableItem[]
  public elements: AnyElementInstance[]

  constructor(
    config?: Partial<CanvasConfig>,
    elements: AnyElementSchema[] = [],
    globalDataSources?: DataSourceConfig[],
    globalVariables?: GlobalVariableItem[]
  ) {
    this.name = config?.name ?? '数据分析监控大屏'
    this.width = clampNumber(config?.width, 1, 20000, 100)
    this.height = clampNumber(config?.height, 1, 20000, 100)
    this.widthUnit = config?.widthUnit ?? 'vw'
    this.heightUnit = config?.heightUnit ?? 'vh'
    this.fontFamily = config?.fontFamily ?? DEFAULT_FONT_FAMILY
    this.backgroundColor = config?.backgroundColor ?? '#09090b'
    this.backgroundImage = config?.backgroundImage ?? ''
    this.backgroundSize = config?.backgroundSize ?? 'cover'
    this.backgroundVideo = typeof config?.backgroundVideo === 'string' ? config.backgroundVideo : ''
    this.backgroundVideoFit =
      config?.backgroundVideoFit === 'contain' || config?.backgroundVideoFit === 'fill'
        ? config.backgroundVideoFit
        : 'cover'
    this.backgroundVideoOpacity = clampNumber(config?.backgroundVideoOpacity, 0, 1, 1)
    this.layoutMode = config?.layoutMode ?? 'grid'
    this.gridSize = Math.floor(clampNumber(config?.gridSize, 5, 200, 30))
    this.showGrid = config?.showGrid ?? true
    this.borderConfig = config?.borderConfig
      ? JSON.parse(JSON.stringify(config.borderConfig))
      : undefined
    this.globalOption =
      config?.globalOption &&
      typeof config.globalOption === 'object' &&
      !Array.isArray(config.globalOption)
        ? JSON.parse(JSON.stringify(config.globalOption))
        : createDefaultGlobalOption()
    if (
      this.globalOption.grid &&
      typeof this.globalOption.grid === 'object' &&
      !Array.isArray(this.globalOption.grid)
    ) {
      this.globalOption.grid = [this.globalOption.grid]
    }
    if (!this.globalOption.textStyle || typeof this.globalOption.textStyle !== 'object') {
      this.globalOption.textStyle = {}
    }
    if (!this.globalOption.textStyle.fontFamily) {
      this.globalOption.textStyle.fontFamily = this.fontFamily
    }
    const resolvedDataSources = globalDataSources ?? config?.globalDataSources
    this.globalDataSources = Array.isArray(resolvedDataSources)
      ? (JSON.parse(JSON.stringify(resolvedDataSources)) as DataSourceConfig[]).filter((s) =>
          Boolean(s && typeof s === 'object' && s.id && s.protocol)
        )
      : []
    const resolvedVariables = globalVariables ?? config?.globalVariables
    this.globalVariables = Array.isArray(resolvedVariables)
      ? (JSON.parse(JSON.stringify(resolvedVariables)) as GlobalVariableItem[]).filter((v) =>
          Boolean(v && typeof v === 'object' && v.id)
        )
      : []
    this.elements = elements
      .filter((el): el is AnyElementSchema => Boolean(el && typeof el === 'object' && el.type))
      .map((el) => CanvasModel.instantiateElement(el))
      .filter((inst): inst is AnyElementInstance => Boolean(inst))
  }

  public static instantiateElement(schema: AnyElementSchema): AnyElementInstance {
    switch (schema.type) {
      case 'echarts':
        return new ChartElement(schema)
      case 'text':
        return new TextElement(schema)
      case 'svg':
        return new SvgElement(schema)
      case 'datav':
        return new DataVElement(schema)
      case 'date-picker':
        return new DatePickerElement(schema)
      case 'input':
        return new InputElement(schema)
      case 'pagination':
        return new PaginationElement(schema)
      case 'radio-group':
        return new RadioGroupElement(schema)
      case 'tabs':
        return new TabsElement(schema)
      case 'toggle-group':
        return new ToggleGroupElement(schema)
      case 'table':
        return new TableElement(schema)
      case 'image':
        return new ImageElement(schema)
      case 'video':
        return new VideoElement(schema)
      case 'iframe':
        return new IframeElement(schema)
      default: {
        console.warn('[ChartDesk] Skipping unsupported element type:', (schema as { type?: unknown }).type)
        return undefined as unknown as AnyElementInstance
      }
    }
  }

  public getElementById(id: string): AnyElementInstance | undefined {
    return this.elements.find((el) => el.id === id)
  }

  public addElement(element: AnyElementInstance): void {
    this.elements.push(element)
  }

  public removeElements(ids: string[]): void {
    const idSet = new Set(ids)
    this.elements = this.elements.filter((el) => !idSet.has(el.id))
    this.globalVariables = this.globalVariables.filter(
      (v) => !v.boundElementId || !idSet.has(v.boundElementId)
    )
  }

  public addGlobalVariable(item: GlobalVariableItem): void {
    this.globalVariables.unshift(item)
  }

  public updateGlobalVariable(id: string, patch: Partial<GlobalVariableItem>): void {
    const idx = this.globalVariables.findIndex((v) => v.id === id)
    if (idx === -1) return
    const prevName = this.globalVariables[idx].name?.trim()
    this.globalVariables[idx] = {
      ...this.globalVariables[idx],
      ...patch
    }
    const nextName = this.globalVariables[idx].name?.trim()
    // Cascade variable rename into all global & custom data source param references
    if (nextName && nextName !== prevName) {
      const cascadeParams = (params?: DataSourceConfig['params']) => {
        if (!Array.isArray(params)) return
        for (const p of params) {
          if (
            p.source === 'variable' &&
            (p.variableId === id || (prevName && p.variableName === prevName))
          ) {
            p.variableId = id
            p.variableName = nextName
          }
        }
      }
      for (const src of this.globalDataSources) {
        cascadeParams(src.params)
      }
      for (const el of this.elements) {
        cascadeParams(el.dataBinding?.customSource?.params)
      }
    }
  }

  public removeGlobalVariable(id: string): void {
    this.globalVariables = this.globalVariables.filter((v) => v.id !== id || Boolean(v.locked))
  }

  public upsertBoundVariable(item: GlobalVariableItem): GlobalVariableItem {
    const idx = this.globalVariables.findIndex(
      (v) => v.id === item.id || (item.boundElementId && v.boundElementId === item.boundElementId)
    )
    if (idx !== -1) {
      this.globalVariables[idx] = {
        ...this.globalVariables[idx],
        ...item,
        locked: true
      }
      return this.globalVariables[idx]
    }
    const created: GlobalVariableItem = { ...item, locked: true }
    this.globalVariables.unshift(created)
    return created
  }

  /**
   * Ensures a component-bound locked global variable exists and stays synced
   * (DatePicker / Input / Pagination / RadioGroup / Tabs / ToggleGroup).
   */
  public syncElementBoundVariable(el: AnyElementInstance): string | undefined {
    const spec = this.resolveBoundVariableSpec(el)
    if (!spec) return undefined

    const existing = this.globalVariables.find((v) => v.boundElementId === el.id)
    const varName =
      existing?.name ||
      spec.config.boundVariableName ||
      generateUniqueVariableName(spec.defaultPrefix, this.globalVariables)
    const varId = existing?.id || spec.config.boundVariableId || `${spec.idPrefix}${el.id}`

    const saved = this.upsertBoundVariable({
      id: varId,
      name: varName,
      valueCode: spec.valueCode,
      locked: true,
      boundElementId: el.id,
      boundElementName: el.name,
      color: spec.color
    })
    spec.config.boundVariableId = saved.id
    spec.config.boundVariableName = saved.name
    return saved.name
  }

  private resolveBoundVariableSpec(el: AnyElementInstance): {
    config: { boundVariableId?: string; boundVariableName?: string }
    defaultPrefix: string
    idPrefix: string
    valueCode: string
    color: string
  } | null {
    if (el instanceof DatePickerElement) {
      return {
        config: el.datePickerConfig,
        defaultPrefix: el.datePickerConfig.mode === 'range' ? 'dateRange' : 'dateValue',
        idPrefix: 'gv_dp_',
        valueCode: serializeDatePickerVariableCode(el.datePickerConfig),
        color: '#38bdf8'
      }
    }
    if (el instanceof InputElement) {
      return {
        config: el.inputConfig,
        defaultPrefix: 'inputValue',
        idPrefix: 'gv_in_',
        valueCode: serializeInputVariableCode(el.inputConfig),
        color: '#34d399'
      }
    }
    if (el instanceof PaginationElement) {
      return {
        config: el.paginationConfig,
        defaultPrefix: 'pageNo',
        idPrefix: 'gv_pg_',
        valueCode: serializePaginationVariableCode(el.paginationConfig),
        color: '#a78bfa'
      }
    }
    if (el instanceof RadioGroupElement) {
      return {
        config: el.radioGroupConfig,
        defaultPrefix: 'radioValue',
        idPrefix: 'gv_rg_',
        valueCode: serializeRadioGroupVariableCode(el.radioGroupConfig),
        color: '#f472b6'
      }
    }
    if (el instanceof TabsElement) {
      return {
        config: el.tabsConfig,
        defaultPrefix: 'tabValue',
        idPrefix: 'gv_tb_',
        valueCode: serializeTabsVariableCode(el.tabsConfig),
        color: '#fbbf24'
      }
    }
    if (el instanceof ToggleGroupElement) {
      return {
        config: el.toggleGroupConfig,
        defaultPrefix: 'toggleValues',
        idPrefix: 'gv_tg_',
        valueCode: serializeToggleGroupVariableCode(el.toggleGroupConfig),
        color: '#fb7185'
      }
    }
    return null
  }

  public addGlobalDataSource(source: DataSourceConfig): void {
    this.globalDataSources.unshift(source)
  }

  public updateGlobalDataSource(id: string, updated: Partial<DataSourceConfig>): void {
    const idx = this.globalDataSources.findIndex((s) => s.id === id)
    if (idx !== -1) {
      this.globalDataSources[idx] = {
        ...this.globalDataSources[idx],
        ...updated
      }
    }
  }

  public removeGlobalDataSource(id: string): void {
    this.globalDataSources = this.globalDataSources.filter((s) => s.id !== id)
    for (const el of this.elements) {
      if (el.dataBinding.mode === 'global' && el.dataBinding.globalSourceId === id) {
        el.dataBinding.mode = 'none'
        el.dataBinding.globalSourceId = undefined
      }
    }
  }

  public setGlobalVariableValueByName(name: string, value: unknown): boolean {
    const trimmed = name.trim()
    if (!trimmed) return false
    const idx = this.globalVariables.findIndex((v) => v.name === trimmed)
    let serialized: string
    try {
      serialized = JSON.stringify(value)
      if (serialized === undefined) serialized = 'null'
    } catch {
      serialized = JSON.stringify(String(value))
    }
    if (idx !== -1) {
      this.globalVariables[idx] = {
        ...this.globalVariables[idx],
        valueCode: serialized
      }
      return true
    }
    this.globalVariables.push({
      id: `gv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      valueCode: serialized,
      locked: false,
      color: '#38bdf8'
    })
    return true
  }

  public toConfigJSON(): CanvasConfig {
    return {
      name: this.name,
      width: this.width,
      height: this.height,
      widthUnit: this.widthUnit,
      heightUnit: this.heightUnit,
      fontFamily: this.fontFamily,
      backgroundColor: this.backgroundColor,
      backgroundImage: this.backgroundImage,
      backgroundSize: this.backgroundSize,
      ...(this.backgroundVideo
        ? {
            backgroundVideo: this.backgroundVideo,
            backgroundVideoFit: this.backgroundVideoFit,
            backgroundVideoOpacity: this.backgroundVideoOpacity
          }
        : {}),
      layoutMode: this.layoutMode,
      gridSize: this.gridSize,
      showGrid: this.showGrid,
      ...(this.borderConfig
        ? { borderConfig: JSON.parse(JSON.stringify(this.borderConfig)) }
        : {}),
      globalOption: JSON.parse(JSON.stringify(this.globalOption))
    }
  }
}

export { BaseElement }
