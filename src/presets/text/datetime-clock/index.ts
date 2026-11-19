import type { PresetItem } from '@/core/presets/PresetRegistry'
import { FONT_FAMILY_PRESETS } from '@/core/presets/fontPresets'

export const preset: PresetItem = {
  key: 'datetime-clock',
  name: '实时数字日期时钟',
  category: 'text',
  subCategory: '日期时间文字',
  description: '拥有文字全部配置与渐变能力，定时每秒更新当前日期时间',
  defaultSize: { width: 260, height: 52 },
  defaultStyle: {
    backgroundColor: 'rgba(24, 24, 27, 0.65)',
    padding: 8
  },
  textConfig: {
    content: '2026-11-18 17:00:00',
    fontFamily: FONT_FAMILY_PRESETS[5].value,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#38bdf8',
    textAlign: 'center',
    letterSpacing: 1,
    lineHeight: 1.3,
    isDateTime: true,
    dateTimeFormat: 'YYYY-MM-DD HH:mm:ss',
    refreshInterval: 1000,
    prefixText: '',
    suffixText: '',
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
