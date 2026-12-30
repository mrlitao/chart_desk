import type { PresetItem } from '@/core/types/schema'
import { DEFAULT_IFRAME_BRIDGE_HANDLER } from '@/core/elements/IframeElement'

export const preset: PresetItem = {
  key: 'embed-iframe',
  name: '外部网页 (Iframe)',
  category: 'iframe',
  subCategory: '媒体与嵌入',
  description: '嵌入外部地图、3D 场景或炫酷网页，内置 postMessage Bridge 双向变量通信',
  defaultSize: { width: 520, height: 340 },
  defaultStyle: {
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.25)',
    padding: 0
  },
  iframeConfig: {
    src: '',
    title: '外部嵌入网页',
    sandbox: 'allow-scripts allow-same-origin allow-forms allow-popups',
    allowFullscreen: true,
    enableBridge: true,
    bridgeChannel: 'chart-desk-bridge',
    bridgeTargetOrigin: '*',
    bridgeSyncVariables: true,
    bridgeMessageHandlerCode: DEFAULT_IFRAME_BRIDGE_HANDLER
  }
}

export default preset
