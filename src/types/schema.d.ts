/**
 * 画布 Schema、元素模型与 ECharts 配置类型声明
 */
import type {
  DataSourceConfig,
  ElementDataBinding,
  GlobalDataRequestStats
} from './comm'

export type ElementType = 'echarts' | 'text' | 'svg' | 'datav'

export type CanvasLayoutMode = 'free' | 'grid'

export type ElementLayoutMode = 'free' | 'flex-center' | 'flex-between' | 'grid'

export type SelectionStateType = 'canvas' | 'single' | 'multi'

export type AlignDirection =
  | 'left'
  | 'center-horizontal'
  | 'right'
  | 'top'
  | 'center-vertical'
  | 'bottom'

export type DistributeDirection = 'horizontal' | 'vertical'

export type MatchSizeDirection = 'width' | 'height' | 'both'

export type EChartsOptionRecord = Record<string, any>

export interface SeriesLabelConfig {
  show?: boolean
  position?: string
  distance?: number
  rotate?: number | 'radial' | 'tangential'
  offset?: [number, number]
  formatter?: string
  color?: string
  fontStyle?: 'normal' | 'italic' | 'oblique'
  fontWeight?: 'normal' | 'bold' | 'bolder' | 'lighter' | string | number
  fontSize?: number
  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
  borderRadius?: number
  padding?: number | number[]
  [key: string]: any
}

export interface SeriesLineStyleConfig {
  color?: string
  width?: number
  type?: 'solid' | 'dashed' | 'dotted' | number | number[]
  dashOffset?: number
  cap?: 'butt' | 'round' | 'square'
  join?: 'bevel' | 'round' | 'miter'
  miterLimit?: number
  opacity?: number
  curveness?: number
  shadowBlur?: number
  shadowColor?: string
  shadowOffsetX?: number
  shadowOffsetY?: number
  [key: string]: any
}

export interface SeriesLabelLineConfig {
  show?: boolean
  showAbove?: boolean
  length?: number
  length2?: number
  smooth?: boolean | number
  minTurnAngle?: number
  maxSurfaceAngle?: number
  lineStyle?: SeriesLineStyleConfig
  [key: string]: any
}

export interface SeriesLabelLayoutConfig {
  hideOverlap?: boolean
  moveOverlap?: 'shiftX' | 'shiftY'
  x?: number | string
  y?: number | string
  dx?: number
  dy?: number
  rotate?: number
  width?: number
  height?: number
  align?: 'left' | 'center' | 'right'
  verticalAlign?: 'top' | 'middle' | 'bottom'
  fontSize?: number
  draggable?: boolean
  [key: string]: any
}

export interface SeriesItemStyleConfig {
  color?: string
  borderColor?: string
  borderWidth?: number
  borderType?: 'solid' | 'dashed' | 'dotted'
  borderRadius?: number | number[]
  opacity?: number
  shadowBlur?: number
  shadowColor?: string
  shadowOffsetX?: number
  shadowOffsetY?: number
  /** 可序列化的自定义样式回调 `(itemData, itemIndex) => string | itemStyle` */
  __customStyleCode?: string
}

export interface ElementFrame {
  x: number
  y: number
  xUnit?: SizeUnit
  yUnit?: SizeUnit
  width: number
  height: number
  widthUnit?: SizeUnit
  heightUnit?: SizeUnit
  zIndex: number
  rotation: number
  locked: boolean
  visible: boolean
}

export interface ContainerBorderConfig {
  /** 选中的 DataV 边框变体（如 'border-box-1' | 'border-box-2' | 'border-box-8' | 'border-box-11' | 'border-box-12'），为空或 undefined 表示未启用边框 */
  variant?: string
  /** 上内间距 (px) */
  paddingTop: number
  /** 右内间距 (px) */
  paddingRight: number
  /** 下内间距 (px) */
  paddingBottom: number
  /** 左内间距 (px) */
  paddingLeft: number
  /** 主色调 */
  primaryColor: string
  /** 副色调 / 流光色 */
  secondaryColor: string
  /** 内部填充底色 */
  backgroundColor: string
  /** 顶部标题文字 (border-box-11) */
  title?: string
  /** 标题牌宽度 (border-box-11) */
  titleWidth?: number
  /** 标题字号 (border-box-11) */
  fontSize?: number
  /** 标题文字颜色 (border-box-11) */
  textColor?: string
  /** 动效周期 (秒) */
  duration?: number
  /** 反向扫描 (border-box-8) */
  reverse?: boolean
}

