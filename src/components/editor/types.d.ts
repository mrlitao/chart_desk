/**
 * 编辑器核心视图组件 Props 与交互类型声明
 */
import type { ChartDeskEngine } from '@/core/engine/ChartDeskEngine'
import type { ChartDeskSchema } from '@/types/schema'

export type PointerToolMode = 'select' | 'hand'

export type ResizeDir = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'

export interface ChartEditorProps {
  engine?: ChartDeskEngine
  initialSchema?: ChartDeskSchema
  showRoutePreviewButton?: boolean
}

export interface CenterCanvasProps {
  engine: ChartDeskEngine
}

export interface LeftPresetPanelProps {
  engine: ChartDeskEngine
  width?: number
}

export interface RightInspectorProps {
  engine: ChartDeskEngine
  width?: number
}

export interface AlignmentButtonGroupProps {
  mode: 'canvas' | 'selection'
  showDistribute?: boolean
  showMatchSize?: boolean
  canDistribute?: boolean
  tooltipPlacement?: 'top' | 'bottom'
}
