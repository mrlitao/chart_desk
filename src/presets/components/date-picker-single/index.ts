import type { PresetItem } from '@/core/types/schema'
import { getTodayIso } from '@/core/elements/DatePickerElement'

const preset: PresetItem = {
  key: 'date-picker-single',
  name: '日期选择器',
  category: 'date-picker',
  subCategory: '日期选择',
  description: 'shadcn/ui 风格单日期选择器，自动绑定全局变量并支持格式补全',
  defaultSize: { width: 220, height: 42 },
  defaultStyle: {
    backgroundColor: 'transparent',
    borderRadius: 6,
    borderWidth: 0,
    borderColor: 'transparent',
    padding: 0
  },
  datePickerConfig: {
    mode: 'single',
    showPresets: false,
    placeholder: '选择日期',
    displayFormat: 'YYYY-MM-DD',
    valueFormat: 'YYYY-MM-DD',
    value: getTodayIso(),
    inheritGlobalTheme: true,
    textColor: '#e2e8f0',
    fontSize: 13
  }
}

export default preset
