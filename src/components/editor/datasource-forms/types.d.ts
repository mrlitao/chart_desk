/**
 * 数据协议表单组件 Props 类型声明
 */
import type { DataSourceConfig } from '@/types/comm'
import type { GlobalVariableItem } from '@/types/schema'

export interface ProtocolConfigFieldsProps {
  source: DataSourceConfig
  showName?: boolean
  globalVariables?: GlobalVariableItem[]
}
