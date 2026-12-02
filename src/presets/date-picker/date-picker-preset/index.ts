import type { PresetItem } from '@/core/types/schema'
import { getTodayIso, shiftDaysIso } from '@/core/elements/DatePickerElement'

const preset: PresetItem = {
  key: 'date-picker-preset',
  name: '预设日期选择',
  category: 'date-picker',
  subCategory: '日期选择',
  description: '带快捷预设（今天/近7天/近30天/本月）的日期范围选择器',
  defaultSize: { width: 290, height: 42 },
  defaultStyle: {
    backgroundColor: 'transparent',
    borderRadius: 6,
    borderWidth: 0,
    borderColor: 'transparent',
    padding: 0
  },
  datePickerConfig: {
    mode: 'range',
    showPresets: true,
    placeholder: '选择日期范围',
    displayFormat: 'YYYY-MM-DD',
    valueFormat: 'YYYY-MM-DD',
    value: [shiftDaysIso(-6), getTodayIso()],
    inheritGlobalTheme: true,
    textColor: '#e2e8f0',
    fontSize: 13
  }
}

export default preset
