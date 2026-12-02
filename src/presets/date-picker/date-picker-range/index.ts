import type { PresetItem } from '@/core/types/schema'
import { getTodayIso, shiftDaysIso } from '@/core/elements/DatePickerElement'

const preset: PresetItem = {
  key: 'date-picker-range',
  name: '日期范围选择',
  category: 'date-picker',
  subCategory: '日期选择',
  description: 'shadcn/ui 风格日期范围选择器，输出 [begin, end] 并自动补全首尾时间',
  defaultSize: { width: 280, height: 42 },
  defaultStyle: {
    backgroundColor: 'transparent',
    borderRadius: 6,
    borderWidth: 0,
    borderColor: 'transparent',
    padding: 0
  },
  datePickerConfig: {
    mode: 'range',
    showPresets: false,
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
