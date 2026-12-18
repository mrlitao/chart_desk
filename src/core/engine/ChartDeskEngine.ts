import type {
  AlignDirection,
  AnyElementSchema,
  ChartDeskSchema,
  DataSourceConfig,
  DistributeDirection,
  MatchSizeDirection
} from '../types/schema'
import { CanvasModel, type AnyElementInstance } from './CanvasModel'
import { DatePickerElement } from '../elements/DatePickerElement'
import { buildGlobalVariableMap } from './GlobalVariableRuntime'
import { SelectionManager } from './SelectionManager'
import { AlignmentEngine, type UnitResolveContext } from './AlignmentEngine'
import { pxDeltaToUnit, resolveCanvasPixelSize, resolveElementUnitPx } from '../../utils/unit'
import { stringifyJsObject } from '../../utils/jsObjectCodec'
import { SchemaSerializer } from './SchemaSerializer'
import { OptionMerger } from '../option/OptionMerger'
import { DataSourceManager } from '../datasource/DataSourceManager'
import { PresetRegistry } from '../presets/PresetRegistry'
import { HistoryManager } from './HistoryManager'

export class ChartDeskEngine {
  public canvas: CanvasModel
  public selection: SelectionManager
  public alignment: AlignmentEngine
  public serializer: SchemaSerializer
  public optionMerger: OptionMerger
  public dataSources: DataSourceManager
  public presets: PresetRegistry
  public clipboard: AnyElementSchema[] = []
  public history = new HistoryManager()

  constructor(initialSchema?: ChartDeskSchema) {
    this.selection = new SelectionManager()
    this.alignment = new AlignmentEngine()
    this.serializer = new SchemaSerializer()
    this.optionMerger = new OptionMerger()
    this.dataSources = new DataSourceManager()
    this.presets = new PresetRegistry(true)

    if (initialSchema) {
      this.canvas = this.serializer.deserialize(initialSchema)
      for (const el of this.canvas.elements) {
        this.ensureBoundVariableForElement(el)
      }
    } else {
      this.canvas = new CanvasModel()
      this.initDefaultDemoScene()
    }

    this.dataSources.setVariableResolver(() =>
      buildGlobalVariableMap(this.canvas.globalVariables)
    )
    this.syncDataSources()
    this.history.reset(this.serializer.serialize(this.canvas))
  }

  /** Record the current canvas state into undo history (no-op if unchanged). */
  public commitHistory(): void {
    this.history.commit(this.serializer.serialize(this.canvas))
  }

  private restoreSnapshot(schema: ChartDeskSchema | null): boolean {
    if (!schema) return false
    const keep = [...this.selection.selectedIds]
    this.dataSources.disposeAll()
    this.canvas = this.serializer.deserialize(schema)
    for (const el of this.canvas.elements) {
      this.ensureBoundVariableForElement(el)
    }
    this.syncDataSources()
    this.selection.selectMultiple(keep.filter((id) => this.canvas.getElementById(id)))
    return true
  }

  public undo(): boolean {
    if (!this.history.canRedo) {
      this.commitHistory()
    }
    return this.restoreSnapshot(this.history.undo())
  }

  public redo(): boolean {
    return this.restoreSnapshot(this.history.redo())
  }

  public get selectedElements(): AnyElementInstance[] {
    const idSet = new Set(this.selection.selectedIds)
    return this.canvas.elements.filter((el) => idSet.has(el.id))
  }

  public get activeSingleElement(): AnyElementInstance | null {
    if (this.selection.selectedIds.length !== 1) return null
    return this.canvas.getElementById(this.selection.selectedIds[0]) ?? null
  }

