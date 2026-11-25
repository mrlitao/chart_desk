import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'border-box-8',
  name: 'DataV 流光扫描边框 8',
  category: 'datav',
  subCategory: '边框',
  description: '经典 dv-border-box-8 动态光束沿边缘循环扫描边框，支持正反向与速度调节',
  defaultSize: { width: 420, height: 280 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, borderRadius: 0, padding: 0 },
  datavConfig: {
    datavType: 'border',
    variant: 'border-box-8',
    primaryColor: '#2563eb',
    secondaryColor: '#22d3ee',
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    duration: 3,
    reverse: false
  }
}

export default preset
