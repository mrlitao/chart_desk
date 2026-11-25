import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'svg-alert',
  name: '异常告警图标',
  category: 'svg',
  subCategory: '监控状态',
  description: '高优先级异常或阈值告警指示器',
  defaultSize: { width: 96, height: 96 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, padding: 8 },
  svgConfig: {
    iconKey: 'alert',
    strokeColor: '#f59e0b',
    fillColor: 'rgba(245, 158, 11, 0.12)',
    strokeWidth: 1.8,
    svgContent:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>'
  }
}

export default preset
