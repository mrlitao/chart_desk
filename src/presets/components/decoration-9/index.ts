import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'decoration-9',
  name: 'DataV 旋转双环装饰 9',
  category: 'datav',
  subCategory: '装饰',
  description: '经典 dv-decoration-9 双层反向旋转科技圆环，支持中心指标文字',
  defaultSize: { width: 140, height: 140 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, borderRadius: 0, padding: 0 },
  datavConfig: {
    datavType: 'decoration',
    variant: 'decoration-9',
    primaryColor: '#38bdf8',
    secondaryColor: '#22C55E',
    backgroundColor: 'transparent',
    title: '66%',
    textColor: '#f8fafc',
    fontSize: 18,
    duration: 4
  }
}

export default preset
