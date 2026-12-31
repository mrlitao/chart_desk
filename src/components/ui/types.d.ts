/**
 * UI 基础组件 Props 类型声明
 */
import type { Component } from 'vue'

export interface SvgIconProps {
  /** 图标组件（如 lucide-vue-next 或自定义 Vue SVG 组件） */
  icon?: Component
  /** 字体图标类名（如 iconfont icon-xxx） */
  iconClass?: string
  /** 原始 SVG 字符串 */
  svg?: string
  /** 图标尺寸，默认 1em（自动继承父级 font-size） */
  size?: number | string
  /** 图标主色（设置 CSS color） */
  color?: string
  /** 覆盖填充色（fill） */
  fill?: string
  /** 覆盖描边色（stroke） */
  stroke?: string
  /** 覆盖描边宽度（strokeWidth） */
  strokeWidth?: number | string
  /** 是否开启旋转动画 */
  spin?: boolean
  /** 辅助 title */
  title?: string
  class?: string
}

export interface BadgeProps {
  variant?: 'default' | 'secondary' | 'outline' | 'destructive'
  class?: string
}

export interface ButtonProps {
  variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive'
  size?: 'default' | 'sm' | 'xs' | 'icon'
  disabled?: boolean
  active?: boolean
  type?: 'button' | 'submit' | 'reset'
  class?: string
}

export interface ColorPickerProps {
  modelValue?: string
  placeholder?: string
}

export interface DialogProps {
  open: boolean
  title: string
  description?: string
  maxWidthClass?: string
  closeOnBackdrop?: boolean
}

export interface DropdownMenuProps {
  items: DropdownItem[]
  label?: string
  align?: 'left' | 'right'
}

export interface InputProps {
  modelValue?: string | number
  type?: string
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  /** 延迟提交模式（默认 true）：仅在 change / blur / Enter / 清除 / 步进时提交，避免每次键入触发视图更新 */
  lazy?: boolean
  min?: number | string
  max?: number | string
  step?: number | string
  class?: string
}

export interface SelectProps {
  modelValue?: string | number
  options: SelectOption[]
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  class?: string
}

export interface MultiSelectOption {
  label: string
  value: string
  description?: string
}

export interface MultiSelectProps {
  modelValue?: string[]
  options: MultiSelectOption[]
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  class?: string
}

export interface SwitchProps {
  modelValue?: boolean
  disabled?: boolean
  class?: string
}

export interface TabsProps {
  modelValue: string
  tabs: TabItem[]
  class?: string
}

export interface TooltipProps {
  content?: string
  placement?: 'top' | 'bottom' | 'left' | 'right'
  maxWidth?: string
  disabled?: boolean
}

export interface UnitInputProps {
  modelValue?: number | string
  unit?: string
  unitOptions?: SelectOption[]
  lazy?: boolean
  min?: number | string
  max?: number | string
  step?: number | string
  placeholder?: string
  disabled?: boolean
  class?: string
}

export interface ComboInputProps {
  modelValue?: number | string
  options: SelectOption[]
  /** 值解析模式：auto（数字转 number，其余 string）/ number / string */
  valueType?: 'auto' | 'number' | 'string'
  lazy?: boolean
  min?: number
  max?: number
  step?: number | string
  placeholder?: string
  selectPlaceholder?: string
  disabled?: boolean
  class?: string
}

export interface BoxSpacingInputProps {
  top: number
  right: number
  bottom: number
  left: number
  min?: number
  max?: number
  centerLabel?: string
}

export interface SegmentedOptionItem {
  value: string | number
  label?: string
  title?: string
  icon?: Component
  svg?: string
}

export interface SegmentedControlProps {
  modelValue?: string | number
  options: SegmentedOptionItem[]
  size?: 'xs' | 'sm'
  block?: boolean
  class?: string
}

export interface PositionGridPickerProps {
  left?: string | number
  top?: string | number
  right?: string | number
  bottom?: string | number
}
