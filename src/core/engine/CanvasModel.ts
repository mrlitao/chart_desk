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
import { generateUniqueVariableName } from './GlobalVariableRuntime'

export type AnyElementInstance =
  | ChartElement
  | TextElement
  | SvgElement
  | DataVElement
  | DatePickerElement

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
    this.width = config?.width ?? 100
    this.height = config?.height ?? 100
    this.widthUnit = config?.widthUnit ?? 'vw'
    this.heightUnit = config?.heightUnit ?? 'vh'
    this.fontFamily = config?.fontFamily ?? DEFAULT_FONT_FAMILY
    this.backgroundColor = config?.backgroundColor ?? '#09090b'
    this.backgroundImage = config?.backgroundImage ?? ''
    this.backgroundSize = config?.backgroundSize ?? 'cover'
    this.layoutMode = config?.layoutMode ?? 'grid'
    this.gridSize = config?.gridSize ?? 30
    this.showGrid = config?.showGrid ?? true
    this.borderConfig = config?.borderConfig
      ? JSON.parse(JSON.stringify(config.borderConfig))
      : undefined
    this.globalOption = config?.globalOption
      ? JSON.parse(JSON.stringify(config.globalOption))
      : createDefaultGlobalOption()
    if (
      this.globalOption.grid &&
      typeof this.globalOption.grid === 'object' &&
      !Array.isArray(this.globalOption.grid)
    ) {
      this.globalOption.grid = [this.globalOption.grid]
    }
    if (!this.globalOption.textStyle) {
      this.globalOption.textStyle = {}
    }
    if (!this.globalOption.textStyle.fontFamily) {
      this.globalOption.textStyle.fontFamily = this.fontFamily
    }
    const resolvedDataSources = globalDataSources ?? config?.globalDataSources
    this.globalDataSources = Array.isArray(resolvedDataSources)
      ? JSON.parse(JSON.stringify(resolvedDataSources))
      : []
    const resolvedVariables = globalVariables ?? config?.globalVariables
    this.globalVariables = Array.isArray(resolvedVariables)
      ? JSON.parse(JSON.stringify(resolvedVariables))
      : []
    this.elements = elements.map((el) => CanvasModel.instantiateElement(el))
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
      for (const src of this.globalDataSources) {
        if (!Array.isArray(src.params)) continue
        for (const p of src.params) {
          if (
            p.source === 'variable' &&
            (p.variableId === id || (prevName && p.variableName === prevName))
          ) {
            p.variableId = id
            p.variableName = nextName
          }
        }
      }
      for (const el of this.elements) {
        const customParams = el.dataBinding?.customSource?.params
        if (!Array.isArray(customParams)) continue
        for (const p of customParams) {
          if (
            p.source === 'variable' &&
            (p.variableId === id || (prevName && p.variableName === prevName))
          ) {
            p.variableId = id
            p.variableName = nextName
          }
        }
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
   * (e.g., DatePickerElement auto-creates and updates its locked global variable).
   */
  public syncElementBoundVariable(el: AnyElementInstance): string | undefined {
    if (!(el instanceof DatePickerElement)) return undefined
    const cfg = el.datePickerConfig
    const existing = this.globalVariables.find((v) => v.boundElementId === el.id)
    const varName =
      existing?.name ||
      cfg.boundVariableName ||
      generateUniqueVariableName(
        cfg.mode === 'range' ? 'dateRange' : 'dateValue',
        this.globalVariables
      )
    const varId = existing?.id || cfg.boundVariableId || `gv_dp_${el.id}`
    const valueCode = serializeDatePickerVariableCode(cfg)

    const saved = this.upsertBoundVariable({
      id: varId,
      name: varName,
      valueCode,
      locked: true,
      boundElementId: el.id,
      boundElementName: el.name,
      color: '#38bdf8'
    })
    cfg.boundVariableId = saved.id
    cfg.boundVariableName = saved.name
    return saved.name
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
