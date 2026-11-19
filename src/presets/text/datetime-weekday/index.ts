import type { PresetItem } from '@/core/presets/PresetRegistry'
import { FONT_FAMILY_PRESETS } from '@/core/presets/fontPresets'

export const preset: PresetItem = {
  key: 'datetime-weekday',
  name: '中文日期星期时钟',
  category: 'text',
  subCategory: '日期时间文字',
  description: '包含年月日、星期与时分秒的定时刷新文字组件',
  defaultSize: { width: 340, height: 52 },
  defaultStyle: {
    backgroundColor: 'rgba(24, 24, 27, 0.65)',
    padding: 8
  },
  textConfig: {
    content: '2026年11月18日 星期三 17:00:00',
    fontFamily: FONT_FAMILY_PRESETS[0].value,
    fontSize: 15,
    fontWeight: '600',
    color: '#e2e8f0',
    textAlign: 'center',
    letterSpacing: 0.5,
    lineHeight: 1.3,
    isDateTime: true,
    dateTimeFormat: 'YYYY年MM月DD日 dddd HH:mm:ss',
    refreshInterval: 1000,
    prefixText: '',
    suffixText: '',
    enableGradient: false
  }
}

export default preset