  public addElementFromPreset(
    presetKey: string,
    position?: { x: number; y: number }
  ): AnyElementInstance {
    const count = this.canvas.elements.length
    const pos = position ?? {
      x: 40 + ((count * 32) % 320),
      y: 80 + ((count * 28) % 240)
    }
    const maxZ = this.canvas.elements.reduce((max, el) => Math.max(max, el.frame.zIndex), 0)
    const schema = this.presets.createElementSchema(presetKey, pos, maxZ + 1)
    const instance = CanvasModel.instantiateElement(schema)
    this.canvas.addElement(instance)
    this.ensureBoundVariableForElement(instance)
    this.selection.selectSingle(instance.id)
    this.commitHistory()
    return instance
  }

  /**
   * Ensures component-bound locked global variables exist and stay in sync
   * (e.g., DatePickerElement automatically creates a locked global variable).
   */
  public ensureBoundVariableForElement(el: AnyElementInstance): void {
    this.canvas.syncElementBoundVariable(el)
  }

  /**
   * Updates any bound interactive control's global variable and notifies
   * dependent data sources when its value, options, or element name changes.
   */
  public syncBoundControlVariable(el: AnyElementInstance): string | undefined {
    const varName = this.canvas.syncElementBoundVariable(el)
    if (varName) {
      this.dataSources.notifyVariableChanged(varName)
    }
    return varName
  }

  /**
   * Updates a DatePickerElement's bound global variable when its value, mode,
   * valueFormat, or element name changes.
   */
  public syncDatePickerVariable(el: DatePickerElement): string | undefined {
    return this.syncBoundControlVariable(el)
  }

  private clearClonedBoundVariable(schema: AnyElementSchema): void {
    schema.frame.locked = false
    if (schema.dataBinding?.customSource) {
      schema.dataBinding.customSource.id = `custom_${schema.id}`
    }
    switch (schema.type) {
      case 'date-picker':
        schema.datePickerConfig.boundVariableId = undefined
        schema.datePickerConfig.boundVariableName = undefined
        break
      case 'input':
        schema.inputConfig.boundVariableId = undefined
        schema.inputConfig.boundVariableName = undefined
        break
      case 'pagination':
        schema.paginationConfig.boundVariableId = undefined
        schema.paginationConfig.boundVariableName = undefined
        break
      case 'radio-group':
        schema.radioGroupConfig.boundVariableId = undefined
        schema.radioGroupConfig.boundVariableName = undefined
        break
      case 'tabs':
        schema.tabsConfig.boundVariableId = undefined
        schema.tabsConfig.boundVariableName = undefined
        break
      case 'toggle-group':
        schema.toggleGroupConfig.boundVariableId = undefined
        schema.toggleGroupConfig.boundVariableName = undefined
        break
    }
  }

  private offsetFrameByPx(
    frame: AnyElementSchema['frame'],
    dxPx: number,
    dyPx: number,
    ctx: UnitResolveContext
  ): void {
    const dx = pxDeltaToUnit(
      dxPx,
      frame.xUnit,
      ctx.canvasWidthPx,
      ctx.viewportWidthPx,
      ctx.viewportHeightPx
    )
    const dy = pxDeltaToUnit(
      dyPx,
      frame.yUnit,
      ctx.canvasHeightPx,
      ctx.viewportWidthPx,
      ctx.viewportHeightPx
    )
    frame.x = Math.round((frame.x + dx) * 100) / 100
    frame.y = Math.round((frame.y + dy) * 100) / 100
  }

  public duplicateSelected(): AnyElementInstance[] {
    const duplicated: AnyElementInstance[] = []
    const maxZ = this.canvas.elements.reduce((max, el) => Math.max(max, el.frame.zIndex), 0)
    let offsetZ = 1
    const ctx = this.getUnitContext()

    for (const el of this.selectedElements) {
      const clonedSchema = el.toJSON()
      clonedSchema.id = `el_${el.type}_${Date.now()}_${offsetZ}_${Math.random().toString(36).slice(2, 6)}`
      clonedSchema.name = `${el.name} (副本)`
      this.offsetFrameByPx(clonedSchema.frame, 24, 24, ctx)
      clonedSchema.frame.zIndex = maxZ + offsetZ++
      this.clearClonedBoundVariable(clonedSchema)
      const inst = CanvasModel.instantiateElement(clonedSchema)
      this.canvas.addElement(inst)
      this.ensureBoundVariableForElement(inst)
      duplicated.push(inst)
    }

    if (duplicated.length > 0) {
      this.selection.selectMultiple(duplicated.map((d) => d.id))
      this.commitHistory()
    }
    return duplicated
  }

