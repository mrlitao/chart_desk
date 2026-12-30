/// <reference path="./types/global.d.ts" />
import type { App, Plugin } from 'vue'
import './styles/index.css'

// 1. Core Class Engine Exports
export { ChartDeskEngine } from './core/engine/ChartDeskEngine'
export { CanvasModel, type AnyElementInstance } from './core/engine/CanvasModel'
export { SelectionManager, type SelectionStateType } from './core/engine/SelectionManager'
export { AlignmentEngine, type UnitResolveContext } from './core/engine/AlignmentEngine'
export { HistoryManager } from './core/engine/HistoryManager'
export { SchemaSerializer } from './core/engine/SchemaSerializer'

// 2. Element Classes
export { BaseElement } from './core/elements/BaseElement'
export { ChartElement } from './core/elements/ChartElement'
export { TextElement, TEXT_GRADIENT_PRESETS, type TextGradientPreset } from './core/elements/TextElement'
export { SvgElement } from './core/elements/SvgElement'
export { DataVElement } from './core/elements/DataVElement'
export { DatePickerElement } from './core/elements/DatePickerElement'
export { InputElement } from './core/elements/InputElement'
export { PaginationElement } from './core/elements/PaginationElement'
export { RadioGroupElement } from './core/elements/RadioGroupElement'
export { TabsElement } from './core/elements/TabsElement'
export { ToggleGroupElement } from './core/elements/ToggleGroupElement'
export { TableElement } from './core/elements/TableElement'
export { ImageElement } from './core/elements/ImageElement'
export { VideoElement } from './core/elements/VideoElement'
export { IframeElement } from './core/elements/IframeElement'
export {
  dispatchIframeBridgeMessage,
  registerIframeBridgeSender,
  type IframeBridgeEnvelope
} from './core/bridge/iframeBridge'

// 3. Option Merger, Themes, Fonts, Runtime Utilities & Presets
export { OptionMerger } from './core/option/OptionMerger'
export {
  stringifyJsObject,
  parseRelaxedObject,
  formatRelaxedObjectCode,
  isUnquotedKeyAllowed
} from './utils/jsObjectCodec'
export {
  buildGlobalVariableMap,
  evaluateVariableCode,
  validateVariableName
} from './core/engine/GlobalVariableRuntime'
export {
  resolveProtocolParams,
  appendQueryParams,
  buildProtocolBody
} from './core/datasource/paramResolver'
export { useThemeMode } from './composables/useThemeMode'
export { useGlobalLoading, showGlobalLoading, hideGlobalLoading } from './composables/useGlobalLoading'
export { createDefaultGlobalOption } from './core/option/defaultGlobalOption'
export { ECHARTS_THEME_PRESETS, type EChartsThemeStylePreset } from './core/option/echartsThemes'
export { FONT_FAMILY_PRESETS, DEFAULT_FONT_FAMILY, type FontPresetOption } from './core/presets/fontPresets'
export { PresetRegistry, type PresetItem } from './core/presets/PresetRegistry'
export { BUILTIN_MODULAR_PRESETS } from './presets'

// 4. Multi-Protocol Data Connectors (HTTP / SSE / MQTT / WebSocket)
export { DataSourceManager } from './core/datasource/DataSourceManager'
export { BaseDataConnector, type DataListener, type ConnectorStatus } from './core/datasource/BaseDataConnector'
export { HttpConnector } from './core/datasource/HttpConnector'
export { SseConnector } from './core/datasource/SseConnector'
export { MqttConnector } from './core/datasource/MqttConnector'
export { WsConnector } from './core/datasource/WsConnector'
export { useHTTP, createHttpSession, type HttpSessionOptions, type HttpSession } from './hooks/useHTTP.hook'
export { useSSE, createSseSession, type SseSessionOptions, type SseSession } from './hooks/useSSE.hook'
export { useMQTT, createMqttSession, type MqttSessionOptions, type MqttSession } from './hooks/useMQTT.hook'
export { useWS, createWsSession, type WsSessionOptions, type WsSession } from './hooks/useWS.hook'

// 5. TypeScript Schema & Interfaces
export type * from './core/types/schema'

// 6. Vue 3 Components (Edit & Preview Components + Monaco Editor + ColorPicker + DataV)
import ChartEditor from './components/editor/ChartEditor.vue'
import ChartRenderer from './components/renderer/ChartRenderer.vue'
import ElementNodeView from './components/renderer/ElementNodeView.vue'
import DataVNodeRenderer from './components/datav/DataVNodeRenderer.vue'
import MonacoCodeEditor from './components/code-editor/MonacoCodeEditor.vue'
import ColorPicker from './components/ui/ColorPicker.vue'
import SvgIcon from './components/ui/SvgIcon.vue'

export {
  ChartEditor,
  ChartRenderer,
  ElementNodeView,
  DataVNodeRenderer,
  MonacoCodeEditor,
  ColorPicker,
  SvgIcon
}

// 7. Vue 3 Plugin Installer for global registration
export const ChartDeskPlugin: Plugin = {
  install(app: App) {
    app.component('ChartEditor', ChartEditor)
    app.component('ChartRenderer', ChartRenderer)
    app.component('ElementNodeView', ElementNodeView)
    app.component('MonacoCodeEditor', MonacoCodeEditor)
    app.component('DataVNodeRenderer', DataVNodeRenderer)
    app.component('ColorPicker', ColorPicker)
    app.component('SvgIcon', SvgIcon)
  }
}

export default ChartDeskPlugin
