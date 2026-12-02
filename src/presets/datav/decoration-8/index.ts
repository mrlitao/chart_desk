import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'decoration-8',
  name: 'DataV 斜切折线装饰 8',
  category: 'datav',
  subCategory: '装饰',
  description: '经典 dv-decoration-8 双向斜切对称科技折线装饰，支持镜像反转',
  defaultSize: { width: 240, height: 42 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, borderRadius: 0, padding: 0 },
  datavConfig: {
    datavType: 'decoration',
    variant: 'decoration-8',
    primaryColor: '#3f96a5',
    secondaryColor: '#38bdf8',
    backgroundColor: 'transparent',
    reverse: false
  }
}

export default preset
