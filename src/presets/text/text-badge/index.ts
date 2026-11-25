import type { PresetItem } from '@/core/presets/PresetRegistry'
import { FONT_FAMILY_PRESETS } from '@/core/presets/fontPresets'

export const preset: PresetItem = {
  key: 'text-badge',
  name: '状态说明标签',
  category: 'text',
  subCategory: '辅助文本',
  description: '显示在线状态、数据来源或备注信息',
  defaultSize: { width: 220, height: 42 },
  defaultStyle: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    padding: 6
  },
  textConfig: {
    content: '● 实时数据流同步正常',
    fontFamily: FONT_FAMILY_PRESETS[0].value,
    fontSize: 14,
    fontWeight: '500',
    color: '#34d399',
    textAlign: 'center',
    letterSpacing: 0,
    lineHeight: 1.4,
    enableGradient: false
  }
}

export default preset
