import { BaseElement } from './BaseElement'
import { evaluateScopedCallback } from '../engine/GlobalVariableRuntime'
import type { IframeElementConfig, IframeElementSchema } from '../types/schema'

export const DEFAULT_IFRAME_BRIDGE_HANDLER = [
  '// message 为 iframe 通过 window.parent.postMessage 发来的 payload',
  '// context.setVariable(name, value) 可更新图纸全局变量并联动触发数据协议',
  'if (message && typeof message === "object" && message.type === "SET_VAR" && message.name) {',
  '  context.setVariable(message.name, message.value)',
  '}'
].join('\n')

export const DEFAULT_IFRAME_CALLBACK = [
  '// data 为数据协议返回的响应数据，config 为当前 iframe 配置',
  '// 可返回外部 URL 字符串，或返回 { ...config, src }',
  'const nextSrc = typeof data === "string" ? data : (data?.url ?? data?.src)',
  'return typeof nextSrc === "string" && nextSrc ? { ...config, src: nextSrc } : config'
].join('\n')

export class IframeElement extends BaseElement<IframeElementSchema> {
  public readonly type = 'iframe' as const
  public iframeConfig: IframeElementConfig

  constructor(schema: IframeElementSchema) {
    super(schema)
    const cfg = schema.iframeConfig
    this.iframeConfig = {
      src: typeof cfg?.src === 'string' ? cfg.src : '',
      title: typeof cfg?.title === 'string' ? cfg.title : '外部嵌入页面',
      sandbox:
        typeof cfg?.sandbox === 'string'
          ? cfg.sandbox
          : 'allow-scripts allow-same-origin allow-forms allow-popups',
      allowFullscreen: cfg?.allowFullscreen ?? true,
      enableBridge: cfg?.enableBridge ?? true,
      bridgeChannel: cfg?.bridgeChannel?.trim() || 'chart-desk-bridge',
      bridgeTargetOrigin: cfg?.bridgeTargetOrigin?.trim() || '*',
      bridgeSyncVariables: cfg?.bridgeSyncVariables ?? true,
      bridgeMessageHandlerCode:
        typeof cfg?.bridgeMessageHandlerCode === 'string'
          ? cfg.bridgeMessageHandlerCode
          : DEFAULT_IFRAME_BRIDGE_HANDLER
    }
  }

  public resolveRuntimeConfig(
    runtimePayload?: unknown,
    globalVars?: Record<string, unknown>
  ): IframeElementConfig {
    if (runtimePayload === undefined || this.dataBinding.mode === 'none') {
      return this.iframeConfig
    }
    const code = this.dataBinding.callbackCode?.trim()
    if (!code) return this.iframeConfig

    const baseConfig: IframeElementConfig = { ...this.iframeConfig }
    const evaluated = evaluateScopedCallback(code, 'config', runtimePayload, baseConfig, globalVars)
    if (!evaluated.ok) return baseConfig
    const res = evaluated.value
    if (typeof res === 'string') {
      return { ...baseConfig, src: res }
    }
    if (res && typeof res === 'object' && !Array.isArray(res)) {
      const obj = res as Partial<IframeElementConfig>
      return {
        ...baseConfig,
        ...(typeof obj.src === 'string' ? { src: obj.src } : {}),
        ...(typeof obj.title === 'string' ? { title: obj.title } : {})
      }
    }
    return baseConfig
  }

  public toJSON(): IframeElementSchema {
    return {
      ...this.toBaseJSON(),
      type: 'iframe',
      iframeConfig: { ...this.iframeConfig }
    }
  }
}
