import type { PresetItem } from '@/core/types/schema'

const preset: PresetItem = {
  key: 'radio-group-basic',
  name: '单选框组',
  category: 'radio-group',
  subCategory: '单选框',
  description: 'shadcn/ui 风格单选框组，自动绑定选中值全局变量供数据协议请求传参使用',
  defaultSize: { width: 260, height: 44 },
  defaultStyle: {
    backgroundColor: 'transparent',
    borderRadius: 6,
    borderWidth: 0,
    borderColor: 'transparent',
    padding: 0
  },
  radioGroupConfig: {
    options: [
      { label: '选项 A', value: 'option_a' },
      { label: '选项 B', value: 'option_b' },
      { label: '选项 C', value: 'option_c' }
    ],
    direction: 'horizontal',
    value: 'option_a',
    inheritGlobalTheme: true,
    textColor: '#e2e8f0',
    fontSize: 13
  }
}

export default preset
