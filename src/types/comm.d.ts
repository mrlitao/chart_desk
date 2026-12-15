/**
 * 多协议数据通信与 Hooks 会话类型声明（HTTP / SSE / MQTT / WebSocket）
 */

export type DataProtocol = 'http' | 'sse' | 'mqtt' | 'ws'

export type DataBindingMode = 'none' | 'global' | 'custom'

export type DataRequestStatus = CommStatus

export type ConnectorStatus = CommStatus

export type DataListener = (payload: unknown, sourceId: string) => void

export interface HttpProtocolConfig {
  url: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  headers: Record<string, string>
  body?: string
  /** 轮询间隔（毫秒），0 或不传表示单次请求 */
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

export interface WsProtocolConfig {
  /** WebSocket 服务端地址 (ws:// 或 wss://，支持 mock://) */
  url: string
  /** 可选子协议（多个用逗号分隔） */
  protocols?: string
  /** 连接成功后自动发送的订阅/鉴权消息（JSON 或文本） */
  sendMessage?: string
  /** 心跳间隔（毫秒），0 表示不开启，开启时 >= 1000ms */
  heartbeatInterval?: number
  /** 心跳发送内容，默认 "ping" */
  heartbeatMessage?: string
  /** 断线自动重连间隔（毫秒），0 表示不自动重连，开启时 >= 500ms */
  retryInterval?: number
}

export type DataSourceParamSource = 'static' | 'variable'

export type DataSourceParamLocation = 'query' | 'body' | 'topic'

export type DataSourceBodyType = 'json' | 'form-data' | 'x-www-form-urlencoded'

export type DataSourceStaticValueType = 'string' | 'number' | 'boolean' | 'json'

export interface DataSourceParamItem {
  id: string
  /** 参数字段名 */
  key: string
  /** 参数来源：静态值 | 全局变量（含静态全局变量与日期选择组件绑定变量） */
  source: DataSourceParamSource
  /** 传参位置：query（URL查询参数）| body（JSON请求体）| topic（MQTT主题占位符） */
  location: DataSourceParamLocation
  /** 静态值类型 */
  staticType?: DataSourceStaticValueType
  /** 静态值文本 */
  staticValue?: string
  /** 绑定的全局变量 ID（用于重命名级联追踪） */
  variableId?: string
  /** 绑定的全局变量名 */
  variableName?: string
}

export interface DataSourceConfig {
  id: string
  name: string
  protocol: DataProtocol
  enabled: boolean
  /** 请求时是否激活全屏 Loading 遮罩，默认 false */
  loading?: boolean
  http?: HttpProtocolConfig
  sse?: SseProtocolConfig
  mqtt?: MqttProtocolConfig
  ws?: WsProtocolConfig
  /** 请求传参列表（支持静态参数与全局变量/日期组件绑定变量） */
  params?: DataSourceParamItem[]
  /** Body 传参格式（仅支持请求体的方法生效）：json | form-data | x-www-form-urlencoded */
  bodyType?: DataSourceBodyType
  /** 可选原始 JSON Body 模板（当 bodyType 为 json 时与结构化 Body 参数合并） */
  rawBodyJson?: string
  /** 可选离线回退 JSON 负载 */
  mockDataJson?: string
}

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

export interface ElementDataBinding {
  mode: DataBindingMode
  /** 绑定全局数据源时的协议 ID */
  globalSourceId?: string
  /** 独立数据源配置 */
  customSource?: DataSourceConfig
  /** 数据填充回调函数体：(data, option) => EChartsOptionRecord | string */
  callbackCode: string
}

export interface HttpSessionOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  headers?: Record<string, string>
  body?: BodyInit
  contentType?: string
  interval?: number
  loading?: boolean
  onData: (data: unknown) => void
  onStatus?: (status: CommStatus, message?: string) => void
}

export interface HttpSession {
  start: () => void
  stop: () => void
  fetchOnce: () => Promise<void>
  isRunning: () => boolean
}

export interface SseSessionOptions {
  url: string
  method?: 'GET' | 'POST'
  headers?: Record<string, string>
  body?: BodyInit
  contentType?: string
  openWhenHidden?: boolean
  retryDelay?: number
  onMessage: (data: string, event?: string) => void
  onStatus?: (status: CommStatus, message?: string) => void
}

export interface SseSession {
  start: () => void
  stop: () => void
  isRunning: () => boolean
}

export interface MqttSessionOptions {
  brokerUrl: string
  topic: string
  clientId?: string
  username?: string
  password?: string
  qos?: 0 | 1 | 2
  reconnectPeriod?: number
  onMessage: (data: string, topic: string) => void
  onStatus?: (status: CommStatus, message?: string) => void
}

export interface MqttSession {
  start: () => void
  stop: () => void
  isRunning: () => boolean
}

export interface WsSessionOptions {
  url: string
  protocols?: string | string[]
  sendMessage?: string
  heartbeatInterval?: number
  heartbeatMessage?: string
  retryDelay?: number
  onMessage: (data: string) => void
  onStatus?: (status: CommStatus, message?: string) => void
}

export interface WsSession {
  start: () => void
  stop: () => void
  send: (payload: string) => boolean
  isRunning: () => boolean
}
