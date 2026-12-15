import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'decoration-4',
  name: 'DataV 扫描光条装饰 4',
  category: 'datav',
  subCategory: '装饰',
  description: '经典 dv-decoration-4 动态扫描光束条，支持水平/垂直方向反转',
  defaultSize: { width: 220, height: 30 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, borderRadius: 0, padding: 0 },
  datavConfig: {
    datavType: 'decoration',
    variant: 'decoration-4',
    primaryColor: 'rgba(56, 189, 248, 0.45)',
    secondaryColor: '#22d3ee',
    backgroundColor: 'transparent',
    duration: 3,
    reverse: true
  }
}

export default preset
