import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'button-scifi-2',
  name: 'DataV 流光护盾按钮',
  category: 'datav',
  subCategory: '按钮',
  description: 'datav-vue3 风格六边翼展流光按钮，常用于大屏导航切换',
  defaultSize: { width: 168, height: 44 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, borderRadius: 0, padding: 0 },
  datavConfig: {
    datavType: 'button',
    variant: 'button-scifi-2',
    primaryColor: '#10b981',
    secondaryColor: '#047857',
    backgroundColor: 'rgba(6, 95, 70, 0.3)',
    title: '集群拓扑视图',
    textColor: '#d1fae5',
    fontSize: 14
  }
}

export default preset
