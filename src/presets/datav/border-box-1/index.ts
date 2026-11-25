import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'border-box-1',
  name: 'DataV 科技四角边框 1',
  category: 'datav',
  subCategory: '边框',
  description: '经典 dv-border-box-1 科技感四角切角发光边框',
  defaultSize: { width: 420, height: 280 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, borderRadius: 0, padding: 0 },
  datavConfig: {
    datavType: 'border',
    variant: 'border-box-1',
    primaryColor: '#38bdf8',
    secondaryColor: '#1d4ed8',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    duration: 3
  }
}

export default preset
