import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'decoration-7',
  name: 'DataV 双翼箭头标题 7',
  category: 'datav',
  subCategory: 'DataV 装饰 (Decoration)',
  description: '经典 dv-decoration-7 左右双箭头括弧带文字的分区标题装饰',
  defaultSize: { width: 280, height: 44 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, padding: 0 },
  datavConfig: {
    datavType: 'decoration',
    variant: 'decoration-7',
    primaryColor: '#22d3ee',
    secondaryColor: '#3b82f6',
    backgroundColor: 'transparent',
    title: '实时态势感知',
    textColor: '#f8fafc',
    fontSize: 15
  }
}

export default preset
