/**
 * 属性检查器子组件 Props 类型声明
 */
import type { ContainerBorderConfig, ElementStyle } from '@/types/schema'

export interface ElementStyleEditorProps {
  modelValue: ElementStyle
}

export interface BorderBoxConfigEditorProps {
  modelValue?: ContainerBorderConfig
  title?: string
  defaultPadding?: number
}
