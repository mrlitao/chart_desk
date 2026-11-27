/**
 * 全局通用类型声明（无需手动 import，全项目可见）
 */

/** 通信连接状态 */
type CommStatus = 'idle' | 'connecting' | 'connected' | 'error' | 'closed'

/** 主题偏好模式 */
type ThemePreference = 'dark' | 'light' | 'auto'

/** 尺寸单位 */
type SizeUnit = 'px' | '%' | 'vw' | 'vh'

/** 通用下拉框选项 */
interface SelectOption {
  label: string
  value: string | number
}

/** 通用选项卡项 */
interface TabItem {
  key: string
  label: string
  badge?: string | number
}

/** 通用下拉菜单项 */
interface DropdownItem {
  key: string
  label: string
  icon?: any
  danger?: boolean
  divider?: boolean
  hidden?: boolean
}
