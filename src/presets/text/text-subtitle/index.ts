import type { PresetItem } from '@/core/presets/PresetRegistry'
import { FONT_FAMILY_PRESETS } from '@/core/presets/fontPresets'

export const preset: PresetItem = {
  key: 'text-subtitle',
  name: '模块副标题',
  category: 'text',
  subCategory: '标题文本',
  description: '用于标识分区模块名称的说明文字',
  defaultSize: { width: 260, height: 42 },
  defaultStyle: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    padding: 6
  },
  textConfig: {
    content: '▸ 核心业务实时遥测指标',
    fontFamily: FONT_FAMILY_PRESETS[0].value,
    fontSize: 15,
    fontWeight: '600',
    color: '#93c5fd',
    textAlign: 'left',
    letterSpacing: 0.5,
    lineHeight: 1.4,
    enableGradient: false
  }
}

export default preset
