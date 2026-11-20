export type ElementType = 'echarts' | 'text' | 'svg' | 'datav'

export type DataProtocol = 'http' | 'sse' | 'mqtt'

export type CanvasLayoutMode = 'free' | 'grid'

export type ElementLayoutMode = 'free' | 'flex-center' | 'flex-between' | 'grid'

export type SizeUnit = 'px' | '%' | 'vw' | 'vh'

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

/**
 * Strongly-typed configuration for ECharts `series[].itemStyle`.
 * Includes standard ECharts >= 5.4.0 styling properties plus serializable callback code.
 */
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
  /** Serializable JS callback body or function `(itemData, itemIndex) => string | itemStyle` */
  __customStyleCode?: string
}

export interface HttpProtocolConfig {
  url: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  headers: Record<string, string>
  body?: string
  /** Polling interval in milliseconds. 0 or undefined means fetch once. */
  interval?: number
}

export interface SseProtocolConfig {
  url: string
  method?: 'GET' | 'POST'
  headers?: Record<string, string>
  body?: string
  eventName?: string
  retryInterval?: number
}

export interface MqttProtocolConfig {
  brokerUrl: string
  topic: string
  clientId?: string
  username?: string
  password?: string
  qos?: 0 | 1 | 2
}

export interface DataSourceConfig {
  id: string
  name: string
  protocol: DataProtocol
  enabled: boolean
  /** Whether to show fullscreen loading mask during request (default false) */
  loading?: boolean
  http?: HttpProtocolConfig
  sse?: SseProtocolConfig
  mqtt?: MqttProtocolConfig
  /** Optional mock JSON payload used for testing or fallback when offline */
  mockDataJson?: string
}

export type DataRequestStatus = 'idle' | 'connecting' | 'connected' | 'error' | 'closed'

export interface DataSourceRuntimeStatus {
  id: string
  name: string
  protocol: DataProtocol
  status: DataRequestStatus
  requestCount: number
  successCount: number
  errorCount: number
  lastRequestAt?: string
  lastError?: string | null
}

export interface GlobalDataRequestStats {
  /** 已配置的协议总数量 */
  totalSources: number
  /** 正在自动运行/正在发送或已连接的协议数量 */
  runningCount: number
  /** 请求发送异常的协议数量 */
  errorCount: number
  /** 空闲或未启用的协议数量 */
  idleCount: number
  sources: DataSourceRuntimeStatus[]
}

export type DataBindingMode = 'none' | 'global' | 'custom'

export interface ElementDataBinding {
  mode: DataBindingMode
  /** Selected ID from CanvasConfig.globalDataSources when mode === 'global' */
  globalSourceId?: string
  /** Standalone protocol configuration when mode === 'custom' */
  customSource?: DataSourceConfig
  /**
   * JavaScript callback body executed when data arrives.
   * Signature: (data, option) => EChartsOptionRecord | string
   */
  callbackCode: string
}

export interface ElementFrame {
  x: number
  y: number
  width: number
  height: number
  widthUnit?: SizeUnit
  heightUnit?: SizeUnit
  zIndex: number
  rotation: number
  locked: boolean
  visible: boolean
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
}

export type TextGradientType = 'linear' | 'mirror' | 'radial' | 'conic'

export interface TextGradientStop {
  color: string
  offset: number // 0 ~ 100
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
  /** Gradient text configuration (-webkit-background-clip: text) */
  enableGradient?: boolean
  gradientType?: TextGradientType
  gradientAngle?: number
  gradientPresetKey?: string
  gradientStops?: TextGradientStop[]
  /** DateTime clock configuration */
  isDateTime?: boolean
  dateTimeFormat?: string
  refreshInterval?: number
  prefixText?: string
  suffixText?: string
}

export interface SvgElementConfig {
  iconKey: string
  svgContent: string
  strokeColor: string
  fillColor: string
  strokeWidth: number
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

export interface ChartElementSchema extends BaseElementSchema {
  type: 'echarts'
  /** Local ECharts option that inherits from CanvasConfig.globalOption */
  option: EChartsOptionRecord
  /** Whether to inherit global ECharts option (true by default) */
  inheritGlobalOption: boolean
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
  /** Global ECharts option shared across all ChartElements by default */
  globalOption: EChartsOptionRecord
  /** Optional array of global data sources (HTTP / SSE / MQTT) */
  globalDataSources: DataSourceConfig[]
}

export interface ChartDeskSavePayload {
  /** Final JSON description of the drawing */
  schema: ChartDeskSchema
  /** PNG data URL thumbnail of the drawing area (transparent where canvas is transparent) */
  thumbnail: string
  /** Same thumbnail as a Blob for direct upload */
  thumbnailBlob: Blob | null
}

export interface ChartDeskSchema {
  version: string
  updatedAt: string
  canvas: CanvasConfig
  elements: AnyElementSchema[]
  /** Aggregated request & status statistics across all global data sources */
  dataSourceStats?: GlobalDataRequestStats
}
