import type { PresetItem } from '@/core/types/schema'

const preset: PresetItem = {
  key: 'tabs-basic',
  name: '选项卡',
  category: 'tabs',
  subCategory: '选项卡',
  description: 'shadcn/ui 风格选项卡切换器（TabsTrigger），自动绑定当前选中项全局变量',
  defaultSize: { width: 280, height: 42 },
  defaultStyle: {
    backgroundColor: 'transparent',
    borderRadius: 8,
    borderWidth: 0,
    borderColor: 'transparent',
    padding: 0
  },
  tabsConfig: {
    options: [
      { label: '日视图', value: 'day' },
      { label: '周视图', value: 'week' },
      { label: '月视图', value: 'month' }
    ],
    value: 'day',
    inheritGlobalTheme: true,
    textColor: '#e2e8f0',
    fontSize: 13
  }
}

export default preset
