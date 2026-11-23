<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  AlignLeft,
  AlignCenterHorizontal,
  AlignRight,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
  Columns3,
  Rows3,
  Plus,
  Trash2,
  Upload,
  Database,
  Sliders,
  Layers,
  Code2,
  Play,
  Maximize2,
  BringToFront,
  SendToBack,
  ArrowUp,
  ArrowDown,
  Clock,
  Sparkles,
  HelpCircle
} from 'lucide-vue-next'
import type {
  DataBindingMode,
  DataProtocol,
  DataSourceConfig,
  ElementLayoutMode,
  TextGradientType
} from '@/core/types/schema'
import type { ChartDeskEngine } from '@/core/engine/ChartDeskEngine'
import { ChartElement } from '@/core/elements/ChartElement'
import { TextElement, TEXT_GRADIENT_PRESETS, type TextGradientPreset } from '@/core/elements/TextElement'
import { SvgElement } from '@/core/elements/SvgElement'
import { DataVElement } from '@/core/elements/DataVElement'
import { FONT_FAMILY_PRESETS } from '@/core/presets/fontPresets'
import { SIZE_UNIT_OPTIONS } from '@/libs/options'
import { convertUnitValue } from '@/utils/unit'
import Tabs from '@/components/ui/Tabs.vue'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import Select from '@/components/ui/Select.vue'
import Switch from '@/components/ui/Switch.vue'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Tooltip from '@/components/ui/Tooltip.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import EChartsOptionEditor from './option-forms/EChartsOptionEditor.vue'
import ProtocolConfigFields from './datasource-forms/ProtocolConfigFields.vue'
import ElementStyleEditor from './inspector-forms/ElementStyleEditor.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'
import type { RightInspectorProps } from './types'

const props = withDefaults(defineProps<RightInspectorProps>(), {
  width: 390
})

const emit = defineEmits<{
  (e: 'change'): void
}>()

const canvasTab = ref<'basic' | 'data'>('basic')
const singleTab = ref<'layout' | 'option' | 'data'>('layout')
const expandedSourceId = ref<string | null>(
  props.engine.canvas.globalDataSources[0]?.id ?? null
)

const selectionType = computed(() => props.engine.selection.selectionType)
const activeElement = computed(() => props.engine.activeSingleElement)
const selectedElements = computed(() => props.engine.selectedElements)

watch(
  () => props.engine.selection.selectedIds,
  () => {
    if (selectionType.value === 'single' && !singleTab.value) {
      singleTab.value = 'layout'
    }
  }
)

const canvasTabs = computed(() => [
  { key: 'basic', label: '基础配置 & 全局Option' },
  {
    key: 'data',
    label: '全局数据协议',
    badge: props.engine.canvas.globalDataSources.length
  }
])

const singleTabs = computed(() => {
  const type = activeElement.value?.type
  const optionLabel =
    type === 'echarts'
      ? '图表 Option'
      : type === 'text'
        ? '文字与渐变'
        : type === 'datav'
          ? 'DataV 配置'
          : 'SVG 配置'
  return [
    { key: 'layout', label: '位置与外观' },
    { key: 'option', label: optionLabel },
    { key: 'data', label: '协议与回调' }
  ]
})

const sizeUnitOptions = SIZE_UNIT_OPTIONS

function applyCanvasSizePreset(
  w: number,
  h: number,
  wUnit: SizeUnit = 'px',
  hUnit: SizeUnit = 'px'
) {
  props.engine.canvas.width = w
  props.engine.canvas.height = h
  props.engine.canvas.widthUnit = wUnit
  props.engine.canvas.heightUnit = hUnit
  emit('change')
}

function applyElementSizePreset(w: number, h: number, unit: SizeUnit = '%') {
  const el = activeElement.value
  if (!el || el.frame.locked) return
  el.frame.widthUnit = unit
  el.frame.heightUnit = unit
  el.setSize(w, h)
  emit('change')
}

function handleCanvasUnitChange(axis: 'width' | 'height', nextUnit: SizeUnit) {
  const ctx = props.engine.getUnitContext()
  if (axis === 'width') {
    const prevUnit = props.engine.canvas.widthUnit || 'px'
    props.engine.canvas.width = Math.max(
      1,
      convertUnitValue(
        props.engine.canvas.width,
        prevUnit,
        nextUnit,
        ctx.viewportWidthPx,
        ctx.viewportWidthPx,
        ctx.viewportHeightPx
      )
    )
    props.engine.canvas.widthUnit = nextUnit
  } else {
    const prevUnit = props.engine.canvas.heightUnit || 'px'
    props.engine.canvas.height = Math.max(
      1,
      convertUnitValue(
        props.engine.canvas.height,
        prevUnit,
        nextUnit,
        ctx.viewportHeightPx,
        ctx.viewportWidthPx,
        ctx.viewportHeightPx
      )
    )
    props.engine.canvas.heightUnit = nextUnit
  }
  emit('change')
}

function handleElementUnitChange(prop: 'x' | 'y' | 'width' | 'height', nextUnit: SizeUnit) {
  const el = activeElement.value
  if (!el) return
  const ctx = props.engine.getUnitContext()
  if (prop === 'x') {
    const prevUnit = el.frame.xUnit || 'px'
    const nextVal = convertUnitValue(
      el.frame.x,
      prevUnit,
      nextUnit,
      ctx.canvasWidthPx,
      ctx.viewportWidthPx,
      ctx.viewportHeightPx
    )
    el.frame.xUnit = nextUnit
    el.setPosition(nextVal, el.frame.y)
  } else if (prop === 'y') {
    const prevUnit = el.frame.yUnit || 'px'
    const nextVal = convertUnitValue(
      el.frame.y,
      prevUnit,
      nextUnit,
      ctx.canvasHeightPx,
      ctx.viewportWidthPx,
      ctx.viewportHeightPx
    )
    el.frame.yUnit = nextUnit
    el.setPosition(el.frame.x, nextVal)
  } else if (prop === 'width') {
    const prevUnit = el.frame.widthUnit || 'px'
    const nextVal = Math.max(
      1,
      convertUnitValue(
        el.frame.width,
        prevUnit,
        nextUnit,
        ctx.canvasWidthPx,
        ctx.viewportWidthPx,
        ctx.viewportHeightPx
      )
    )
    el.frame.widthUnit = nextUnit
    el.setSize(nextVal, el.frame.height)
  } else {
    const prevUnit = el.frame.heightUnit || 'px'
    const nextVal = Math.max(
      1,
      convertUnitValue(
        el.frame.height,
        prevUnit,
        nextUnit,
        ctx.canvasHeightPx,
        ctx.viewportWidthPx,
        ctx.viewportHeightPx
      )
    )
    el.frame.heightUnit = nextUnit
    el.setSize(el.frame.width, nextVal)
  }
  emit('change')
}

