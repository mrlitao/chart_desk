import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'decoration-6',
  name: 'DataV 脉动音柱装饰 6',
  category: 'datav',
  subCategory: '装饰',
  description: '经典 dv-decoration-6 动态节奏竖条均衡器装饰组件',
  defaultSize: { width: 240, height: 36 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, borderRadius: 0, padding: 0 },
  datavConfig: {
    datavType: 'decoration',
    variant: 'decoration-6',
    primaryColor: '#7acaec',
    secondaryColor: '#22C55E',
    backgroundColor: 'transparent',
    duration: 2.5
  }
}

export default preset
