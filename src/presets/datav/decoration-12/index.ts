import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'decoration-12',
  name: 'DataV 雷达扫描装饰 12',
  category: 'datav',
  subCategory: '装饰',
  description: '经典 dv-decoration-12 全息雷达扇形扫描与扩散声呐光晕装饰',
  defaultSize: { width: 150, height: 150 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, borderRadius: 0, padding: 0 },
  datavConfig: {
    datavType: 'decoration',
    variant: 'decoration-12',
    primaryColor: '#22d3ee',
    secondaryColor: '#22C55E',
    backgroundColor: 'transparent',
    duration: 3
  }
}

export default preset
