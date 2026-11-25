import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'svg-pulse',
  name: '实时脉搏波图标',
  category: 'svg',
  subCategory: '监控状态',
  description: '代表心跳检测、SSE/MQTT 实时遥测流状态',
  defaultSize: { width: 96, height: 96 },
  defaultStyle: { backgroundColor: 'transparent', borderWidth: 0, padding: 8 },
  svgConfig: {
    iconKey: 'pulse',
    strokeColor: '#10b981',
    fillColor: 'rgba(16, 185, 129, 0.12)',
    strokeWidth: 2,
    svgContent:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>'
  }
}

export default preset
