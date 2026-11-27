import type {
  AnyElementSchema,
  CanvasConfig,
  CanvasLayoutMode,
  ContainerBorderConfig,
  DataSourceConfig,
  EChartsOptionRecord
} from '../types/schema'
import { createDefaultGlobalOption } from '../option/defaultGlobalOption'
import { DEFAULT_FONT_FAMILY } from '../presets/fontPresets'
import { BaseElement } from '../elements/BaseElement'
import { ChartElement } from '../elements/ChartElement'
import { TextElement } from '../elements/TextElement'
import { SvgElement } from '../elements/SvgElement'
import { DataVElement } from '../elements/DataVElement'

export type AnyElementInstance = ChartElement | TextElement | SvgElement | DataVElement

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
  public elements: AnyElementInstance[]

  constructor(config?: Partial<CanvasConfig>, elements: AnyElementSchema[] = []) {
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
    this.globalDataSources = config?.globalDataSources
      ? JSON.parse(JSON.stringify(config.globalDataSources))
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
      globalOption: JSON.parse(JSON.stringify(this.globalOption)),
      globalDataSources: JSON.parse(JSON.stringify(this.globalDataSources))
    }
  }
}

export { BaseElement }