export interface ElementStyle {
  backgroundColor: string
  backgroundImage: string
  backgroundSize: 'cover' | 'contain' | '100% 100%'
  borderRadius: number
  borderWidth: number
  borderColor: string
  padding: number
  opacity: number
  layoutMode: ElementLayoutMode
  borderConfig?: ContainerBorderConfig
}

export type TextGradientType = 'linear' | 'mirror' | 'radial' | 'conic'

export interface TextGradientStop {
  color: string
  offset: number
}

export interface TextGradientPreset {
  key: string
  name: string
  type: TextGradientType
  angle: number
  stops: TextGradientStop[]
}

export interface TextElementConfig {
  content: string
  fontFamily?: string
  fontSize: number
  fontWeight: 'normal' | '500' | '600' | 'bold'
  color: string
  textAlign: 'left' | 'center' | 'right'
  letterSpacing: number
  lineHeight: number
  enableGradient?: boolean
  gradientType?: TextGradientType
  gradientAngle?: number
  gradientPresetKey?: string
  gradientStops?: TextGradientStop[]
  isDateTime?: boolean
  dateTimeFormat?: string
  refreshInterval?: number
  prefixText?: string
  suffixText?: string
}

export interface SvgElementConfig {
  iconKey?: string
  svgContent: string
  strokeColor: string
  fillColor: string
  strokeWidth?: number
}

export type DataVCategoryType = 'border' | 'decoration' | 'button'

export interface DataVElementConfig {
  datavType: DataVCategoryType
  variant: string
  primaryColor: string
  secondaryColor: string
  backgroundColor: string
  textColor?: string
  title?: string
  titleWidth?: number
  fontSize?: number
  duration?: number
  reverse?: boolean
}

export interface BaseElementSchema {
  id: string
  name: string
  type: ElementType
  presetKey: string
  frame: ElementFrame
  style: ElementStyle
  dataBinding: ElementDataBinding
}

export type EChartsRendererType = 'canvas' | 'svg'

export interface EChartsSetOptionOpts {
  notMerge?: boolean
  replaceMerge?: string | string[]
  lazyUpdate?: boolean
}

export interface ChartElementSchema extends BaseElementSchema {
  type: 'echarts'
  option: EChartsOptionRecord
  inheritGlobalOption: boolean
  renderer?: EChartsRendererType
  setOptionOpts?: EChartsSetOptionOpts
}

export interface TextElementSchema extends BaseElementSchema {
  type: 'text'
  textConfig: TextElementConfig
}

export interface SvgElementSchema extends BaseElementSchema {
  type: 'svg'
  svgConfig: SvgElementConfig
}

export interface DataVElementSchema extends BaseElementSchema {
  type: 'datav'
  datavConfig: DataVElementConfig
}

export type AnyElementSchema =
  | ChartElementSchema
  | TextElementSchema
  | SvgElementSchema
  | DataVElementSchema

export interface CanvasConfig {
  name: string
  width: number
  height: number
  widthUnit?: SizeUnit
  heightUnit?: SizeUnit
  fontFamily?: string
  backgroundColor: string
  backgroundImage: string
  backgroundSize: 'cover' | 'contain' | '100% 100%'
  layoutMode: CanvasLayoutMode
  gridSize: number
  showGrid: boolean
  borderConfig?: ContainerBorderConfig
  globalOption: EChartsOptionRecord
  globalDataSources: DataSourceConfig[]
}

export interface ChartDeskSavePayload {
  schema: ChartDeskSchema
  thumbnail: string
  thumbnailBlob: Blob | null
}

export interface UnitResolveContext {
  canvasWidthPx: number
  canvasHeightPx: number
  viewportWidthPx: number
  viewportHeightPx: number
}

export interface FontPresetOption {
  label: string
  value: string
  description: string
}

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

export interface EChartsThemeStylePreset {
  key: string
  name: string
  description: string
  backgroundColor: string
  textColor: string
  subtextColor: string
  axisLineColor: string
  splitLineColor: string
  colors: string[]
}

export interface ChartDeskSchema {
  version: string
  updatedAt: string
  canvas: CanvasConfig
  elements: AnyElementSchema[]
  dataSourceStats?: GlobalDataRequestStats
}
