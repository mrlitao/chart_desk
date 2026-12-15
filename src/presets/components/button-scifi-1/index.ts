import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'button-scifi-1',
  name: 'DataV 科技切角按钮',
  category: 'datav',
  subCategory: '按钮',
  description: 'datav-vue3 风格斜切角发光操作按钮，支持自定义主副色与文字',
  defaultSize: { width: 160, height: 44 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, borderRadius: 0, padding: 0 },
  datavConfig: {
    datavType: 'button',
    variant: 'button-scifi-1',
    primaryColor: '#38bdf8',
    secondaryColor: '#1d4ed8',
    backgroundColor: 'rgba(14, 116, 144, 0.28)',
    title: '综合态势总览',
    textColor: '#e0f2fe',
    fontSize: 14
  }
}

export default preset