  public removeElementById(id: string): void {
    if (!this.canvas.getElementById(id)) return
    this.dataSources.unbindCustomElement(id)
    this.canvas.removeElements([id])
    this.selection.removeId(id)
    this.commitHistory()
  }

  public removeSelectedElements(): void {
    if (this.selection.selectedIds.length === 0) return
    for (const id of this.selection.selectedIds) {
      this.dataSources.unbindCustomElement(id)
    }
    this.canvas.removeElements(this.selection.selectedIds)
    this.selection.selectCanvas()
    this.commitHistory()
  }

  public getUnitContext(): UnitResolveContext {
    const viewportWidthPx = typeof window !== 'undefined' && window.innerWidth > 0 ? window.innerWidth : 1920
    const viewportHeightPx = typeof window !== 'undefined' && window.innerHeight > 0 ? window.innerHeight : 1080
    const canvasPx = resolveCanvasPixelSize(
      this.canvas.width,
      this.canvas.widthUnit,
      this.canvas.height,
      this.canvas.heightUnit,
      viewportWidthPx,
      viewportHeightPx
    )
    return {
      canvasWidthPx: canvasPx.width,
      canvasHeightPx: canvasPx.height,
      viewportWidthPx,
      viewportHeightPx
    }
  }

  public alignSelectedToCanvas(direction: AlignDirection): void {
    const targets = this.selectedElements
    if (targets.length === 0) return
    this.alignment.alignToCanvas(targets, direction, this.getUnitContext())
    this.commitHistory()
  }

  public alignSelectedElements(direction: AlignDirection): void {
    const targets = this.selectedElements
    if (targets.length < 2) return
    this.alignment.alignElements(targets, direction, this.getUnitContext())
    this.commitHistory()
  }

  public distributeSelectedElements(direction: DistributeDirection): void {
    const targets = this.selectedElements
    if (targets.length < 3) return
    this.alignment.distributeElements(targets, direction, this.getUnitContext())
    this.commitHistory()
  }

  public matchSelectedElementsSize(direction: MatchSizeDirection): void {
    const targets = this.selectedElements
    if (targets.length < 2) return
    this.alignment.matchSize(targets, direction, this.getUnitContext())
    this.commitHistory()
  }

  public copySelected(): number {
    const targets = this.selectedElements
    if (targets.length === 0) return 0
    this.clipboard = targets.map((el) => el.toJSON())
    return this.clipboard.length
  }

