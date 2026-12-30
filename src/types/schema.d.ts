/**
 * 画布 Schema、元素模型与 ECharts 配置类型声明
 */
import type {
  DataSourceConfig,
  ElementDataBinding
} from './comm'

export type ElementType =
  | 'echarts'
  | 'text'
  | 'svg'
  | 'datav'
  | 'date-picker'
  | 'input'
  | 'pagination'
  | 'radio-group'
  | 'tabs'
  | 'toggle-group'
  | 'table'
  | 'image'
  | 'video'
  | 'iframe'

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

export type MediaObjectFit = 'cover' | 'contain' | 'fill' | 'none'

export interface ElementStyle {
  backgroundColor: string
  backgroundImage: string
  backgroundSize: 'cover' | 'contain' | '100% 100%'
  /** 背景视频地址（支持 URL / Data URL / 本地上传 Object URL） */
  backgroundVideo?: string
  /** 背景视频填充模式（默认 cover） */
  backgroundVideoFit?: 'cover' | 'contain' | 'fill'
  /** 背景视频不透明度（0 ~ 1，默认 1） */
  backgroundVideoOpacity?: number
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

export type DatePickerMode = 'single' | 'range'

export interface DatePickerElementConfig {
  mode: DatePickerMode
  showPresets: boolean
  placeholder: string
  /** 组件视图展示格式（默认 YYYY-MM-DD） */
  displayFormat: string
  /** 值变更输出格式（默认 YYYY-MM-DD，含时间时单日补全 00:00:00，范围补全 [00:00:00, 23:59:59]） */
  valueFormat: string
  /** 当前选中日期（单日为 YYYY-MM-DD，范围为 [begin, end]） */
  value: string | [string, string] | null
  /** 自动绑定的全局变量 ID */
  boundVariableId?: string
  /** 自动绑定的全局变量名 */
  boundVariableName?: string
  /** 是否继承图纸全局主题（默认 true） */
  inheritGlobalTheme?: boolean
  /** 文本颜色（关闭继承全局主题时生效） */
  textColor?: string
  /** 字号 (px) */
  fontSize?: number
}

export type ControlOptionValue = string | number | boolean

export interface ControlOptionItem {
  label: string
  value: ControlOptionValue
  [key: string]: unknown
}

export interface BaseBoundControlConfig {
  /** 自动绑定的全局变量 ID */
  boundVariableId?: string
  /** 自动绑定的全局变量名 */
  boundVariableName?: string
  /** 是否继承图纸全局主题（默认 true） */
  inheritGlobalTheme?: boolean
  /** 文本颜色（关闭继承全局主题时生效） */
  textColor?: string
  /** 字号 (px) */
  fontSize?: number
}

export interface InputElementConfig extends BaseBoundControlConfig {
  inputType: 'text' | 'number'
  placeholder: string
  value: string | number
}

export interface PaginationElementConfig extends BaseBoundControlConfig {
  currentPage: number
  total: number
  pageSize: number
  siblingCount?: number
}

export interface RadioGroupElementConfig extends BaseBoundControlConfig {
  options: ControlOptionItem[]
  direction: 'horizontal' | 'vertical'
  value: ControlOptionValue
}

export interface TabsElementConfig extends BaseBoundControlConfig {
  options: ControlOptionItem[]
  value: ControlOptionValue
}

export interface ToggleGroupElementConfig extends BaseBoundControlConfig {
  options: ControlOptionItem[]
  value: ControlOptionValue[]
  variant?: 'default' | 'outline'
}

export interface TableColumnItem {
  key: string
  title: string
  width?: string
  align?: 'left' | 'center' | 'right'
}

export type TableScrollMode = 'none' | 'smooth' | 'step'
export type TableCellBorderMode = 'none' | 'horizontal' | 'grid'

export interface TableElementConfig extends BaseBoundControlConfig {
  columns: TableColumnItem[]
  rows: Record<string, unknown>[]
  fixedHeader: boolean
  striped: boolean
  stripeColor?: string
  cellBorderMode: TableCellBorderMode
  cellBorderStyle: 'solid' | 'dashed'
  cellBorderColor?: string
  headBgColor?: string
  headTextColor?: string
  headFontSize?: number
  headBold?: boolean
  rowHeight?: number
  scrollMode: TableScrollMode
  /** 缓慢滚动速度 (px/s) */
  scrollSpeed: number
  /** 单行滑动间隔 (ms) */
  scrollIntervalMs: number
  pauseOnHover: boolean
}

export interface ImageElementConfig {
  /** 图片地址（支持 URL 或本地上传 Data URL） */
  src: string
  /** 替代文本 */
  alt?: string
  /** 缩放填充模式 */
  fit: MediaObjectFit
}

export interface VideoElementConfig {
  /** 视频地址（支持 URL / Data URL / 本地上传 Object URL） */
  src: string
  /** 封面图 URL（可选） */
  poster?: string
  /** 缩放填充模式 */
  fit: 'cover' | 'contain' | 'fill'
  autoplay: boolean
  loop: boolean
  muted: boolean
  controls: boolean
  playbackRate?: number
}

export interface IframeElementConfig {
  /** 外部网页 / 地图 URL */
  src: string
  /** iframe title 描述 */
  title?: string
  /** 可选 HTML sandbox 属性 */
  sandbox?: string
  /** 是否允许全屏 */
  allowFullscreen?: boolean
  /** 是否开启 postMessage Bridge 双向通信 */
  enableBridge?: boolean
  /** Bridge 通道标识（默认 chart-desk-bridge） */
  bridgeChannel?: string
  /** postMessage 目标源（默认 *，生产建议填写具体 origin） */
  bridgeTargetOrigin?: string
  /** 全局变量变化时是否自动推送给 iframe */
  bridgeSyncVariables?: boolean
  /** 收到 iframe 消息时的 JS 处理回调 (message, context, vars) => void */
  bridgeMessageHandlerCode?: string
}

export type ChartEventName =
  | 'click'
  | 'dblclick'
  | 'mouseover'
  | 'mouseout'
  | 'mousedown'
  | 'mouseup'
  | 'legendselectchanged'
  | 'datazoom'
  | 'pieselectchanged'
  | 'selectchanged'

export interface ChartEventBinding {
  id: string
  eventName: ChartEventName
  enabled: boolean
  /** 可选 ECharts 事件过滤 query（如 'series'、'series.bar'、'xAxis'） */
  query?: string
  /** JS 事件回调体，可用参数：params, context, vars */
  handlerCode: string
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
  events?: ChartEventBinding[]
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

export interface DatePickerElementSchema extends BaseElementSchema {
  type: 'date-picker'
  datePickerConfig: DatePickerElementConfig
}

export interface InputElementSchema extends BaseElementSchema {
  type: 'input'
  inputConfig: InputElementConfig
}

export interface PaginationElementSchema extends BaseElementSchema {
  type: 'pagination'
  paginationConfig: PaginationElementConfig
}

export interface RadioGroupElementSchema extends BaseElementSchema {
  type: 'radio-group'
  radioGroupConfig: RadioGroupElementConfig
}

export interface TabsElementSchema extends BaseElementSchema {
  type: 'tabs'
  tabsConfig: TabsElementConfig
}

export interface ToggleGroupElementSchema extends BaseElementSchema {
  type: 'toggle-group'
  toggleGroupConfig: ToggleGroupElementConfig
}

export interface TableElementSchema extends BaseElementSchema {
  type: 'table'
  tableConfig: TableElementConfig
}

export interface ImageElementSchema extends BaseElementSchema {
  type: 'image'
  imageConfig: ImageElementConfig
}

export interface VideoElementSchema extends BaseElementSchema {
  type: 'video'
  videoConfig: VideoElementConfig
}

export interface IframeElementSchema extends BaseElementSchema {
  type: 'iframe'
  iframeConfig: IframeElementConfig
}

export type AnyElementSchema =
  | ChartElementSchema
  | TextElementSchema
  | SvgElementSchema
  | DataVElementSchema
  | DatePickerElementSchema
  | InputElementSchema
  | PaginationElementSchema
  | RadioGroupElementSchema
  | TabsElementSchema
  | ToggleGroupElementSchema
  | TableElementSchema
  | ImageElementSchema
  | VideoElementSchema
  | IframeElementSchema

export interface GlobalVariableItem {
  id: string
  /** 合法 JS 标识符名称（如 option、dateRange、tenantId） */
  name: string
  /** JS 变量值源码（支持基础类型、Array、Object、Function） */
  valueCode: string
  /** 是否为组件固定绑定变量（锁定：不可在全局变量面板编辑或删除） */
  locked?: boolean
  /** 绑定的画布元素 ID */
  boundElementId?: string
  /** 绑定的画布元素名称 */
  boundElementName?: string
  /** 视觉色块标识色 */
  color?: string
}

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
  /** 图纸背景视频地址（支持 URL / Data URL / 本地上传 Object URL） */
  backgroundVideo?: string
  /** 图纸背景视频填充模式（默认 cover） */
  backgroundVideoFit?: 'cover' | 'contain' | 'fill'
  /** 图纸背景视频不透明度（0 ~ 1，默认 1） */
  backgroundVideoOpacity?: number
  layoutMode: CanvasLayoutMode
  gridSize: number
  showGrid: boolean
  borderConfig?: ContainerBorderConfig
  globalOption: EChartsOptionRecord
  /** @deprecated 已迁移至顶层 ChartDeskSchema.globalDataSources，仅保留用于兼容旧版 JSON 导入 */
  globalDataSources?: DataSourceConfig[]
  /** @deprecated 已迁移至顶层 ChartDeskSchema.globalVariables，仅保留用于兼容旧版 JSON 导入 */
  globalVariables?: GlobalVariableItem[]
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
  datePickerConfig?: DatePickerElementConfig
  inputConfig?: InputElementConfig
  paginationConfig?: PaginationElementConfig
  radioGroupConfig?: RadioGroupElementConfig
  tabsConfig?: TabsElementConfig
  toggleGroupConfig?: ToggleGroupElementConfig
  tableConfig?: TableElementConfig
  imageConfig?: ImageElementConfig
  videoConfig?: VideoElementConfig
  iframeConfig?: IframeElementConfig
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
  globalDataSources: DataSourceConfig[]
  globalVariables: GlobalVariableItem[]
  elements: AnyElementSchema[]
}
