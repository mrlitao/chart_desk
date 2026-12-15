import type { PresetItem } from '@/core/types/schema'

const preset: PresetItem = {
  key: 'toggle-group-basic',
  name: '多选选项卡',
  category: 'toggle-group',
  subCategory: '多选切换',
  description: 'shadcn/ui 风格多选选项卡组（ToggleGroup），自动绑定选中数组全局变量',
  defaultSize: { width: 280, height: 42 },
  defaultStyle: {
    backgroundColor: 'transparent',
    borderRadius: 6,
    borderWidth: 0,
    borderColor: 'transparent',
    padding: 0
  },
  toggleGroupConfig: {
    options: [
      { label: '华东', value: 'east' },
      { label: '华南', value: 'south' },
      { label: '华北', value: 'north' }
    ],
    value: ['east'],
    variant: 'outline',
    inheritGlobalTheme: true,
    textColor: '#e2e8f0',
    fontSize: 13
  }
}

export default preset
