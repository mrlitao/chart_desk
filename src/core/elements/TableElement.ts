import { BaseElement } from './BaseElement'
import { evaluateScopedCallback } from '../engine/GlobalVariableRuntime'
import { clampIntegerValue } from '../../utils/numericInput'
import type { TableColumnItem, TableElementConfig, TableElementSchema } from '../types/schema'

export const DEFAULT_TABLE_CALLBACK = [
  '// data 为数据协议返回的响应数据，config 为当前表格配置',
  '// 可返回行数组 Array<Record<string, any>>，或 { columns?, rows }',
  'const list = Array.isArray(data) ? data : Array.isArray(data?.rows) ? data.rows : Array.isArray(data?.list) ? data.list : Array.isArray(data?.data) ? data.data : null',
  'if (!list) return config',
  'return { ...config, rows: list }'
].join('\n')

export const DEFAULT_TABLE_COLUMNS: TableColumnItem[] = [
  { key: 'code', title: '编号', width: '76px', align: 'left' },
  { key: 'name', title: '服务节点', align: 'left' },
  { key: 'status', title: '状态', width: '84px', align: 'center' },
  { key: 'value', title: '吞吐量', width: '96px', align: 'right' }
]

export const DEFAULT_TABLE_ROWS: Record<string, unknown>[] = [
  { code: 'ND-01', name: '华东核心网关', status: '正常', value: '12,480/s' },
  { code: 'ND-02', name: '华南边缘集群', status: '正常', value: '9,820/s' },
  { code: 'ND-03', name: '华北调度中心', status: '繁忙', value: '18,910/s' },
  { code: 'ND-04', name: '西南数据节点', status: '正常', value: '6,340/s' },
  { code: 'ND-05', name: '西北备灾集群', status: '正常', value: '4,120/s' },
  { code: 'ND-06', name: '东北算力枢纽', status: '正常', value: '7,650/s' },
  { code: 'ND-07', name: '华中缓存节点', status: '繁忙', value: '14,230/s' },
  { code: 'ND-08', name: '港澳跨境专线', status: '正常', value: '5,490/s' }
]

function normalizeColumns(raw: unknown): TableColumnItem[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return DEFAULT_TABLE_COLUMNS.map((c) => ({ ...c }))
  }
  const normalized: TableColumnItem[] = raw
    .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object' && !Array.isArray(c)))
    .map((c, idx) => ({
      key: String(c.key || `col_${idx + 1}`),
      title: String(c.title || c.key || `列 ${idx + 1}`),
      ...(c.width ? { width: String(c.width) } : {}),
      align: c.align === 'center' || c.align === 'right' ? c.align : 'left'
    }))
  return normalized.length > 0 ? normalized : DEFAULT_TABLE_COLUMNS.map((c) => ({ ...c }))
}

function normalizeRows(raw: unknown): Record<string, unknown>[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_TABLE_ROWS.map((r) => ({ ...r }))
  }
  const filtered = raw.filter(
    (r): r is Record<string, unknown> => Boolean(r && typeof r === 'object' && !Array.isArray(r))
  )
  return JSON.parse(JSON.stringify(filtered)) as Record<string, unknown>[]
}

export class TableElement extends BaseElement<TableElementSchema> {
  public readonly type = 'table' as const
  public tableConfig: TableElementConfig

  constructor(schema: TableElementSchema) {
    super(schema)
    const cfg = schema.tableConfig
    this.tableConfig = {
      columns: normalizeColumns(cfg?.columns),
      rows: normalizeRows(cfg?.rows),
      fixedHeader: cfg?.fixedHeader ?? true,
      striped: cfg?.striped ?? true,
      stripeColor: cfg?.stripeColor,
      cellBorderMode:
        cfg?.cellBorderMode === 'none' || cfg?.cellBorderMode === 'grid'
          ? cfg.cellBorderMode
          : 'horizontal',
      cellBorderStyle: cfg?.cellBorderStyle === 'dashed' ? 'dashed' : 'solid',
      cellBorderColor: cfg?.cellBorderColor,
      headBgColor: cfg?.headBgColor,
      headTextColor: cfg?.headTextColor,
      headFontSize: clampIntegerValue(cfg?.headFontSize, 10, 48, 12),
      headBold: cfg?.headBold ?? true,
      rowHeight: clampIntegerValue(cfg?.rowHeight, 24, 240, 36),
      scrollMode:
        cfg?.scrollMode === 'smooth' || cfg?.scrollMode === 'step' ? cfg.scrollMode : 'none',
      scrollSpeed: clampIntegerValue(cfg?.scrollSpeed, 10, 200, 28),
      scrollIntervalMs: clampIntegerValue(cfg?.scrollIntervalMs, 500, 60000, 2000),
      pauseOnHover: cfg?.pauseOnHover ?? true,
      inheritGlobalTheme: cfg?.inheritGlobalTheme ?? true,
      textColor: cfg?.textColor || '#e2e8f0',
      fontSize: clampIntegerValue(cfg?.fontSize, 10, 48, 13)
    }
  }

  public resolveRuntimeConfig(
    runtimePayload?: unknown,
    globalVars?: Record<string, unknown>
  ): TableElementConfig {
    if (runtimePayload === undefined || this.dataBinding.mode === 'none') {
      return this.tableConfig
    }
    const code = this.dataBinding.callbackCode?.trim()
    if (!code) return this.tableConfig

    const baseConfig: TableElementConfig = {
      ...this.tableConfig,
      columns: this.tableConfig.columns.map((c) => ({ ...c })),
      rows: this.tableConfig.rows.map((r) => ({ ...r }))
    }

    const evaluated = evaluateScopedCallback(code, 'config', runtimePayload, baseConfig, globalVars)
    if (!evaluated.ok) return baseConfig
    const res = evaluated.value
    if (Array.isArray(res)) {
      const rows = res.filter(
        (r): r is Record<string, unknown> => Boolean(r && typeof r === 'object' && !Array.isArray(r))
      )
      return { ...baseConfig, rows }
    }
    if (res && typeof res === 'object') {
      const obj = res as Partial<TableElementConfig>
      return {
        ...baseConfig,
        ...(Array.isArray(obj.columns) && obj.columns.length > 0
          ? { columns: normalizeColumns(obj.columns) }
          : {}),
        ...(Array.isArray(obj.rows)
          ? {
              rows: obj.rows.filter(
                (r): r is Record<string, unknown> =>
                  Boolean(r && typeof r === 'object' && !Array.isArray(r))
              )
            }
          : {})
      }
    }
    return baseConfig
  }

  public toJSON(): TableElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'table',
      tableConfig: JSON.parse(JSON.stringify(this.tableConfig))
    }
  }
}
