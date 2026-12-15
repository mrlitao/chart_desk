import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'border-box-11',
  name: 'DataV 顶部标题边框 11',
  category: 'datav',
  subCategory: '边框',
  description: '经典 dv-border-box-11 带顶部对称发光标题栏的大屏容器边框',
  defaultSize: { width: 460, height: 300 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, borderRadius: 0, padding: 0 },
  datavConfig: {
    datavType: 'border',
    variant: 'border-box-11',
    primaryColor: '#38bdf8',
    secondaryColor: '#1e3a8a',
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    title: '核心指标监控模块',
    titleWidth: 210,
    textColor: '#f8fafc',
    fontSize: 15
  }
}

export default preset
