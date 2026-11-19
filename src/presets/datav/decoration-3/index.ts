import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'decoration-3',
  name: 'DataV 脉冲信号排灯 3',
  category: 'datav',
  subCategory: 'DataV 装饰 (Decoration)',
  description: '经典 dv-decoration-3 均衡器式矩阵排灯交替闪烁装饰',
  defaultSize: { width: 260, height: 44 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, padding: 0 },
  datavConfig: {
    datavType: 'decoration',
    variant: 'decoration-3',
    primaryColor: '#10b981',
    secondaryColor: '#0ea5e9',
    backgroundColor: 'transparent',
    duration: 2
  }
}

export default preset
