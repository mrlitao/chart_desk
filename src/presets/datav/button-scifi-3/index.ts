import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'button-scifi-3',
  name: 'DataV 全息告警按钮',
  category: 'datav',
  subCategory: '按钮',
  description: 'datav-vue3 风格高对比琥珀/赤红应急指令按钮',
  defaultSize: { width: 160, height: 44 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, borderRadius: 0, padding: 0 },
  datavConfig: {
    datavType: 'button',
    variant: 'button-scifi-3',
    primaryColor: '#f59e0b',
    secondaryColor: '#ef4444',
    backgroundColor: 'rgba(180, 83, 9, 0.28)',
    title: '应急预案响应',
    textColor: '#fef3c7',
    fontSize: 14
  }
}

export default preset
