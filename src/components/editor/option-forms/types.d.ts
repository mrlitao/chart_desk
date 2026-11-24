/**
 * ECharts Option 表单子组件 Props 类型声明
 */
import type {
  EChartsOptionRecord,
  EChartsRendererType,
  EChartsSetOptionOpts,
  SeriesItemStyleConfig,
  SeriesLabelConfig,
  SeriesLabelLayoutConfig,
  SeriesLabelLineConfig,
  SeriesLineStyleConfig
} from '@/types/schema'

export interface EChartsOptionEditorProps {
  option: EChartsOptionRecord
  globalOption?: EChartsOptionRecord
  mode: 'global' | 'instance'
  inheritGlobal?: boolean
  renderer?: EChartsRendererType
  setOptionOpts?: EChartsSetOptionOpts
}

export interface SeriesItemEditorProps {
  seriesItem: Record<string, any>
  index: number
}

export interface SeriesItemStyleEditorProps {
  modelValue?: SeriesItemStyleConfig
  seriesIndex: number
}

export interface SeriesLabelEditorProps {
  modelValue?: SeriesLabelConfig
  seriesIndex: number
}

export interface SeriesLineStyleEditorProps {
  modelValue?: SeriesLineStyleConfig
  seriesIndex: number
  showCurveness?: boolean
  title?: string
}

export interface SeriesLabelLineEditorProps {
  modelValue?: SeriesLabelLineConfig
  seriesIndex: number
}

export interface SeriesLabelLayoutEditorProps {
  modelValue?: SeriesLabelLayoutConfig
  seriesIndex: number
}

export interface AxisConfigEditorProps {
  axisType: 'xAxis' | 'yAxis'
  option: Record<string, any>
  globalOption?: Record<string, any>
  inheritGlobal?: boolean
}

export interface OptionSectionProps {
  /** 分组唯一标识，用于右侧快速定位导航 */
  groupKey: string
  /** 分组标题 */
  title: string
  /** 是否展开 */
  open: boolean
  /** 右侧可选徽标文本 */
  badge?: string
  /** 徽标样式变体 */
  badgeVariant?: 'default' | 'secondary' | 'outline' | 'destructive'
  /** 内容区额外 class */
  bodyClass?: string
}
