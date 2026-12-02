/**
 * 画布预览与节点渲染组件 Props 类型声明
 */
import type { ChartDeskSchema, EChartsOptionRecord, GlobalVariableItem } from '@/types/schema'
import type { AnyElementInstance } from '@/core/engine/CanvasModel'
import type { DataSourceManager } from '@/core/datasource/DataSourceManager'

export interface ChartRendererProps {
  schema: ChartDeskSchema | string
  autoFit?: boolean
}

export interface ElementNodeViewProps {
  element: AnyElementInstance
  globalOption: EChartsOptionRecord
  globalFontFamily?: string
  globalVariables?: GlobalVariableItem[]
  dataSources: DataSourceManager
  interactive?: boolean
}
