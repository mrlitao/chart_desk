/**
 * 属性检查器子组件 Props 类型声明
 */
import type { ContainerBorderConfig, ElementStyle } from '@/types/schema'
import type { DatePickerElement } from '@/core/elements/DatePickerElement'
import type { TextElement } from '@/core/elements/TextElement'
import type { DataVElement } from '@/core/elements/DataVElement'
import type { SvgElement } from '@/core/elements/SvgElement'

export interface ElementStyleEditorProps {
  modelValue: ElementStyle
}

export interface BorderBoxConfigEditorProps {
  modelValue?: ContainerBorderConfig
  title?: string
  defaultPadding?: number
}

export interface DatePickerConfigEditorProps {
  element: DatePickerElement
}

export interface TextConfigEditorProps {
  element: TextElement
  globalFontFamily?: string
}

export interface DataVConfigEditorProps {
  element: DataVElement
}

export interface SvgConfigEditorProps {
  element: SvgElement
}