  public pasteClipboard(targetPosition?: { x: number; y: number }): AnyElementInstance[] {
    if (this.clipboard.length === 0) return []
    const pasted: AnyElementInstance[] = []
    const maxZ = this.canvas.elements.reduce((max, el) => Math.max(max, el.frame.zIndex), 0)
    let offsetZ = 1
    const ctx = this.getUnitContext()

    const minXPx = Math.min(
      ...this.clipboard.map((s) =>
        resolveElementUnitPx(
          s.frame.x,
          s.frame.xUnit,
          ctx.canvasWidthPx,
          ctx.viewportWidthPx,
          ctx.viewportHeightPx
        )
      )
    )
    const minYPx = Math.min(
      ...this.clipboard.map((s) =>
        resolveElementUnitPx(
          s.frame.y,
          s.frame.yUnit,
          ctx.canvasHeightPx,
          ctx.viewportWidthPx,
          ctx.viewportHeightPx
        )
      )
    )

    for (const item of this.clipboard) {
      const cloned: AnyElementSchema = JSON.parse(JSON.stringify(item))
      cloned.id = `el_${cloned.type}_${Date.now()}_${offsetZ}_${Math.random().toString(36).slice(2, 6)}`
      cloned.name = `${item.name} (粘贴)`
      if (targetPosition) {
        const itemXPx = resolveElementUnitPx(
          item.frame.x,
          item.frame.xUnit,
          ctx.canvasWidthPx,
          ctx.viewportWidthPx,
          ctx.viewportHeightPx
        )
        const itemYPx = resolveElementUnitPx(
          item.frame.y,
          item.frame.yUnit,
          ctx.canvasHeightPx,
          ctx.viewportWidthPx,
          ctx.viewportHeightPx
        )
        const targetXPx = targetPosition.x + (itemXPx - minXPx)
        const targetYPx = targetPosition.y + (itemYPx - minYPx)
        cloned.frame.x =
          Math.round(
            pxDeltaToUnit(
              targetXPx,
              cloned.frame.xUnit,
              ctx.canvasWidthPx,
              ctx.viewportWidthPx,
              ctx.viewportHeightPx
            ) * 100
          ) / 100
        cloned.frame.y =
          Math.round(
            pxDeltaToUnit(
              targetYPx,
              cloned.frame.yUnit,
              ctx.canvasHeightPx,
              ctx.viewportWidthPx,
              ctx.viewportHeightPx
            ) * 100
          ) / 100
      } else {
        this.offsetFrameByPx(cloned.frame, 24, 24, ctx)
      }
      cloned.frame.zIndex = maxZ + offsetZ++
      this.clearClonedBoundVariable(cloned)
      const inst = CanvasModel.instantiateElement(cloned)
      this.canvas.addElement(inst)
      this.ensureBoundVariableForElement(inst)
      pasted.push(inst)
    }

    // Update clipboard offset so consecutive Ctrl+V cascades nicely
    if (!targetPosition) {
      for (const item of this.clipboard) {
        this.offsetFrameByPx(item.frame, 24, 24, ctx)
      }
    }

    if (pasted.length > 0) {
      this.selection.selectMultiple(pasted.map((p) => p.id))
      this.commitHistory()
    }
    return pasted
  }

  public nudgeSelected(dx: number, dy: number): void {
    const ctx = this.getUnitContext()
    for (const el of this.selectedElements) {
      if (el.frame.locked) continue
      const deltaX = pxDeltaToUnit(
        dx,
        el.frame.xUnit,
        ctx.canvasWidthPx,
        ctx.viewportWidthPx,
        ctx.viewportHeightPx
      )
      const deltaY = pxDeltaToUnit(
        dy,
        el.frame.yUnit,
        ctx.canvasHeightPx,
        ctx.viewportWidthPx,
        ctx.viewportHeightPx
      )
      el.setPosition(
        Math.round((el.frame.x + deltaX) * 100) / 100,
        Math.round((el.frame.y + deltaY) * 100) / 100
      )
    }
  }

  public selectAll(): void {
    const visibleIds = this.canvas.elements.filter((el) => el.frame.visible).map((el) => el.id)
    this.selection.selectMultiple(visibleIds)
  }

  public bringSelectedToFront(): void {
    const targets = [...this.selectedElements].sort((a, b) => a.frame.zIndex - b.frame.zIndex)
    if (targets.length === 0) return
    let maxZ = this.canvas.elements.reduce((max, el) => Math.max(max, el.frame.zIndex), 0)
    for (const el of targets) {
      maxZ = Math.min(9999, maxZ + 1)
      el.frame.zIndex = maxZ
    }
    this.commitHistory()
  }

  public bringSelectedForward(): void {
    const targets = this.selectedElements
    if (targets.length === 0) return
    for (const el of targets) {
      el.frame.zIndex = Math.min(9999, el.frame.zIndex + 1)
    }
    this.commitHistory()
  }

  public sendSelectedBackward(): void {
    const targets = this.selectedElements
    if (targets.length === 0) return
    for (const el of targets) {
      el.frame.zIndex = Math.max(1, el.frame.zIndex - 1)
    }
    this.commitHistory()
  }

