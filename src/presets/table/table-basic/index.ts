import type { PresetItem } from '@/core/types/schema'
import { DEFAULT_TABLE_COLUMNS, DEFAULT_TABLE_ROWS } from '@/core/elements/TableElement'

const preset: PresetItem = {
  key: 'table-basic',
  name: '数据表格',
  category: 'table',
  subCategory: '表格',
  description: 'shadcn/ui Data Table 封装，支持表头样式、斑马纹、单元格边框、固定表头及滚动循环播放',
  defaultSize: { width: 480, height: 260 },
  defaultStyle: {
    backgroundColor: 'transparent',
    borderRadius: 8,
    borderWidth: 0,
    borderColor: 'transparent',
    padding: 0
  },
  tableConfig: {
    columns: DEFAULT_TABLE_COLUMNS.map((c) => ({ ...c })),
    rows: DEFAULT_TABLE_ROWS.map((r) => ({ ...r })),
    fixedHeader: true,
    striped: true,
    cellBorderMode: 'horizontal',
    cellBorderStyle: 'solid',
    headFontSize: 12,
    headBold: true,
    rowHeight: 36,
    scrollMode: 'none',
    scrollSpeed: 28,
    scrollIntervalMs: 2000,
    pauseOnHover: true,
    inheritGlobalTheme: true,
    textColor: '#e2e8f0',
    fontSize: 13
  }
}

export default preset
