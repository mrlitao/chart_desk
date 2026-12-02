import { BaseElement } from './BaseElement'
import { buildScopeEntries } from '../engine/GlobalVariableRuntime'
import type { PaginationElementConfig, PaginationElementSchema } from '../types/schema'

export const DEFAULT_PAGINATION_CALLBACK = [
  '// data 为数据协议返回的响应数据，config 为当前分页配置',
  '// 可返回总条数 (number) 或 { ...config, total, pageSize }',
  'const nextTotal = Number(data?.total ?? data?.data?.total ?? data?.count)',
  'return Number.isFinite(nextTotal) && nextTotal >= 1 ? { ...config, total: nextTotal } : config'
].join('\n')

export function serializePaginationVariableCode(config: PaginationElementConfig): string {
  const page = Math.max(1, Math.floor(Number(config.currentPage) || 1))
  return JSON.stringify(page)
}

export class PaginationElement extends BaseElement<PaginationElementSchema> {
  public readonly type = 'pagination' as const
  public paginationConfig: PaginationElementConfig

  constructor(schema: PaginationElementSchema) {
    super(schema)
    const cfg = schema.paginationConfig
    this.paginationConfig = {
      currentPage: Math.max(1, Math.floor(Number(cfg?.currentPage) || 1)),
      total: Math.max(1, Math.floor(Number(cfg?.total) || 100)),
      pageSize: Math.max(1, Math.floor(Number(cfg?.pageSize) || 10)),
      siblingCount: Math.max(0, Math.min(3, Math.floor(Number(cfg?.siblingCount ?? 1)))),
      boundVariableId: cfg?.boundVariableId,
      boundVariableName: cfg?.boundVariableName,
      inheritGlobalTheme: cfg?.inheritGlobalTheme ?? true,
      textColor: cfg?.textColor || '#e2e8f0',
      fontSize: cfg?.fontSize ?? 13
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
    try {
      const varsObj = globalVars ?? {}
      const scope = buildScopeEntries(varsObj, ['data', 'config', 'vars'])
      const fn = new Function('data', 'config', 'vars', ...scope.names, code)
      const res = fn(runtimePayload, baseConfig, varsObj, ...scope.values)
      if (typeof res === 'number' && Number.isFinite(res)) {
        return {
          ...baseConfig,
          total: Math.max(1, Math.floor(res))
        }
      }
      if (res && typeof res === 'object') {
        const obj = res as Partial<PaginationElementConfig>
        const nextTotal =
          obj.total !== undefined && Number.isFinite(Number(obj.total))
            ? Math.max(1, Math.floor(Number(obj.total)))
            : baseConfig.total
        const nextPageSize =
          obj.pageSize !== undefined && Number.isFinite(Number(obj.pageSize))
            ? Math.max(1, Math.floor(Number(obj.pageSize)))
            : baseConfig.pageSize
        const nextCurrent =
          obj.currentPage !== undefined && Number.isFinite(Number(obj.currentPage))
            ? Math.max(1, Math.floor(Number(obj.currentPage)))
            : baseConfig.currentPage
        return {
          ...baseConfig,
          total: nextTotal,
          pageSize: nextPageSize,
          currentPage: nextCurrent
        }
      }
      return baseConfig
    } catch {
      return baseConfig
    }
  }

  public toJSON(): PaginationElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'pagination',
      paginationConfig: JSON.parse(JSON.stringify(this.paginationConfig))
    }
  }
}
