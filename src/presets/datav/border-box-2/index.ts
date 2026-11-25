import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'border-box-2',
  name: 'DataV 双线圆点边框 2',
  category: 'datav',
  subCategory: '边框',
  description: '经典 dv-border-box-2 双层折线与四角指示点边框',
  defaultSize: { width: 420, height: 280 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, borderRadius: 0, padding: 0 },
  datavConfig: {
    datavType: 'border',
    variant: 'border-box-2',
    primaryColor: '#22d3ee',
    secondaryColor: '#0e7490',
    backgroundColor: 'rgba(9, 9, 11, 0.5)'
  }
}

export default preset
