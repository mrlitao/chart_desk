import type { PresetItem } from '@/core/types/schema'

const preset: PresetItem = {
  key: 'input-text',
  name: '文本输入框',
  category: 'input',
  subCategory: '输入框',
  description: 'shadcn/ui 风格文本输入框，自动绑定全局变量供数据协议请求传参使用',
  defaultSize: { width: 220, height: 40 },
  defaultStyle: {
    backgroundColor: 'transparent',
    borderRadius: 6,
    borderWidth: 0,
    borderColor: 'transparent',
    padding: 0
  },
  inputConfig: {
    inputType: 'text',
    placeholder: '请输入内容...',
    value: '',
    inheritGlobalTheme: true,
    textColor: '#e2e8f0',
    fontSize: 13
  }
}

export default preset
