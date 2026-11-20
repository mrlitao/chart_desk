/**
 * ECharts Option 表单子组件 Props 类型声明
 */
import type { EChartsOptionRecord, SeriesItemStyleConfig } from '@/types/schema'

export interface EChartsOptionEditorProps {
  option: EChartsOptionRecord
  globalOption?: EChartsOptionRecord
  mode: 'global' | 'instance'
  inheritGlobal?: boolean
}

export interface SeriesItemEditorProps {
  seriesItem: Record<string, any>
  index: number
}

export interface SeriesItemStyleEditorProps {
  modelValue?: SeriesItemStyleConfig
  seriesIndex: number
}

export interface AxisConfigEditorProps {
  axisType: 'xAxis' | 'yAxis'
  option: Record<string, any>
  globalOption?: Record<string, any>
  inheritGlobal?: boolean
}
