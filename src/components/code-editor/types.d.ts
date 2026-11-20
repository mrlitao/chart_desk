/**
 * Monaco 代码编辑器组件 Props 类型声明
 */

export interface MonacoCodeEditorProps {
  modelValue: string
  language?: string
  height?: string
  readOnly?: boolean
  title?: string
  direct?: boolean
}
