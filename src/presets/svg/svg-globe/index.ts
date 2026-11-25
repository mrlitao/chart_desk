import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'svg-globe',
  name: '全球节点图标',
  category: 'svg',
  subCategory: '基础设施',
  description: '代表多地域节点与分布式链路',
  defaultSize: { width: 96, height: 96 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, padding: 8 },
  svgConfig: {
    iconKey: 'globe',
    strokeColor: '#ec4899',
    fillColor: 'rgba(236, 72, 153, 0.12)',
    strokeWidth: 1.8,
    svgContent:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>'
  }
}

export default preset
