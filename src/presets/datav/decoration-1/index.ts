import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'decoration-1',
  name: 'DataV 矩阵点阵装饰 1',
  category: 'datav',
  subCategory: 'DataV 装饰 (Decoration)',
  description: '经典 dv-decoration-1 科技感闪烁点阵与折线装饰条',
  defaultSize: { width: 220, height: 50 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, padding: 0 },
  datavConfig: {
    datavType: 'decoration',
    variant: 'decoration-1',
    primaryColor: '#38bdf8',
    secondaryColor: '#22d3ee',
    backgroundColor: 'transparent',
    duration: 2.5
  }
}

export default preset