function handleGlobalOptionChange() {
  const tf = props.engine.canvas.globalOption?.textStyle?.fontFamily
  if (typeof tf === 'string' && tf) {
    props.engine.canvas.fontFamily = tf
  }
  emit('change')
}

function handleBgImageUpload(event: Event, target: 'canvas' | 'single' | 'multi') {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    const result = String(reader.result || '')
    if (target === 'canvas') {
      props.engine.canvas.backgroundImage = result
    } else if (target === 'single' && activeElement.value) {
      activeElement.value.style.backgroundImage = result
    } else if (target === 'multi') {
      for (const el of selectedElements.value) {
        el.style.backgroundImage = result
      }
    }
    emit('change')
  }
  reader.readAsDataURL(file)
}

// Text Gradient Helpers
function applyTextGradientPreset(preset: TextGradientPreset) {
  const el = activeElement.value
  if (!(el instanceof TextElement)) return
  el.textConfig.enableGradient = true
  el.textConfig.gradientPresetKey = preset.key
  el.textConfig.gradientType = preset.type
  el.textConfig.gradientAngle = preset.angle
  el.textConfig.gradientStops = preset.stops.map((s) => ({ ...s }))
  emit('change')
}

function addTextGradientStop() {
  const el = activeElement.value
  if (!(el instanceof TextElement)) return
  if (!el.textConfig.gradientStops) {
    el.textConfig.gradientStops = []
  }
  el.textConfig.gradientStops.push({ color: '#38bdf8', offset: 100 })
  emit('change')
}

function removeTextGradientStop(idx: number) {
  const el = activeElement.value
  if (!(el instanceof TextElement) || !el.textConfig.gradientStops) return
  if (el.textConfig.gradientStops.length <= 2) return
  el.textConfig.gradientStops.splice(idx, 1)
  emit('change')
}

// Global Data Source Helpers (default HTTP; protocol can be changed inside item)
function addGlobalDataSource(protocol: DataProtocol = 'http') {
  const id = `ds_${protocol}_${Date.now().toString(36)}`
  const newSource: DataSourceConfig = {
    id,
    name: `全局协议 #${props.engine.canvas.globalDataSources.length + 1}`,
    protocol,
    enabled: true,
    loading: false,
    ...(protocol === 'http'
      ? {
          http: {
            url: 'http://localhost:30001/data',
            method: 'GET',
            headers: { Accept: 'application/json' },
            interval: 6000
          }
        }
      : protocol === 'sse'
        ? {
            sse: {
              url: 'http://localhost:30001/events',
              method: 'GET',
              headers: {},
              eventName: 'message',
              retryInterval: 5000
            }
          }
        : {
            mqtt: {
              brokerUrl: 'wss://broker.emqx.io:8084/mqtt',
              topic: 'chartdesk/custom/topic',
              qos: 0
            }
          })
  }

  props.engine.canvas.addGlobalDataSource(newSource)
  props.engine.syncDataSources()
  expandedSourceId.value = id
  emit('change')
}

function getSourceStatusMeta(sourceId: string): { label: string; badgeClass: string; count: number } {
  const st = props.engine.dataSources.getSourceStatus(sourceId)
  if (!st) {
    return { label: '空闲', badgeClass: 'bg-zinc-500/20 text-muted-foreground', count: 0 }
  }
  if (st.status === 'connecting') {
    return { label: '请求中', badgeClass: 'bg-sky-500 text-white', count: st.requestCount }
  }
  if (st.status === 'connected') {
    return { label: '正常', badgeClass: 'bg-[#22C55E] text-white', count: st.requestCount }
  }
  if (st.status === 'error') {
    return { label: '异常', badgeClass: 'bg-destructive text-white', count: st.requestCount }
  }
  if (st.status === 'closed') {
    return { label: '已关闭', badgeClass: 'bg-zinc-500/20 text-muted-foreground', count: st.requestCount }
  }
  return { label: '空闲', badgeClass: 'bg-zinc-500/20 text-muted-foreground', count: st.requestCount }
}

const globalDataStats = computed(() => {
  return props.engine.dataSources.getStats(props.engine.canvas.globalDataSources)
})

function removeGlobalDataSource(id: string) {
  props.engine.canvas.removeGlobalDataSource(id)
  props.engine.syncDataSources()
  if (expandedSourceId.value === id) {
    expandedSourceId.value = props.engine.canvas.globalDataSources[0]?.id ?? null
  }
  emit('change')
}

function testGlobalDataSource(source: DataSourceConfig) {
  props.engine.syncDataSources()
  props.engine.dataSources.triggerSourceTest(source.id)
  emit('change')
}

function setElementBindingMode(mode: DataBindingMode) {
  const el = activeElement.value
  if (!el) return
  el.dataBinding.mode = mode
  if (mode === 'global' && !el.dataBinding.globalSourceId) {
    el.dataBinding.globalSourceId = props.engine.canvas.globalDataSources[0]?.id
  }
  if (mode === 'custom' && !el.dataBinding.customSource) {
    el.dataBinding.customSource = {
      id: `custom_${el.id}`,
      name: `${el.name} 独立数据源`,
      protocol: 'http',
      enabled: true,
      http: {
        url: 'mock://api/v1/standalone-data',
        method: 'GET',
        headers: { Accept: 'application/json' },
        interval: 5000
      },
      mockDataJson: JSON.stringify(
        {
          values: [210, 185, 290, 340, 275, 410]
        },
        null,
        2
      )
    }
  }
  emit('change')
}

function triggerElementDataTest() {
  const el = activeElement.value
  if (!el) return
  if (el.dataBinding.mode === 'global' && el.dataBinding.globalSourceId) {
    props.engine.syncDataSources()
    props.engine.dataSources.triggerSourceTest(el.dataBinding.globalSourceId)
  } else if (el.dataBinding.mode === 'custom' && el.dataBinding.customSource) {
    el.dataBinding = {
      ...el.dataBinding,
      customSource: { ...el.dataBinding.customSource }
    }
  }
  emit('change')
}

function updateMultiStyle(key: string, val: any) {
  for (const el of selectedElements.value) {
    ;(el.style as any)[key] = val
  }
  emit('change')
}
</script>

