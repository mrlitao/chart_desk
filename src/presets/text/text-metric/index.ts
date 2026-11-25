import type { PresetItem } from '@/core/presets/PresetRegistry'
import { FONT_FAMILY_PRESETS } from '@/core/presets/fontPresets'

export const preset: PresetItem = {
  key: 'text-metric',
  name: 'KPI 渐变数字翻牌',
  category: 'text',
  subCategory: '指标卡片',
  description: '大字号核心数字展示，支持鎏金镜像渐变与协议动态刷新',
  defaultSize: { width: 240, height: 88 },
  defaultStyle: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    padding: 8
  },
  textConfig: {
    content: '99.98%',
    fontFamily: FONT_FAMILY_PRESETS[5].value,
    fontSize: 32,
    fontWeight: 'bold',
    color: '#10b981',
    textAlign: 'center',
    letterSpacing: 1.5,
    lineHeight: 1.2,
    enableGradient: true,
    gradientType: 'mirror',
    gradientAngle: 90,
    gradientPresetKey: 'mirror-gold',
    gradientStops: [
      { color: '#f59e0b', offset: 0 },
      { color: '#fef08a', offset: 50 },
      { color: '#b45309', offset: 100 }
    ]
  }
}

export default preset