  public sendSelectedToBack(): void {
    const targets = [...this.selectedElements].sort((a, b) => a.frame.zIndex - b.frame.zIndex)
    if (targets.length === 0) return
    const targetIds = new Set(targets.map((t) => t.id))
    for (const el of this.canvas.elements) {
      if (!targetIds.has(el.id)) {
        el.frame.zIndex = Math.min(9999, el.frame.zIndex + targets.length)
      }
    }
    targets.forEach((el, idx) => {
      el.frame.zIndex = idx + 1
    })
    this.commitHistory()
  }

  public syncDataSources(): void {
    this.dataSources.syncGlobalSources(this.canvas.globalDataSources)
    this.dataSources.connectEnabledGlobalSources()
  }

  public exportJSON(): ChartDeskSchema {
    return this.serializer.serialize(this.canvas)
  }

  public exportJSONString(pretty = true): string {
    const schema = this.exportJSON()
    return pretty ? stringifyJsObject(schema, 2) : JSON.stringify(schema)
  }

  public loadJSON(input: string | ChartDeskSchema): void {
    // Validate & deserialize first so malformed input never tears down active connections
    const nextCanvas = this.serializer.deserialize(input)
    this.dataSources.disposeAll()
    this.canvas = nextCanvas
    for (const el of this.canvas.elements) {
      this.ensureBoundVariableForElement(el)
    }
    this.selection.selectCanvas()
    this.syncDataSources()
    this.commitHistory()
  }

  public resetToDefault(): void {
    this.dataSources.disposeAll()
    this.selection.selectCanvas()
    this.canvas = new CanvasModel()
    this.initDefaultDemoScene()
    this.syncDataSources()
    this.commitHistory()
  }

  public dispose(): void {
    this.dataSources.disposeAll()
  }

