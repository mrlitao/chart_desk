/**
 * Monaco 代码编辑器组件 Props 类型声明
 */

export interface MonacoCodeEditorProps {
  modelValue?: string
  objectValue?: unknown
  language?: 'json' | 'object' | 'javascript' | 'typescript' | 'html'
  height?: string
  readOnly?: boolean
  minimap?: boolean
  theme?: 'vs-dark' | 'vs'
  unquotedKeyPreset?: boolean
  title?: string
  direct?: boolean
}
