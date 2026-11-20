/**
 * UI 基础组件 Props 类型声明
 */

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
  title?: string
  description?: string
  maxWidth?: string
  screenFull?: boolean
}

export interface DropdownMenuProps {
  items: DropdownItem[]
  align?: 'left' | 'right'
}

export interface InputProps {
  modelValue?: string | number
  type?: string
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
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

export interface SwitchProps {
  modelValue?: boolean
  disabled?: boolean
}

export interface TabsProps {
  modelValue: string
  tabs: TabItem[]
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
  min?: number | string
  max?: number | string
  step?: number | string
  placeholder?: string
  disabled?: boolean
  class?: string
}