  public initDefaultDemoScene(): void {
    const globalSources: DataSourceConfig[] = [
      {
        id: 'ds_http_revenue',
        name: '营收统计 HTTP 轮询',
        protocol: 'http',
        enabled: true,
        http: {
          url: 'mock://api/v1/revenue-metrics',
          method: 'GET',
          headers: { Accept: 'application/json' },
          interval: 8000
        },
        mockDataJson: stringifyJsObject(
          {
            categories: ['1月', '2月', '3月', '4月', '5月', '6月'],
            values: [165, 230, 192, 140, 260, 310]
          },
          2
        )
      },
      {
        id: 'ds_sse_qps',
        name: '核心网关 SSE 实时流',
        protocol: 'sse',
        enabled: true,
        sse: {
          url: 'mock://api/v1/sse-gateway-stream',
          method: 'GET',
          headers: { Authorization: 'Bearer demo-token' },
          eventName: 'message',
          retryInterval: 5000
        },
        mockDataJson: stringifyJsObject(
          {
            timestamps: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'],
            qps: [880, 1020, 960, 1280, 1420, 1510],
            baseline: [640, 720, 710, 860, 980, 1060]
          },
          2
        )
      },
      {
        id: 'ds_mqtt_iot',
        name: '设备遥测 MQTT 总线',
        protocol: 'mqtt',
        enabled: true,
        mqtt: {
          brokerUrl: 'mock://broker.emqx.io:8084/mqtt',
          topic: 'chartdesk/cluster/load',
          clientId: 'chartdesk_demo_01',
          qos: 0
        },
        mockDataJson: stringifyJsObject(
          {
            cpuLoad: 74,
            statusText: '● MQTT 遥测流已同步 (CPU 74%)'
          },
          2
        )
      }
    ]

    this.canvas.globalDataSources = globalSources

    // 1. Header Gradient Title Text
    const titleSchema = this.presets.createElementSchema('text-heading', { x: 32, y: 18 }, 1)
    titleSchema.frame.width = 580
    titleSchema.frame.height = 56
    this.canvas.addElement(CanvasModel.instantiateElement(titleSchema))

    // 2. Live DateTime Clock Text
    const clockSchema = this.presets.createElementSchema('datetime-clock', { x: 628, y: 18 }, 2)
    clockSchema.frame.width = 250
    clockSchema.frame.height = 56
    this.canvas.addElement(CanvasModel.instantiateElement(clockSchema))

    // 3. DataV Sci-Fi Button / Status Badge
    const dvBtnSchema = this.presets.createElementSchema('button-scifi-1', { x: 894, y: 20 }, 3)
    dvBtnSchema.frame.width = 160
    dvBtnSchema.frame.height = 52
    this.canvas.addElement(CanvasModel.instantiateElement(dvBtnSchema))

    // 4. Status Badge Text bound to MQTT
    const badgeSchema = this.presets.createElementSchema('text-badge', { x: 1068, y: 20 }, 4)
    badgeSchema.frame.width = 180
    badgeSchema.frame.height = 52
    badgeSchema.dataBinding = {
      mode: 'global',
      globalSourceId: 'ds_mqtt_iot',
      callbackCode: `if (data && data.statusText) {\n  return data.statusText;\n}\nreturn text;`
    }
    this.canvas.addElement(CanvasModel.instantiateElement(badgeSchema))

    // 5. Bar Chart bound to Global HTTP source
    const barSchema = this.presets.createElementSchema('bar-basic', { x: 32, y: 92 }, 5)
    barSchema.frame.width = 596
    barSchema.frame.height = 310
    barSchema.dataBinding = {
      mode: 'global',
      globalSourceId: 'ds_http_revenue',
      callbackCode: `if (data && Array.isArray(data.values)) {\n  const x0 = Array.isArray(option.xAxis) ? option.xAxis[0] : option.xAxis;\n  if (Array.isArray(data.categories) && x0) {\n    x0.data = data.categories;\n  }\n  if (option.series?.[0]) {\n    option.series[0].data = data.values;\n  }\n}\nreturn option;`
    }
    this.canvas.addElement(CanvasModel.instantiateElement(barSchema))

    // 6. Smooth Line Chart bound to Global SSE source
    const lineSchema = this.presets.createElementSchema('line-smooth', { x: 652, y: 92 }, 6)
    lineSchema.frame.width = 596
    lineSchema.frame.height = 310
    lineSchema.dataBinding = {
      mode: 'global',
      globalSourceId: 'ds_sse_qps',
      callbackCode: `if (data && Array.isArray(data.qps)) {\n  if (option.series?.[0]) option.series[0].data = data.qps;\n  if (option.series?.[1] && Array.isArray(data.baseline)) option.series[1].data = data.baseline;\n}\nreturn option;`
    }
    this.canvas.addElement(CanvasModel.instantiateElement(lineSchema))

    // 7. Doughnut Pie Chart
    const pieSchema = this.presets.createElementSchema('pie-doughnut', { x: 32, y: 422 }, 7)
    pieSchema.frame.width = 400
    pieSchema.frame.height = 306
    this.canvas.addElement(CanvasModel.instantiateElement(pieSchema))

    // 8. Radar Chart
    const radarSchema = this.presets.createElementSchema('radar-multi', { x: 452, y: 422 }, 8)
    radarSchema.frame.width = 400
    radarSchema.frame.height = 306
    this.canvas.addElement(CanvasModel.instantiateElement(radarSchema))

    // 9. Gauge Chart bound to Global MQTT source
    const gaugeSchema = this.presets.createElementSchema('gauge-speed', { x: 872, y: 422 }, 9)
    gaugeSchema.frame.width = 376
    gaugeSchema.frame.height = 306
    gaugeSchema.dataBinding = {
      mode: 'global',
      globalSourceId: 'ds_mqtt_iot',
      callbackCode: `if (data && typeof data.cpuLoad === 'number' && option.series?.[0]?.data?.[0]) {\n  option.series[0].data[0].value = data.cpuLoad;\n}\nreturn option;`
    }
    this.canvas.addElement(CanvasModel.instantiateElement(gaugeSchema))
  }
}
