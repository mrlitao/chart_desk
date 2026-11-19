import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'decoration-5',
  name: 'DataV 大屏主标题底饰 5',
  category: 'datav',
  subCategory: 'DataV 装饰 (Decoration)',
  description: '经典 dv-decoration-5 大屏顶部主标题下方对称翼展装饰线',
  defaultSize: { width: 640, height: 48 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, padding: 0 },
  datavConfig: {
    datavType: 'decoration',
    variant: 'decoration-5',
    primaryColor: '#3b82f6',
    secondaryColor: '#22d3ee',
    backgroundColor: 'transparent',
    duration: 3
  }
}

export default preset
