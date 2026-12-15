import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'border-box-12',
  name: 'DataV 柔和圆角发光框 12',
  category: 'datav',
  subCategory: '边框',
  description: '经典 dv-border-box-12 圆角四角高光科技卡片边框',
  defaultSize: { width: 420, height: 280 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, borderRadius: 0, padding: 0 },
  datavConfig: {
    datavType: 'border',
    variant: 'border-box-12',
    primaryColor: '#2e6099',
    secondaryColor: '#7ce7fd',
    backgroundColor: 'rgba(15, 23, 42, 0.45)'
  }
}

export default preset
