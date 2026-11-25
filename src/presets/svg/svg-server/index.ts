import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'svg-server',
  name: '服务器主机图标',
  category: 'svg',
  subCategory: '基础设施',
  description: '矢量服务器节点图标，支持自定义描边与填充色',
  defaultSize: { width: 96, height: 96 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, padding: 8 },
  svgConfig: {
    iconKey: 'server',
    strokeColor: '#3b82f6',
    fillColor: 'rgba(59, 130, 246, 0.12)',
    strokeWidth: 1.8,
    svgContent:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/></svg>'
  }
}

export default preset
