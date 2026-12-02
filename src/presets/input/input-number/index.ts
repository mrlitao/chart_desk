import type { PresetItem } from '@/core/types/schema'

const preset: PresetItem = {
  key: 'input-number',
  name: '数值输入框',
  category: 'input',
  subCategory: '输入框',
  description: 'shadcn/ui 风格数值输入框，自动绑定数值全局变量供数据协议请求传参使用',
  defaultSize: { width: 200, height: 40 },
  defaultStyle: {
    backgroundColor: 'transparent',
    borderRadius: 6,
    borderWidth: 0,
    borderColor: 'transparent',
    padding: 0
  },
  inputConfig: {
    inputType: 'number',
    placeholder: '请输入数值...',
    value: 0,
    inheritGlobalTheme: true,
    textColor: '#e2e8f0',
    fontSize: 13
  }
}

export default preset
