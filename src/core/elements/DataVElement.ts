import { BaseElement } from './BaseElement'
import { evaluateScopedCallback } from '../engine/GlobalVariableRuntime'
import type {
  ContainerBorderConfig,
  DataVElementConfig,
  DataVElementSchema
} from '../types/schema'

export const DEFAULT_DATAV_CALLBACK = [
  '// data 为数据协议返回的响应数据，config 为当前 DataV 组件配置',
  '// 可返回文本/数值 (自动更新 title) 或 { ...config, title, primaryColor }',
  'const nextTitle = data?.title ?? data?.data?.title ?? data?.value',
  'return nextTitle !== undefined && nextTitle !== null ? { ...config, title: String(nextTitle) } : config'
].join('\n')

/**
 * 将容器边框配置转换为 DataVNodeRenderer 可直接渲染的 DataVElementConfig
 */
export function toBorderDataVConfig(
  bc?: ContainerBorderConfig
): DataVElementConfig | null {
  if (!bc || !bc.variant) return null
  return {
    datavType: 'border',
    variant: bc.variant,
    primaryColor: bc.primaryColor || '#38bdf8',
    secondaryColor: bc.secondaryColor || '#1d4ed8',
    backgroundColor: bc.backgroundColor || 'transparent',
    title: bc.title,
    titleWidth: bc.titleWidth,
    fontSize: bc.fontSize,
    textColor: bc.textColor,
    duration: bc.duration ?? 3,
    reverse: bc.reverse
  }
}

export class DataVElement extends BaseElement<DataVElementSchema> {
  public readonly type = 'datav' as const
  public datavConfig: DataVElementConfig

  constructor(schema: DataVElementSchema) {
    super(schema)
    const cfg = schema.datavConfig
    this.datavConfig = {
      ...cfg,
      datavType: cfg?.datavType || 'border',
      variant: cfg?.variant || 'border-box-1',
      primaryColor: cfg?.primaryColor || '#38bdf8',
      secondaryColor: cfg?.secondaryColor || '#1d4ed8'
    }
  }

  public updateConfig(patch: Partial<DataVElementConfig>): void {
    this.datavConfig = { ...this.datavConfig, ...patch }
  }

  /**
   * Evaluates dataBinding.callbackCode against incoming protocol payload to dynamically
   * update title or visual properties on the DataV component.
   */
  public resolveRuntimeConfig(
    runtimePayload?: unknown,
    globalVars?: Record<string, unknown>
  ): DataVElementConfig {
    if (runtimePayload === undefined || this.dataBinding.mode === 'none') {
      return this.datavConfig
    }
    const code = this.dataBinding.callbackCode?.trim()
    if (!code) return this.datavConfig

    const baseConfig: DataVElementConfig = { ...this.datavConfig }
    const evaluated = evaluateScopedCallback(code, 'config', runtimePayload, baseConfig, globalVars)
    if (!evaluated.ok) return baseConfig
    const res = evaluated.value
    if (typeof res === 'string' || (typeof res === 'number' && Number.isFinite(res))) {
      return {
        ...baseConfig,
        title: String(res)
      }
    }
    if (res && typeof res === 'object' && !Array.isArray(res)) {
      const next = res as Partial<DataVElementConfig>
      return {
        ...baseConfig,
        ...next,
        datavType: next.datavType || baseConfig.datavType,
        variant: next.variant || baseConfig.variant
      }
    }
    return baseConfig
  }

  public toJSON(): DataVElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'datav',
      datavConfig: { ...this.datavConfig }
    }
  }
}
