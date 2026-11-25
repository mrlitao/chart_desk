import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'svg-shield',
  name: '安全防护徽标',
  category: 'svg',
  subCategory: '监控状态',
  description: '网络安全与访问控制状态矢量徽标',
  defaultSize: { width: 96, height: 96 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, padding: 8 },
  svgConfig: {
    iconKey: 'shield',
    strokeColor: '#06b6d4',
    fillColor: 'rgba(6, 182, 212, 0.12)',
    strokeWidth: 1.8,
    svgContent:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>'
  }
}

export default preset
