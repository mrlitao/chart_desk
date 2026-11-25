import type { PresetItem } from '@/core/presets/PresetRegistry'
import { FONT_FAMILY_PRESETS } from '@/core/presets/fontPresets'

export const preset: PresetItem = {
  key: 'text-heading',
  name: '大屏渐变主标题',
  category: 'text',
  subCategory: '标题文本',
  description: '支持线性/镜像/锥形渐变色的顶部主视觉标题组件',
  defaultSize: { width: 520, height: 56 },
  defaultStyle: {
    backgroundColor: 'rgba(24, 24, 27, 0.5)',
    borderWidth: 0,
    padding: 10
  },
  textConfig: {
    content: '智慧云原生实时数据监控中心',
    fontFamily: FONT_FAMILY_PRESETS[0].value,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f8fafc',
    textAlign: 'center',
    letterSpacing: 2,
    lineHeight: 1.3,
    enableGradient: true,
    gradientType: 'linear',
    gradientAngle: 90,
    gradientPresetKey: 'cyber-blue',
    gradientStops: [
      { color: '#60a5fa', offset: 0 },
      { color: '#22d3ee', offset: 50 },
      { color: '#34d399', offset: 100 }
    ]
  }
}

export default preset
