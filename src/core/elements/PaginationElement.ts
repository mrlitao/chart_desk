import { BaseElement } from './BaseElement'
import { evaluateScopedCallback } from '../engine/GlobalVariableRuntime'
import { clampIntegerValue } from '../../utils/numericInput'
import type { PaginationElementConfig, PaginationElementSchema } from '../types/schema'

export const DEFAULT_PAGINATION_CALLBACK = [
  '// data 为数据协议返回的响应数据，config 为当前分页配置',
  '// 可返回总条数 (number) 或 { ...config, total, pageSize }',
  'const nextTotal = Number(data?.total ?? data?.data?.total ?? data?.count)',
  'return Number.isFinite(nextTotal) && nextTotal >= 1 ? { ...config, total: nextTotal } : config'
].join('\n')

export function serializePaginationVariableCode(config: PaginationElementConfig): string {
  const page = clampIntegerValue(config.currentPage, 1, undefined, 1)
  return JSON.stringify(page)
}

export class PaginationElement extends BaseElement<PaginationElementSchema> {
  public readonly type = 'pagination' as const
  public paginationConfig: PaginationElementConfig

  constructor(schema: PaginationElementSchema) {
    super(schema)
    const cfg = schema.paginationConfig
    const total = clampIntegerValue(cfg?.total, 1, undefined, 100)
    const pageSize = clampIntegerValue(cfg?.pageSize, 1, undefined, 10)
    const maxPage = Math.max(1, Math.ceil(total / pageSize))
    this.paginationConfig = {
      currentPage: clampIntegerValue(cfg?.currentPage, 1, maxPage, 1),
      total,
      pageSize,
      siblingCount: clampIntegerValue(cfg?.siblingCount, 0, 2, 1),
      boundVariableId: cfg?.boundVariableId,
      boundVariableName: cfg?.boundVariableName,
      inheritGlobalTheme: cfg?.inheritGlobalTheme ?? true,
      textColor: cfg?.textColor || '#e2e8f0',
      fontSize: clampIntegerValue(cfg?.fontSize, 10, 48, 13)
    }
  }

  /**
   * Evaluates dataBinding.callbackCode against incoming protocol payload to dynamically
   * update total (and optionally pageSize / currentPage) for the pagination bar.
   */
  public resolveRuntimeConfig(
    runtimePayload?: unknown,
    globalVars?: Record<string, unknown>
  ): PaginationElementConfig {
    if (runtimePayload === undefined || this.dataBinding.mode === 'none') {
      return this.paginationConfig
    }
    const code = this.dataBinding.callbackCode?.trim()
    if (!code) return this.paginationConfig

    const baseConfig: PaginationElementConfig = { ...this.paginationConfig }
    const evaluated = evaluateScopedCallback(code, 'config', runtimePayload, baseConfig, globalVars)
    if (!evaluated.ok) return baseConfig
    const res = evaluated.value
    if (typeof res === 'number' && Number.isFinite(res)) {
      const nextTotal = Math.max(1, Math.floor(res))
      const maxPage = Math.max(1, Math.ceil(nextTotal / Math.max(1, baseConfig.pageSize)))
      return {
        ...baseConfig,
        total: nextTotal,
        currentPage: Math.min(baseConfig.currentPage, maxPage)
      }
    }
    if (res && typeof res === 'object' && !Array.isArray(res)) {
      const obj = res as Partial<PaginationElementConfig>
      const nextTotal =
        obj.total !== undefined && Number.isFinite(Number(obj.total))
          ? Math.max(1, Math.floor(Number(obj.total)))
          : baseConfig.total
      const nextPageSize =
        obj.pageSize !== undefined && Number.isFinite(Number(obj.pageSize))
          ? Math.max(1, Math.floor(Number(obj.pageSize)))
          : baseConfig.pageSize
      const maxPage = Math.max(1, Math.ceil(nextTotal / nextPageSize))
      const rawCurrent =
        obj.currentPage !== undefined && Number.isFinite(Number(obj.currentPage))
          ? Math.max(1, Math.floor(Number(obj.currentPage)))
          : baseConfig.currentPage
      const nextCurrent = Math.min(rawCurrent, maxPage)
      return {
        ...baseConfig,
        total: nextTotal,
        pageSize: nextPageSize,
        currentPage: nextCurrent
      }
    }
    return baseConfig
  }

  public toJSON(): PaginationElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'pagination',
      paginationConfig: JSON.parse(JSON.stringify(this.paginationConfig))
    }
  }
}