<template>
  <aside
    class="flex h-full shrink-0 flex-col border-l border-border bg-card select-none text-base"
    :style="{ width: `${props.width}px` }"
  >
    <!-- ===================================================================== -->
    <!-- STATE 1: CANVAS SELECTED (选中图纸：基础配置+全局Option / 全局数据源池) -->
    <!-- ===================================================================== -->
    <template v-if="selectionType === 'canvas'">
      <div class="border-b border-border p-3 space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-sm font-semibold flex items-center gap-1.5">
            <Sliders class="h-4 w-4 text-primary" />
            <span>图纸全局配置</span>
          </span>
          <Badge variant="default">Canvas</Badge>
        </div>
        <Tabs v-model="canvasTab" :tabs="canvasTabs" />
      </div>

      <!-- Canvas Tab 1: Basic Canvas Settings + Global Font + Global ECharts Option -->
      <div v-if="canvasTab === 'basic'" class="flex-1 overflow-y-auto p-1 space-y-4 text-sm">
        <div class="space-y-3 rounded-md border border-border bg-background p-3">
          <div class="tech-group-header">
            <span>图纸尺寸与背景</span>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm text-muted-foreground">图纸名称</label>
            <Input
              :model-value="props.engine.canvas.name"
              @update:model-value="props.engine.canvas.name = String($event); emit('change')"
            />
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">图纸宽度 (W)</label>
              <UnitInput
                :model-value="props.engine.canvas.width"
                :unit="props.engine.canvas.widthUnit || 'px'"
                :min="1"
                @update:model-value="props.engine.canvas.width = Number($event); emit('change')"
                @update:unit="handleCanvasUnitChange('width', $event as SizeUnit)"
              />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">图纸高度 (H)</label>
              <UnitInput
                :model-value="props.engine.canvas.height"
                :unit="props.engine.canvas.heightUnit || 'px'"
                :min="1"
                @update:model-value="props.engine.canvas.height = Number($event); emit('change')"
                @update:unit="handleCanvasUnitChange('height', $event as SizeUnit)"
              />
            </div>
          </div>

          <div class="flex items-center gap-1.5 pt-0.5">
            <Button variant="outline" size="xs" class="flex-1" @click="applyCanvasSizePreset(100, 100, 'vw', 'vh')">
              100vw×100vh
            </Button>
            <Button variant="outline" size="xs" class="flex-1" @click="applyCanvasSizePreset(1920, 1080)">
              1920×1080
            </Button>
            <Button variant="outline" size="xs" class="flex-1" @click="applyCanvasSizePreset(1440, 900)">
              1440×900
            </Button>
          </div>

          <!-- Canvas Background Color with Alpha & 10 Gamut Presets -->
          <div class="flex items-center justify-between gap-2 pt-1">
            <label class="text-sm text-muted-foreground">图纸背景色</label>
            <ColorPicker
              :model-value="props.engine.canvas.backgroundColor"
              @update:model-value="props.engine.canvas.backgroundColor = $event; emit('change')"
            />
          </div>

          <!-- Canvas Background Image -->
          <div class="space-y-1.5 pt-1">
            <div class="flex items-center justify-between">
              <label class="text-sm text-muted-foreground">图纸背景图 (URL 或上传)</label>
              <label class="inline-flex cursor-pointer items-center gap-1 text-xs text-primary hover:underline">
                <Upload class="h-3.5 w-3.5" />
                <span>上传图片</span>
                <input type="file" accept="image/*" class="sr-only" @change="handleBgImageUpload($event, 'canvas')" />
              </label>
            </div>
            <div class="flex gap-1.5">
              <Input
                :model-value="props.engine.canvas.backgroundImage"
                placeholder="https://... 或上传图片"
                @update:model-value="props.engine.canvas.backgroundImage = String($event); emit('change')"
              />
              <Button
                v-if="props.engine.canvas.backgroundImage"
                variant="outline"
                size="xs"
                @click="props.engine.canvas.backgroundImage = ''; emit('change')"
              >
                清除
              </Button>
            </div>
          </div>

          <!-- Canvas Layout & Grid -->
          <div class="grid grid-cols-2 gap-2.5 pt-1">
            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">图纸布局模式</label>
              <Select
                :model-value="props.engine.canvas.layoutMode"
                :options="[
                  { label: '自由坐标 (Free)', value: 'free' },
                  { label: '网格吸附 (Grid)', value: 'grid' }
                ]"
                @update:model-value="props.engine.canvas.layoutMode = $event as any; emit('change')"
              />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">网格大小 (px)</label>
              <Input
                type="number"
                :model-value="props.engine.canvas.gridSize"
                @update:model-value="props.engine.canvas.gridSize = Number($event); emit('change')"
              />
            </div>
          </div>
        </div>

        <!-- Global ECharts Option Section -->
        <div class="space-y-2.5">
          <div class="flex items-center justify-between px-0.5">
            <span class="font-semibold text-foreground">全局 ECharts Option 配置</span>
            <Badge variant="outline">默认继承基类</Badge>
          </div>
          <EChartsOptionEditor
            :option="props.engine.canvas.globalOption"
            mode="global"
            @change="handleGlobalOptionChange"
          />
        </div>
      </div>

      <!-- Canvas Tab 2: Global Multi-Protocol Data Sources (Array<HTTP | SSE | MQTT>) -->
      <div v-else class="flex-1 overflow-y-auto p-1 space-y-3.5 text-sm">
        <!-- Global Protocol Stats Summary at Top (Protocol Counts, not Request Counts) -->
        <div class="grid grid-cols-4 gap-1.5 rounded-md border border-border/70 bg-background px-2.5 py-2 text-center text-xs">
          <div>
            <div class="text-muted-foreground">已配置</div>
            <div class="font-mono font-semibold">{{ globalDataStats.totalSources }}</div>
          </div>
          <div>
            <div class="text-muted-foreground">运行中</div>
            <div class="font-mono font-semibold text-[#22C55E]">{{ globalDataStats.runningCount }}</div>
          </div>
          <div>
            <div class="text-muted-foreground">异常</div>
            <div class="font-mono font-semibold text-destructive">{{ globalDataStats.errorCount }}</div>
          </div>
          <div>
            <div class="text-muted-foreground">空闲</div>
            <div class="font-mono font-semibold text-muted-foreground">{{ globalDataStats.idleCount }}</div>
          </div>
        </div>

        <div class="flex items-center justify-between rounded-md border border-border bg-muted/30 px-3 py-2.5">
          <div class="flex items-center gap-1.5 font-semibold">
            <Database class="h-4 w-4 text-[#22C55E]" />
            <span>全局数据协议列表</span>
            <Tooltip
              placement="top"
              content="非必填，以数组形式管理多个数据协议；每一项仅对应一种协议，可在下方切换 HTTP / SSE / MQTT。"
            >
              <HelpCircle class="h-3.5 w-3.5 text-muted-foreground hover:text-[#22C55E] cursor-help" />
            </Tooltip>
          </div>
          <Button variant="default" size="xs" @click="addGlobalDataSource('http')">
            <Plus class="h-3.5 w-3.5" />
            <span>新增协议</span>
          </Button>
        </div>

        <div class="space-y-2.5">
          <div
            v-for="src in props.engine.canvas.globalDataSources"
            :key="src.id"
            class="rounded-md border border-border bg-background overflow-hidden"
          >
            <div
              class="flex items-center justify-between px-3 py-2.5 cursor-pointer hover:bg-muted/40 transition-colors"
              @click="expandedSourceId = expandedSourceId === src.id ? null : src.id"
            >
              <div class="flex items-center gap-1.5 min-w-0">
                <Badge
                  :variant="src.enabled ? 'default' : 'secondary'"
                  class="uppercase font-mono shrink-0"
                >
                  {{ src.protocol }}
                </Badge>
                <span class="font-medium truncate">{{ src.name }}</span>
                <span
                  class="inline-flex shrink-0 items-center rounded px-1.5 py-0.5 text-[10px] font-medium"
                  :class="getSourceStatusMeta(src.id).badgeClass"
                  :title="`请求次数: ${getSourceStatusMeta(src.id).count}`"
                >
                  {{ getSourceStatusMeta(src.id).label }}
                  <template v-if="getSourceStatusMeta(src.id).count > 0">
                    ({{ getSourceStatusMeta(src.id).count }})
                  </template>
                </span>
              </div>
              <div class="flex items-center gap-1 shrink-0" @click.stop>
                <Button
                  variant="ghost"
                  size="icon"
                  title="推送测试数据"
                  @click="testGlobalDataSource(src)"
                >
                  <Play class="h-4 w-4 text-emerald-400" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title="删除该全局协议"
                  @click="removeGlobalDataSource(src.id)"
                >
                  <Trash2 class="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>

            <div
              v-if="expandedSourceId === src.id"
              class="border-t border-border p-3 bg-card/40"
            >
              <ProtocolConfigFields
                :source="src"
                @change="props.engine.syncDataSources(); emit('change')"
                @test="testGlobalDataSource"
              />
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ===================================================================== -->
    <!-- STATE 2: SINGLE ELEMENT SELECTED (选中单个图表/文字/SVG/DataV)          -->
    <!-- ===================================================================== -->
    <template v-else-if="selectionType === 'single' && activeElement">
      <div class="border-b border-border p-3 space-y-2.5">
        <div class="flex items-center justify-between">
          <span class="text-sm font-semibold truncate">{{ activeElement.name }}</span>
          <Badge variant="secondary" class="uppercase">{{ activeElement.type }}</Badge>
        </div>
        <Tabs v-model="singleTab" :tabs="singleTabs" />
      </div>

      <!-- Single Tab 1: Position, Alignment to Canvas, Layout Mode, Background -->
      <div v-if="singleTab === 'layout'" class="flex-1 overflow-y-auto p-1 space-y-3.5 text-sm">
        <div class="rounded-md border border-border bg-background p-3 space-y-2.5">
          <div class="font-semibold">相对图纸快捷对齐与层级</div>
          <div class="grid grid-cols-6 gap-1.5">
            <Button variant="outline" size="icon" class="w-full" title="相对图纸左对齐" @click="props.engine.alignSelectedToCanvas('left'); emit('change')">
              <AlignLeft class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="w-full" title="相对图纸水平居中" @click="props.engine.alignSelectedToCanvas('center-horizontal'); emit('change')">
              <AlignCenterHorizontal class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="w-full" title="相对图纸右对齐" @click="props.engine.alignSelectedToCanvas('right'); emit('change')">
              <AlignRight class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="w-full" title="相对图纸顶对齐" @click="props.engine.alignSelectedToCanvas('top'); emit('change')">
              <AlignStartVertical class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="w-full" title="相对图纸垂直居中" @click="props.engine.alignSelectedToCanvas('center-vertical'); emit('change')">
              <AlignCenterVertical class="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" class="w-full" title="相对图纸底对齐" @click="props.engine.alignSelectedToCanvas('bottom'); emit('change')"
            >
              <AlignEndVertical class="h-4 w-4" />
            </Button>
          </div>

          <div class="grid grid-cols-4 gap-1.5 pt-1">
            <Button variant="secondary" size="xs" title="置于顶层" @click="props.engine.bringSelectedToFront(); emit('change')">
              <BringToFront class="h-3.5 w-3.5" />
              <span>顶层</span>
            </Button>
            <Button variant="secondary" size="xs" title="上移一层" @click="props.engine.bringSelectedForward(); emit('change')">
              <ArrowUp class="h-3.5 w-3.5" />
              <span>上移</span>
            </Button>
            <Button variant="secondary" size="xs" title="下移一层" @click="props.engine.sendSelectedBackward(); emit('change')">
              <ArrowDown class="h-3.5 w-3.5" />
              <span>下移</span>
            </Button>
            <Button variant="secondary" size="xs" title="置于底层" @click="props.engine.sendSelectedToBack(); emit('change')">
              <SendToBack class="h-3.5 w-3.5" />
              <span>底层</span>
            </Button>
          </div>
        </div>

        <!-- Frame Coordinates & Size -->
        <div class="rounded-md border border-border bg-background p-3 space-y-2.5">
          <div class="font-semibold">位置与尺寸 (Frame)</div>
          <div class="space-y-1.5">
            <label class="text-sm text-muted-foreground">组件名称</label>
            <Input
              :model-value="activeElement.name"
              @update:model-value="activeElement.name = String($event); emit('change')"
            />
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">X 坐标</label>
              <UnitInput
                :model-value="activeElement.frame.x"
                :unit="activeElement.frame.xUnit || 'px'"
                :min="activeElement.frame.xUnit && activeElement.frame.xUnit !== 'px' ? -100 : undefined"
                :max="activeElement.frame.xUnit && activeElement.frame.xUnit !== 'px' ? 100 : undefined"
                @update:model-value="activeElement.setPosition(Number($event), activeElement.frame.y); emit('change')"
                @update:unit="handleElementUnitChange('x', $event as SizeUnit)"
              />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">Y 坐标</label>
              <UnitInput
                :model-value="activeElement.frame.y"
                :unit="activeElement.frame.yUnit || 'px'"
                :min="activeElement.frame.yUnit && activeElement.frame.yUnit !== 'px' ? -100 : undefined"
                :max="activeElement.frame.yUnit && activeElement.frame.yUnit !== 'px' ? 100 : undefined"
                @update:model-value="activeElement.setPosition(activeElement.frame.x, Number($event)); emit('change')"
                @update:unit="handleElementUnitChange('y', $event as SizeUnit)"
              />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">宽度 (W)</label>
              <UnitInput
                :model-value="activeElement.frame.width"
                :unit="activeElement.frame.widthUnit || 'px'"
                :min="1"
                @update:model-value="activeElement.setSize(Number($event), activeElement.frame.height); emit('change')"
                @update:unit="handleElementUnitChange('width', $event as SizeUnit)"
              />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">高度 (H)</label>
              <UnitInput
                :model-value="activeElement.frame.height"
                :unit="activeElement.frame.heightUnit || 'px'"
                :min="1"
                @update:model-value="activeElement.setSize(activeElement.frame.width, Number($event)); emit('change')"
                @update:unit="handleElementUnitChange('height', $event as SizeUnit)"
              />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">层级 (zIndex)</label>
              <Input
                type="number"
                :model-value="activeElement.frame.zIndex"
                @update:model-value="activeElement.frame.zIndex = Number($event); emit('change')"
              />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">旋转角度 (°)</label>
              <Input
                type="number"
                :model-value="activeElement.frame.rotation"
                @update:model-value="activeElement.frame.rotation = Number($event); emit('change')"
              />
            </div>
          </div>
          <div class="flex items-center gap-1.5 pt-0.5">
            <Button variant="outline" size="xs" class="flex-1" @click="applyElementSizePreset(33.33, 50, '%')">
              33%×50%
            </Button>
            <Button variant="outline" size="xs" class="flex-1" @click="applyElementSizePreset(50, 50, '%')">
              50%×50%
            </Button>
            <Button variant="outline" size="xs" class="flex-1" @click="applyElementSizePreset(100, 50, '%')">
              100%×50%
            </Button>
          </div>
          <div class="flex items-center justify-between pt-1">
            <span class="text-muted-foreground">锁定组件位置与尺寸</span>
            <Switch
              :model-value="activeElement.frame.locked"
              @update:model-value="activeElement.frame.locked = $event; emit('change')"
            />
          </div>
        </div>

        <!-- Container Layout & Background Style -->
        <ElementStyleEditor
          :model-value="activeElement.style"
          @change="emit('change')"
        />
      </div>

      <!-- Single Tab 2: ECharts Option / Text & Gradient & DateTime / DataV Config / SVG Config -->
      <div v-else-if="singleTab === 'option'" class="flex-1 overflow-y-auto p-1 space-y-3.5 text-sm">
        <!-- 1. ECharts Option Editor -->
        <template v-if="activeElement instanceof ChartElement">
          <EChartsOptionEditor
            :key="activeElement.id"
            :option="activeElement.option"
            :global-option="props.engine.canvas.globalOption"
            mode="instance"
            :inherit-global="activeElement.inheritGlobalOption"
            @update:inherit-global="activeElement.inheritGlobalOption = $event"
            @change="emit('change')"
          />
        </template>

        <!-- 2. Text / DateTime & Multi-Gradient Editor -->
        <template v-else-if="activeElement instanceof TextElement">
          <!-- Basic Typography & Font Family -->
          <div class="rounded-md border border-border bg-background p-3 space-y-3">
            <div class="font-semibold">文字排版与字体配置</div>
            <div v-if="!activeElement.textConfig.isDateTime" class="space-y-1.5">
              <label class="text-sm text-muted-foreground">显示文本内容</label>
              <Input
                :model-value="activeElement.textConfig.content"
                @update:model-value="activeElement.textConfig.content = String($event); emit('change')"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">文字专属字体 (Apple / Windows 备选)</label>
              <Select
                :model-value="activeElement.textConfig.fontFamily || props.engine.canvas.fontFamily"
                :options="FONT_FAMILY_PRESETS.map((f) => ({ label: f.label, value: f.value }))"
                @update:model-value="activeElement.textConfig.fontFamily = $event; emit('change')"
              />
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              <div class="space-y-1.5">
                <label class="text-sm text-muted-foreground">字号 (px)</label>
                <Input
                  type="number"
                  :model-value="activeElement.textConfig.fontSize"
                  @update:model-value="activeElement.textConfig.fontSize = Number($event); emit('change')"
                />
              </div>
              <div class="space-y-1.5">
                <label class="text-sm text-muted-foreground">字重 (fontWeight)</label>
                <Select
                  :model-value="activeElement.textConfig.fontWeight"
                  :options="[
                    { label: '常规 (normal)', value: 'normal' },
                    { label: '中等 (500)', value: '500' },
                    { label: '半粗 (600)', value: '600' },
                    { label: '加粗 (bold)', value: 'bold' }
                  ]"
                  @update:model-value="activeElement.textConfig.fontWeight = $event as any; emit('change')"
                />
              </div>
              <div class="space-y-1.5">
                <label class="text-sm text-muted-foreground">水平对齐</label>
                <Select
                  :model-value="activeElement.textConfig.textAlign"
                  :options="[
                    { label: '左对齐 (left)', value: 'left' },
                    { label: '居中 (center)', value: 'center' },
                    { label: '右对齐 (right)', value: 'right' }
                  ]"
                  @update:model-value="activeElement.textConfig.textAlign = $event as any; emit('change')"
                />
              </div>
              <div class="space-y-1.5">
                <label class="text-sm text-muted-foreground">字间距 (px)</label>
                <Input
                  type="number"
                  :model-value="activeElement.textConfig.letterSpacing"
                  @update:model-value="activeElement.textConfig.letterSpacing = Number($event); emit('change')"
                />
              </div>
            </div>

            <div v-if="!activeElement.textConfig.enableGradient" class="space-y-1.5 pt-1">
              <label class="text-sm text-muted-foreground">纯色文字颜色 (含透明度与 10 色域)</label>
              <ColorPicker
                :model-value="activeElement.textConfig.color"
                @update:model-value="activeElement.textConfig.color = $event; emit('change')"
              />
            </div>
          </div>

          <!-- Personalized Multi-Gradient Text (-webkit-background-clip: text) -->
          <div class="rounded-md border border-border bg-background p-3 space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-1.5 font-semibold">
                <Sparkles class="h-4 w-4 text-[#22C55E]" />
                <span>渐变色文字 (background-clip)</span>
                <Tooltip
                  placement="top"
                  content="基于 -webkit-background-clip: text 实现线性、镜像、径向与锥形多色渐变文字"
                >
                  <HelpCircle class="h-3.5 w-3.5 text-muted-foreground hover:text-[#22C55E] cursor-help" />
                </Tooltip>
              </div>
              <Switch
                :model-value="Boolean(activeElement.textConfig.enableGradient)"
                @update:model-value="activeElement.textConfig.enableGradient = $event; emit('change')"
              />
            </div>

            <div v-if="activeElement.textConfig.enableGradient" class="space-y-3 border-t border-border pt-3">
              <!-- 8 Multi-group Gradient Presets -->
              <div class="space-y-1.5">
                <label class="text-xs text-muted-foreground">多组预设渐变色方案 (一键应用)</label>
                <div class="grid grid-cols-2 gap-1.5">
                  <button
                    v-for="gp in TEXT_GRADIENT_PRESETS"
                    :key="gp.key"
                    type="button"
                    class="flex flex-col gap-1 rounded border p-1.5 text-left text-xs transition-all hover:border-primary"
                    :class="
                      activeElement.textConfig.gradientPresetKey === gp.key
                        ? 'border-primary bg-primary/10'
                        : 'border-border bg-card'
                    "
                    @click="applyTextGradientPreset(gp)"
                  >
                    <span class="truncate font-medium">{{ gp.name }}</span>
                    <span
                      class="h-2.5 w-full rounded-sm"
                      :style="{
                        backgroundImage: `linear-gradient(90deg, ${gp.stops.map((s) => `${s.color} ${s.offset}%`).join(', ')})`
                      }"
                    />
                  </button>
                </div>
              </div>

              <!-- Gradient Type & Angle -->
              <div class="grid grid-cols-2 gap-2.5">
                <div class="space-y-1">
                  <label class="text-xs text-muted-foreground">渐变方式 (gradientType)</label>
                  <Select
                    :model-value="activeElement.textConfig.gradientType || 'linear'"
                    :options="[
                      { label: '线性渐变 (linear)', value: 'linear' },
                      { label: '镜像对称渐变 (mirror)', value: 'mirror' },
                      { label: '径向镜像渐变 (radial)', value: 'radial' },
                      { label: '锥形角度渐变 (conic)', value: 'conic' }
                    ]"
                    @update:model-value="
                      activeElement.textConfig.gradientType = $event as TextGradientType;
                      emit('change')
                    "
                  />
                </div>
                <div class="space-y-1">
                  <label class="text-xs text-muted-foreground">渐变角度 (0° ~ 360°)</label>
                  <Input
                    type="number"
                    min="0"
                    max="360"
                    :model-value="activeElement.textConfig.gradientAngle ?? 90"
                    @update:model-value="
                      activeElement.textConfig.gradientAngle = Number($event);
                      emit('change')
                    "
                  />
                </div>
              </div>

              <!-- Multi-Stop Color List -->
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <label class="text-xs text-muted-foreground">渐变色标节点 (Stops)</label>
                  <Button variant="outline" size="xs" @click="addTextGradientStop">
                    <Plus class="h-3 w-3" />
                    <span>新增色标</span>
                  </Button>
                </div>
                <div
                  v-for="(stop, sIdx) in activeElement.textConfig.gradientStops"
                  :key="sIdx"
                  class="flex items-center gap-1.5"
                >
                  <div class="flex-1">
                    <ColorPicker
                      :model-value="stop.color"
                      @update:model-value="stop.color = $event; emit('change')"
                    />
                  </div>
                  <div class="w-16 shrink-0">
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      :model-value="stop.offset"
                      title="位置百分比 (0~100%)"
                      @update:model-value="stop.offset = Number($event); emit('change')"
                    />
                  </div>
                  <Button
                    v-if="(activeElement.textConfig.gradientStops?.length || 0) > 2"
                    variant="ghost"
                    size="icon"
                    @click="removeTextGradientStop(sIdx)"
                  >
                    <Trash2 class="h-3.5 w-3.5 text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <!-- DateTime Live Clock Mode Configuration -->
          <div class="rounded-md border border-border bg-background p-3 space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-1.5 font-semibold">
                <Clock class="h-4 w-4 text-[#22C55E]" />
                <span>日期时间定时刷新</span>
                <Tooltip
                  placement="top"
                  content="开启后将按设定格式定时自动更新当前系统时间"
                >
                  <HelpCircle class="h-3.5 w-3.5 text-muted-foreground hover:text-[#22C55E] cursor-help" />
                </Tooltip>
              </div>
              <Switch
                :model-value="Boolean(activeElement.textConfig.isDateTime)"
                @update:model-value="activeElement.textConfig.isDateTime = $event; emit('change')"
              />
            </div>

            <div v-if="activeElement.textConfig.isDateTime" class="space-y-2.5 border-t border-border pt-3">
              <div class="space-y-1.5">
                <label class="text-xs text-muted-foreground">日期时间格式模板</label>
                <Select
                  :model-value="activeElement.textConfig.dateTimeFormat || 'YYYY-MM-DD HH:mm:ss'"
                  :options="[
                    { label: '2026-11-18 17:00:00 (标准)', value: 'YYYY-MM-DD HH:mm:ss' },
                    { label: '2026年11月18日 星期三 17:00:00', value: 'YYYY年MM月DD日 dddd HH:mm:ss' },
                    { label: '2026/11/18 17:00:00', value: 'YYYY/MM/DD HH:mm:ss' },
                    { label: '17:00:00 (纯时间翻牌)', value: 'HH:mm:ss' },
                    { label: '2026-11-18 dddd', value: 'YYYY-MM-DD dddd' }
                  ]"
                  @update:model-value="activeElement.textConfig.dateTimeFormat = $event; emit('change')"
                />
              </div>
              <div class="space-y-1.5">
                <label class="text-xs text-muted-foreground">自定义格式串 (YYYY / MM / DD / HH / mm / ss / dddd)</label>
                <Input
                  :model-value="activeElement.textConfig.dateTimeFormat || 'YYYY-MM-DD HH:mm:ss'"
                  @update:model-value="activeElement.textConfig.dateTimeFormat = String($event); emit('change')"
                />
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                <div class="space-y-1">
                  <label class="text-xs text-muted-foreground">刷新周期 (ms)</label>
                  <Input
                    type="number"
                    min="200"
                    step="500"
                    :model-value="activeElement.textConfig.refreshInterval ?? 1000"
                    @update:model-value="activeElement.textConfig.refreshInterval = Number($event); emit('change')"
                  />
                </div>
                <div class="space-y-1">
                  <label class="text-xs text-muted-foreground">前缀文本 (可选)</label>
                  <Input
                    :model-value="activeElement.textConfig.prefixText || ''"
                    placeholder="如：当前时间"
                    @update:model-value="activeElement.textConfig.prefixText = String($event); emit('change')"
                  />
                </div>
              </div>
            </div>
          </div>
        </template>

        <!-- 3. DataV Component Configuration (Border / Decoration / Button) -->
        <template v-else-if="activeElement instanceof DataVElement">
          <div class="rounded-md border border-border bg-background p-3 space-y-3">
            <div class="font-semibold">DataV 科技组件配置 ({{ activeElement.datavConfig.datavType }})</div>

            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">DataV 预设样式变体</label>
              <Select
                :model-value="activeElement.datavConfig.variant"
                :options="[
                  { label: '边框 1 - 科技四角边框 (border-box-1)', value: 'border-box-1' },
                  { label: '边框 2 - 双线圆点边框 (border-box-2)', value: 'border-box-2' },
                  { label: '边框 8 - 流光扫描边框 (border-box-8)', value: 'border-box-8' },
                  { label: '边框 11 - 顶部标题边框 (border-box-11)', value: 'border-box-11' },
                  { label: '边框 12 - 柔和圆角发光框 (border-box-12)', value: 'border-box-12' },
                  { label: '装饰 1 - 矩阵点阵装饰 (decoration-1)', value: 'decoration-1' },
                  { label: '装饰 3 - 脉冲信号排灯 (decoration-3)', value: 'decoration-3' },
                  { label: '装饰 5 - 顶部主标题翼展 (decoration-5)', value: 'decoration-5' },
                  { label: '装饰 7 - 双翼箭头标题 (decoration-7)', value: 'decoration-7' },
                  { label: '按钮 1 - 科技切角按钮 (button-scifi-1)', value: 'button-scifi-1' },
                  { label: '按钮 2 - 流光护盾按钮 (button-scifi-2)', value: 'button-scifi-2' },
                  { label: '按钮 3 - 全息告警按钮 (button-scifi-3)', value: 'button-scifi-3' }
                ]"
                @update:model-value="activeElement.datavConfig.variant = $event; emit('change')"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">主色调 (primaryColor - 支持透明度与 10 色域)</label>
              <ColorPicker
                :model-value="activeElement.datavConfig.primaryColor"
                @update:model-value="activeElement.datavConfig.primaryColor = $event; emit('change')"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">副色调 / 流光色 (secondaryColor)</label>
              <ColorPicker
                :model-value="activeElement.datavConfig.secondaryColor"
                @update:model-value="activeElement.datavConfig.secondaryColor = $event; emit('change')"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">内部填充底色 (backgroundColor)</label>
              <ColorPicker
                :model-value="activeElement.datavConfig.backgroundColor"
                @update:model-value="activeElement.datavConfig.backgroundColor = $event; emit('change')"
              />
            </div>

            <!-- Title / Button Text Settings -->
            <div
              v-if="
                activeElement.datavConfig.variant === 'border-box-11' ||
                activeElement.datavConfig.variant === 'decoration-7' ||
                activeElement.datavConfig.variant.startsWith('button-')
              "
              class="space-y-2.5 border-t border-border pt-2.5"
            >
              <div class="space-y-1.5">
                <label class="text-sm text-muted-foreground">标题 / 按钮显示文字</label>
                <Input
                  :model-value="activeElement.datavConfig.title || ''"
                  @update:model-value="activeElement.datavConfig.title = String($event); emit('change')"
                />
              </div>
              <div class="grid grid-cols-2 gap-2.5">
                <div class="space-y-1">
                  <label class="text-xs text-muted-foreground">文字字号 (px)</label>
                  <Input
                    type="number"
                    :model-value="activeElement.datavConfig.fontSize ?? 15"
                    @update:model-value="activeElement.datavConfig.fontSize = Number($event); emit('change')"
                  />
                </div>
                <div
                  v-if="activeElement.datavConfig.variant === 'border-box-11'"
                  class="space-y-1"
                >
                  <label class="text-xs text-muted-foreground">标题牌宽度 (px)</label>
                  <Input
                    type="number"
                    :model-value="activeElement.datavConfig.titleWidth ?? 210"
                    @update:model-value="activeElement.datavConfig.titleWidth = Number($event); emit('change')"
                  />
                </div>
              </div>
              <div class="space-y-1.5">
                <label class="text-sm text-muted-foreground">文字颜色</label>
                <ColorPicker
                  :model-value="activeElement.datavConfig.textColor || '#f8fafc'"
                  @update:model-value="activeElement.datavConfig.textColor = $event; emit('change')"
                />
              </div>
            </div>

            <!-- Animation Duration & Reverse -->
            <div class="grid grid-cols-2 gap-2.5 border-t border-border pt-2.5 items-center">
              <div class="space-y-1">
                <label class="text-xs text-muted-foreground">动效周期 (秒)</label>
                <Input
                  type="number"
                  step="0.5"
                  min="0.5"
                  :model-value="activeElement.datavConfig.duration ?? 3"
                  @update:model-value="activeElement.datavConfig.duration = Number($event); emit('change')"
                />
              </div>
              <div
                v-if="activeElement.datavConfig.variant === 'border-box-8'"
                class="flex items-center justify-between pt-4"
              >
                <span class="text-xs text-muted-foreground">反向扫描</span>
                <Switch
                  :model-value="Boolean(activeElement.datavConfig.reverse)"
                  @update:model-value="activeElement.datavConfig.reverse = $event; emit('change')"
                />
              </div>
            </div>
          </div>
        </template>

        <!-- 4. SVG Icon Component Config -->
        <template v-else-if="activeElement instanceof SvgElement">
          <div class="rounded-md border border-border bg-background p-3 space-y-3">
            <div class="font-semibold">SVG 矢量图标配置</div>
            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">图标线条颜色 (含透明度与 10 色域)</label>
              <ColorPicker
                :model-value="activeElement.svgConfig.strokeColor"
                @update:model-value="activeElement.svgConfig.strokeColor = $event; emit('change')"
              />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">图标背景填充色</label>
              <ColorPicker
                :model-value="activeElement.svgConfig.fillColor"
                @update:model-value="activeElement.svgConfig.fillColor = $event; emit('change')"
              />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">SVG 矢量源码结构</label>
              <MonacoCodeEditor
                :model-value="activeElement.svgConfig.svgContent"
                language="html"
                height="150px"
                title="编辑 SVG 矢量图标源码"
                @update:model-value="activeElement.svgConfig.svgContent = $event; emit('change')"
              />
            </div>
          </div>
        </template>
      </div>

      <!-- Single Tab 3: Data Protocol Binding & Monaco Callback -->
      <div v-else-if="singleTab === 'data'" class="flex-1 overflow-y-auto p-1 space-y-3.5 text-sm">
        <div class="rounded-md border border-border bg-background p-3 space-y-3">
          <div class="font-semibold">数据获取方式</div>
          <Select
            :model-value="activeElement.dataBinding.mode"
            :options="[
              { label: '不绑定动态协议 (使用静态 Option 数据)', value: 'none' },
              { label: '复用图纸全局数据源协议', value: 'global' },
              { label: '单独配置 HTTP / SSE / MQTT 协议', value: 'custom' }
            ]"
            @update:model-value="setElementBindingMode($event as DataBindingMode)"
          />

          <div v-if="activeElement.dataBinding.mode === 'global'" class="space-y-2.5 pt-1">
            <label class="text-sm text-muted-foreground">选择全局配置的协议</label>
            <Select
              :model-value="activeElement.dataBinding.globalSourceId || ''"
              :clearable="true"
              :options="
                props.engine.canvas.globalDataSources.map((s) => ({
                  label: `[${s.protocol.toUpperCase()}] ${s.name}`,
                  value: s.id
                }))
              "
              placeholder="请选择全局数据源..."
              @update:model-value="activeElement.dataBinding.globalSourceId = $event; emit('change')"
            />
            <Button variant="secondary" size="sm" class="w-full" @click="triggerElementDataTest">
              <Play class="h-4 w-4 text-emerald-400" />
              <span>触发所选全局协议数据推送</span>
            </Button>
          </div>

          <div
            v-else-if="activeElement.dataBinding.mode === 'custom' && activeElement.dataBinding.customSource"
            class="border-t border-border pt-3"
          >
            <ProtocolConfigFields
              :source="activeElement.dataBinding.customSource"
              :show-name="false"
              @change="triggerElementDataTest"
              @test="triggerElementDataTest"
            />
          </div>
        </div>

        <div
          v-if="activeElement.dataBinding.mode !== 'none'"
          class="rounded-md border border-border bg-background overflow-hidden"
        >
          <div class="flex items-center justify-between border-b border-border bg-muted/30 px-3 py-2">
            <span class="font-medium flex items-center gap-1.5">
              <Code2 class="h-4 w-4 text-primary" />
              <span>数据填充回调函数</span>
            </span>
            <Badge variant="outline">(data, option) =&gt; option</Badge>
          </div>
          <div class="p-2.5 space-y-2">
            <p class="text-xs text-muted-foreground">
              鼠标移入下方结构卡片点击激活窗口，编写 JavaScript 将返回的 <code class="font-mono">data</code> 注入到 <code class="font-mono">option</code> 中：
            </p>
            <MonacoCodeEditor
              :model-value="activeElement.dataBinding.callbackCode"
              language="javascript"
              height="150px"
              title="编写数据转换填充回调函数 (data, option) => option"
              @update:model-value="activeElement.dataBinding.callbackCode = $event; emit('change')"
            />
          </div>
        </div>
      </div>
    </template>

    <!-- ===================================================================== -->
    <!-- STATE 3: MULTI ELEMENTS SELECTED (多选图形：对齐、等距分布、批量样式)    -->
    <!-- ===================================================================== -->
    <template v-else>
      <div class="border-b border-border p-3 flex items-center justify-between">
        <span class="text-sm font-semibold flex items-center gap-1.5">
          <Layers class="h-4 w-4 text-primary" />
          <span>多图形批量对齐与样式</span>
        </span>
        <Badge variant="default">已选 {{ selectedElements.length }} 项</Badge>
      </div>

      <div class="flex-1 overflow-y-auto p-1 space-y-4 text-sm">
        <div class="rounded-md border border-border bg-background p-3 space-y-2.5">
          <div class="font-semibold">多图形相对对齐 (Relative to Selection)</div>
          <div class="grid grid-cols-3 gap-2">
            <Button variant="outline" size="sm" @click="props.engine.alignSelectedElements('left'); emit('change')">
              <AlignLeft class="h-4 w-4" />
              <span>左对齐</span>
            </Button>
            <Button variant="outline" size="sm" @click="props.engine.alignSelectedElements('center-horizontal'); emit('change')">
              <AlignCenterHorizontal class="h-4 w-4" />
              <span>水平居中</span>
            </Button>
            <Button variant="outline" size="sm" @click="props.engine.alignSelectedElements('right'); emit('change')">
              <AlignRight class="h-4 w-4" />
              <span>右对齐</span>
            </Button>
            <Button variant="outline" size="sm" @click="props.engine.alignSelectedElements('top'); emit('change')">
              <AlignStartVertical class="h-4 w-4" />
              <span>顶对齐</span>
            </Button>
            <Button variant="outline" size="sm" @click="props.engine.alignSelectedElements('center-vertical'); emit('change')">
              <AlignCenterVertical class="h-4 w-4" />
              <span>垂直居中</span>
            </Button>
            <Button variant="outline" size="sm" @click="props.engine.alignSelectedElements('bottom'); emit('change')">
              <AlignEndVertical class="h-4 w-4" />
              <span>底对齐</span>
            </Button>
          </div>
        </div>

        <div class="rounded-md border border-border bg-background p-3 space-y-2.5">
          <div class="font-semibold">等距分布与尺寸同步</div>
          <div class="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              :disabled="selectedElements.length < 3"
              @click="props.engine.distributeSelectedElements('horizontal'); emit('change')"
            >
              <Columns3 class="h-4 w-4" />
              <span>水平等间距</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              :disabled="selectedElements.length < 3"
              @click="props.engine.distributeSelectedElements('vertical'); emit('change')"
            >
              <Rows3 class="h-4 w-4" />
              <span>垂直等间距</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              @click="props.engine.matchSelectedElementsSize('width'); emit('change')"
            >
              <Maximize2 class="h-4 w-4" />
              <span>等宽同步</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              @click="props.engine.matchSelectedElementsSize('height'); emit('change')"
            >
              <Maximize2 class="h-4 w-4" />
              <span>等高同步</span>
            </Button>
          </div>
        </div>

        <div class="rounded-md border border-border bg-background p-3 space-y-2.5">
          <div class="font-semibold">相对图纸边界对齐</div>
          <div class="grid grid-cols-3 gap-2">
            <Button variant="secondary" size="xs" @click="props.engine.alignSelectedToCanvas('left'); emit('change')">
              贴图纸左边缘
            </Button>
            <Button variant="secondary" size="xs" @click="props.engine.alignSelectedToCanvas('center-horizontal'); emit('change')">
              图纸水平居中
            </Button>
            <Button variant="secondary" size="xs" @click="props.engine.alignSelectedToCanvas('right'); emit('change')">
              贴图纸右边缘
            </Button>
            <Button variant="secondary" size="xs" @click="props.engine.alignSelectedToCanvas('top'); emit('change')">
              贴图纸上边缘
            </Button>
            <Button variant="secondary" size="xs" @click="props.engine.alignSelectedToCanvas('center-vertical'); emit('change')">
              图纸垂直居中
            </Button>
            <Button variant="secondary" size="xs" @click="props.engine.alignSelectedToCanvas('bottom'); emit('change')">
              贴图纸下边缘
            </Button>
          </div>
        </div>

        <div class="rounded-md border border-border bg-background p-3 space-y-2.5">
          <div class="font-semibold">批量容器外观与背景设置</div>
          <div class="space-y-1.5">
            <label class="text-sm text-muted-foreground">批量背景色 (含透明度与 10 色域)</label>
            <ColorPicker
              :model-value="selectedElements[0]?.style.backgroundColor || 'rgba(24, 24, 27, 0.75)'"
              @update:model-value="updateMultiStyle('backgroundColor', $event)"
            />
          </div>
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <label class="text-sm text-muted-foreground">批量背景图</label>
              <label class="inline-flex cursor-pointer items-center gap-1 text-xs text-primary hover:underline">
                <Upload class="h-3.5 w-3.5" />
                <span>上传图片</span>
                <input type="file" accept="image/*" class="sr-only" @change="handleBgImageUpload($event, 'multi')" />
              </label>
            </div>
            <Input
              placeholder="输入背景图 URL 批量应用..."
              @change="updateMultiStyle('backgroundImage', String($event))"
            />
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">批量圆角 (px)</label>
              <Input
                type="number"
                :model-value="selectedElements[0]?.style.borderRadius ?? 8"
                @update:model-value="updateMultiStyle('borderRadius', Number($event))"
              />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm text-muted-foreground">批量内边距 (px)</label>
              <Input
                type="number"
                :model-value="selectedElements[0]?.style.padding ?? 12"
                @update:model-value="updateMultiStyle('padding', Number($event))"
              />
            </div>
          </div>
        </div>
      </div>
    </template>
  </aside>
</template>
