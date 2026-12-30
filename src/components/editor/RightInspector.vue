<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import {
  Plus,
  Trash2,
  Upload,
  Database,
  Sliders,
  Layers,
  Code2,
  Play,
  BringToFront,
  SendToBack,
  ArrowUp,
  ArrowDown,
  Lock,
  Unlock,
  HelpCircle,
  Film
} from 'lucide-vue-next'
import AlignmentButtonGroup from './AlignmentButtonGroup.vue'
import type {
  DataBindingMode,
  DataProtocol,
  DataSourceConfig
} from '@/core/types/schema'
import { ChartElement } from '@/core/elements/ChartElement'
import { TextElement } from '@/core/elements/TextElement'
import { SvgElement } from '@/core/elements/SvgElement'
import { DataVElement } from '@/core/elements/DataVElement'
import { DatePickerElement } from '@/core/elements/DatePickerElement'
import { InputElement } from '@/core/elements/InputElement'
import { PaginationElement } from '@/core/elements/PaginationElement'
import { RadioGroupElement } from '@/core/elements/RadioGroupElement'
import { TabsElement } from '@/core/elements/TabsElement'
import { ToggleGroupElement } from '@/core/elements/ToggleGroupElement'
import { TableElement } from '@/core/elements/TableElement'
import { ImageElement } from '@/core/elements/ImageElement'
import { VideoElement } from '@/core/elements/VideoElement'
import { IframeElement } from '@/core/elements/IframeElement'
import { VISUAL_CANVAS_LAYOUT_OPTIONS } from '@/libs/visualOptions'
import { clampNumber, convertUnitValue } from '@/utils/unit'
import { readImageFileAsDataUrl, readVideoFileAsUrl } from '@/utils/file'
import { stringifyJsObject } from '@/utils/jsObjectCodec'
import Tabs from '@/components/ui/Tabs.vue'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import Select from '@/components/ui/Select.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Tooltip from '@/components/ui/Tooltip.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import EChartsOptionEditor from './option-forms/EChartsOptionEditor.vue'
import ProtocolConfigFields from './datasource-forms/ProtocolConfigFields.vue'
import ElementStyleEditor from './inspector-forms/ElementStyleEditor.vue'
import BorderBoxConfigEditor from './inspector-forms/BorderBoxConfigEditor.vue'
import GlobalVariablesEditor from './inspector-forms/GlobalVariablesEditor.vue'
import DatePickerConfigEditor from './inspector-forms/DatePickerConfigEditor.vue'
import InteractiveControlConfigEditor from './inspector-forms/InteractiveControlConfigEditor.vue'
import TableConfigEditor from './inspector-forms/TableConfigEditor.vue'
import TextConfigEditor from './inspector-forms/TextConfigEditor.vue'
import DataVConfigEditor from './inspector-forms/DataVConfigEditor.vue'
import SvgConfigEditor from './inspector-forms/SvgConfigEditor.vue'
import MediaConfigEditor from './inspector-forms/MediaConfigEditor.vue'
import IframeConfigEditor from './inspector-forms/IframeConfigEditor.vue'
import ChartEventsEditor from './inspector-forms/ChartEventsEditor.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'
import type { RightInspectorProps } from './types'

const props = withDefaults(defineProps<RightInspectorProps>(), {
  width: 390
})

const emit = defineEmits<{
  (e: 'change'): void
}>()

const canvasTab = ref<'basic' | 'data' | 'variables'>('basic')
const canvasBgMediaMode = ref<'image' | 'video'>(
  props.engine.canvas.backgroundVideo ? 'video' : 'image'
)
const singleTab = ref<'layout' | 'option' | 'data' | 'events'>('layout')
const expandedSourceId = ref<string | null>(
  props.engine.canvas.globalDataSources[0]?.id ?? null
)

const selectionType = computed(() => props.engine.selection.selectionType)
const activeElement = computed(() => props.engine.activeSingleElement)
const selectedElements = computed(() => props.engine.selectedElements)

watch(
  () => props.engine.selection.selectedIds,
  () => {
    if (selectionType.value === 'single') {
      if (!singleTab.value || (singleTab.value === 'events' && activeElement.value?.type !== 'echarts')) {
        singleTab.value = 'layout'
      }
    }
  }
)

const canvasTabs = computed(() => [
  { key: 'basic', label: '基础配置' },
  {
    key: 'data',
    label: '数据协议',
    badge: props.engine.canvas.globalDataSources.length
  },
  {
    key: 'variables',
    label: '全局变量',
    badge: props.engine.canvas.globalVariables.length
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
          ? '组件配置'
          : type === 'date-picker'
            ? '日期选择'
            : type === 'input'
              ? '输入框'
              : type === 'pagination'
                ? '分页配置'
                : type === 'radio-group'
                  ? '单选配置'
                  : type === 'tabs'
                    ? '选项卡'
                    : type === 'toggle-group'
                      ? '多选配置'
                      : type === 'table'
                        ? '表格配置'
                        : type === 'image'
                          ? '图片配置'
                          : type === 'video'
                            ? '视频配置'
                            : type === 'iframe'
                              ? '网页配置'
                              : 'SVG 配置'
  const tabs: Array<{ key: string; label: string; badge?: number }> = [
    { key: 'layout', label: '位置外观' },
    { key: 'option', label: optionLabel },
    { key: 'data', label: '协议与回调' }
  ]
  if (activeElement.value instanceof ChartElement) {
    const enabledCount = activeElement.value.events.filter((e) => e.enabled).length
    tabs.push({
      key: 'events',
      label: '事件',
      badge: enabledCount > 0 ? enabledCount : undefined
    })
  }
  return tabs
})

const callbackSignatureHint = computed(() => {
  const el = activeElement.value
  if (el instanceof PaginationElement) return '(data, config, vars) => total | config'
  if (el instanceof DataVElement) return '(data, config, vars) => title | config'
  if (
    el instanceof RadioGroupElement ||
    el instanceof TabsElement ||
    el instanceof ToggleGroupElement
  ) {
    return '(data, options, vars) => Array<{ label, value }>'
  }
  if (el instanceof TableElement) return '(data, config, vars) => rows | config'
  if (el instanceof ImageElement) return '(data, config, vars) => src | config'
  if (el instanceof VideoElement) return '(data, config, vars) => src | config'
  if (el instanceof IframeElement) return '(data, config, vars) => src | config'
  if (el instanceof TextElement) return '(data, text, vars) => string'
  return '(data, option, vars) => option'
})

function handleCanvasBgVideoUpload(event: Event) {
  readVideoFileAsUrl(event, (url) => {
    props.engine.canvas.backgroundVideo = url
    emit('change')
  })
}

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
  if (!el || el.frame.locked) return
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

function handleBgImageUpload(event: Event, target: 'canvas' | 'multi') {
  readImageFileAsDataUrl(event, (result) => {
    if (target === 'canvas') {
      props.engine.canvas.backgroundImage = result
    } else if (target === 'multi') {
      for (const el of selectedElements.value) {
        el.style.backgroundImage = result
      }
    }
    emit('change')
  })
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
        : protocol === 'ws'
          ? {
              ws: {
                url: 'ws://localhost:8080/ws',
                protocols: '',
                sendMessage: '',
                heartbeatInterval: 0,
                heartbeatMessage: 'ping',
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
      mockDataJson: stringifyJsObject(
        {
          values: [210, 185, 290, 340, 275, 410]
        },
        2
      )
    }
  }
  emit('change')
}

function handleCustomSourceChange() {
  const el = activeElement.value
  if (!el || el.dataBinding.mode !== 'custom' || !el.dataBinding.customSource) return
  el.dataBinding = {
    ...el.dataBinding,
    customSource: { ...el.dataBinding.customSource }
  }
  emit('change')
}

async function triggerElementDataTest() {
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
    await nextTick()
    props.engine.dataSources.triggerCustomElementTest(el.id)
  }
  emit('change')
}

function handleElementNameChange(val: string | number) {
  const el = activeElement.value
  if (!el) return
  el.name = String(val)
  props.engine.syncBoundControlVariable(el)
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
    class="flex h-full shrink-0 flex-col border-l border-border bg-card text-base"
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
            <label class="text-sm font-medium inspector-label">图纸名称</label>
            <Input
              :model-value="props.engine.canvas.name"
              @update:model-value="props.engine.canvas.name = String($event); emit('change')"
            />
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div class="space-y-1.5">
              <label class="text-sm font-medium inspector-label">图纸宽度 (W)</label>
              <UnitInput
                :model-value="props.engine.canvas.width"
                :unit="props.engine.canvas.widthUnit || 'px'"
                :min="1"
                :max="20000"
                @update:model-value="props.engine.canvas.width = clampNumber($event, 1, 20000, 100); emit('change')"
                @update:unit="handleCanvasUnitChange('width', $event as SizeUnit)"
              />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-medium inspector-label">图纸高度 (H)</label>
              <UnitInput
                :model-value="props.engine.canvas.height"
                :unit="props.engine.canvas.heightUnit || 'px'"
                :min="1"
                :max="20000"
                @update:model-value="props.engine.canvas.height = clampNumber($event, 1, 20000, 100); emit('change')"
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

          <!-- Canvas Background Color & Background Media (Image / Video) -->
          <div class="space-y-2 pt-1">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <label class="text-sm font-medium inspector-label">背景与底图</label>
                <SegmentedControl
                  :block="false"
                  size="xs"
                  :model-value="canvasBgMediaMode"
                  :options="[
                    { value: 'image', label: '图片' },
                    { value: 'video', label: '视频' }
                  ]"
                  @update:model-value="canvasBgMediaMode = $event as 'image' | 'video'"
                />
              </div>
              <label
                v-if="canvasBgMediaMode === 'image'"
                class="inline-flex cursor-pointer items-center gap-1 text-xs text-primary hover:underline"
              >
                <Upload class="h-3.5 w-3.5" />
                <span>上传图片</span>
                <input type="file" accept="image/*" class="sr-only" @change="handleBgImageUpload($event, 'canvas')" />
              </label>
              <label
                v-else
                class="inline-flex cursor-pointer items-center gap-1 text-xs text-primary hover:underline"
              >
                <Film class="h-3.5 w-3.5" />
                <span>上传视频</span>
                <input type="file" accept="video/mp4,video/webm,video/ogg,video/*" class="sr-only" @change="handleCanvasBgVideoUpload" />
              </label>
            </div>
            <div v-if="canvasBgMediaMode === 'image'" class="flex items-center gap-1.5">
              <ColorPicker
                :model-value="props.engine.canvas.backgroundColor"
                @update:model-value="props.engine.canvas.backgroundColor = $event; emit('change')"
              />
              <Input
                class="flex-1"
                :model-value="props.engine.canvas.backgroundImage"
                placeholder="背景图 URL..."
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
            <div v-else class="space-y-2">
              <div class="flex items-center gap-1.5">
                <ColorPicker
                  :model-value="props.engine.canvas.backgroundColor"
                  @update:model-value="props.engine.canvas.backgroundColor = $event; emit('change')"
                />
                <Input
                  class="flex-1"
                  :model-value="props.engine.canvas.backgroundVideo"
                  placeholder="背景视频 URL (MP4/WebM)..."
                  @update:model-value="props.engine.canvas.backgroundVideo = String($event); emit('change')"
                />
                <Button
                  v-if="props.engine.canvas.backgroundVideo"
                  variant="outline"
                  size="xs"
                  @click="props.engine.canvas.backgroundVideo = ''; emit('change')"
                >
                  清除
                </Button>
              </div>
              <div v-if="props.engine.canvas.backgroundVideo" class="grid grid-cols-3 gap-2 items-end">
                <div class="col-span-2 space-y-1">
                  <label class="text-xs font-medium text-muted-foreground">视频填充</label>
                  <SegmentedControl
                    size="xs"
                    :model-value="props.engine.canvas.backgroundVideoFit"
                    :options="[
                      { value: 'cover', label: '裁切铺满' },
                      { value: 'contain', label: '等比' },
                      { value: 'fill', label: '拉伸' }
                    ]"
                    @update:model-value="props.engine.canvas.backgroundVideoFit = $event as 'cover' | 'contain' | 'fill'; emit('change')"
                  />
                </div>
                <div class="space-y-1">
                  <label class="text-xs font-medium text-muted-foreground">透明度</label>
                  <Input
                    type="number"
                    step="0.05"
                    min="0"
                    max="1"
                    class="h-7 text-xs"
                    :model-value="props.engine.canvas.backgroundVideoOpacity"
                    @update:model-value="props.engine.canvas.backgroundVideoOpacity = clampNumber($event, 0, 1, 1); emit('change')"
                  />
                </div>
              </div>
            </div>
          </div>

          <!-- Canvas Layout & Grid -->
          <div class="grid grid-cols-2 gap-2.5 pt-1">
            <div class="space-y-1.5">
              <label class="text-sm font-medium inspector-label">图纸布局</label>
              <SegmentedControl
                :model-value="props.engine.canvas.layoutMode"
                :options="VISUAL_CANVAS_LAYOUT_OPTIONS"
                @update:model-value="props.engine.canvas.layoutMode = $event as any; emit('change')"
              />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-medium inspector-label">网格步进 (px)</label>
              <Input
                type="number"
                min="5"
                max="200"
                :model-value="props.engine.canvas.gridSize"
                @update:model-value="
                  props.engine.canvas.gridSize = Math.floor(clampNumber($event, 5, 200, 30));
                  emit('change')
                "
              />
            </div>
          </div>

          <!-- Canvas Border Configurator (below 图纸布局) -->
          <div class="border-t border-border pt-3">
            <BorderBoxConfigEditor
              :model-value="props.engine.canvas.borderConfig"
              title="图纸边框配置"
              :default-padding="0"
              @update:model-value="props.engine.canvas.borderConfig = $event; emit('change')"
            />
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
      <div v-else-if="canvasTab === 'data'" class="flex-1 overflow-y-auto p-1 space-y-3.5 text-sm">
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
              content="非必填，以数组形式管理多个数据协议；每一项仅对应一种协议，可在下方切换 HTTP / SSE / WS / MQTT。"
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
                  aria-label="推送测试数据"
                  @click="testGlobalDataSource(src)"
                >
                  <Play class="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title="删除该全局协议"
                  aria-label="删除该全局协议"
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
                :global-variables="props.engine.canvas.globalVariables"
                @change="props.engine.syncDataSources(); emit('change')"
                @test="testGlobalDataSource"
              />
            </div>
          </div>
        </div>
      </div>
      <!-- Canvas Tab 3: Global Variables -->
      <div v-else-if="canvasTab === 'variables'" class="flex-1 overflow-y-auto p-1.5 text-sm">
        <GlobalVariablesEditor
          :variables="props.engine.canvas.globalVariables"
          @add="props.engine.canvas.addGlobalVariable($event)"
          @update="
            (id, patch) => {
              props.engine.canvas.updateGlobalVariable(id, patch)
              if ('name' in patch) {
                props.engine.syncDataSources()
              }
              const target = props.engine.canvas.globalVariables.find((v) => v.id === id)
              if (target?.name) {
                props.engine.dataSources.notifyVariableChanged(target.name)
              }
            }
          "
          @remove="props.engine.canvas.removeGlobalVariable($event)"
          @change="emit('change')"
        />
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
      <div v-if="singleTab === 'layout'" class="flex-1 overflow-y-auto p-1 space-y-3 text-sm">
        <!-- Unified Visual Frame, Alignment & Z-Order Card -->
        <div class="rounded-lg border border-border/80 bg-background p-3 space-y-2.5 shadow-xs">
          <!-- Top Bar: Quick Canvas Alignment + Z-Order Icon Group -->
          <div class="flex items-center justify-between gap-1.5 flex-wrap">
            <AlignmentButtonGroup
              mode="canvas"
              @align="props.engine.alignSelectedToCanvas($event); emit('change')"
            />
            <div
              role="group"
              aria-label="图层层级调整"
              class="inline-flex items-center rounded-md border border-border bg-background divide-x divide-border overflow-hidden"
            >
              <button
                type="button"
                title="置于顶层"
                aria-label="置于顶层"
                class="inline-flex h-7 w-7 items-center justify-center text-foreground/85 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors cursor-pointer"
                @click="props.engine.bringSelectedToFront(); emit('change')"
              >
                <BringToFront class="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="上移一层"
                aria-label="上移一层"
                class="inline-flex h-7 w-7 items-center justify-center text-foreground/85 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors cursor-pointer"
                @click="props.engine.bringSelectedForward(); emit('change')"
              >
                <ArrowUp class="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="下移一层"
                aria-label="下移一层"
                class="inline-flex h-7 w-7 items-center justify-center text-foreground/85 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors cursor-pointer"
                @click="props.engine.sendSelectedBackward(); emit('change')"
              >
                <ArrowDown class="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="置于底层"
                aria-label="置于底层"
                class="inline-flex h-7 w-7 items-center justify-center text-foreground/85 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors cursor-pointer"
                @click="props.engine.sendSelectedToBack(); emit('change')"
              >
                <SendToBack class="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <!-- Element Name + Inline Lock Toggle Button -->
          <div class="flex items-center gap-1.5">
            <Input
              class="flex-1"
              :model-value="activeElement.name"
              placeholder="组件名称"
              @update:model-value="handleElementNameChange($event)"
            />
            <button
              type="button"
              :aria-pressed="Boolean(activeElement.frame.locked)"
              :aria-label="activeElement.frame.locked ? '解锁组件' : '锁定组件'"
              :title="activeElement.frame.locked ? '已锁定位置尺寸（点击解锁）' : '点击锁定位置与尺寸'"
              class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer"
              :class="
                activeElement.frame.locked
                  ? 'border-amber-500/50 bg-amber-500/15 text-amber-500'
                  : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground'
              "
              @click="activeElement.frame.locked = !activeElement.frame.locked; emit('change')"
            >
              <Lock v-if="activeElement.frame.locked" class="h-4 w-4" />
              <Unlock v-else class="h-4 w-4" />
            </button>
          </div>

          <!-- Spatial X / Y / W / H / Z / Rotate Grid -->
          <div class="grid grid-cols-2 gap-2">
            <div class="space-y-1">
              <label class="text-sm font-medium inspector-label">X 坐标</label>
              <UnitInput
                :model-value="activeElement.frame.x"
                :unit="activeElement.frame.xUnit || 'px'"
                :disabled="Boolean(activeElement.frame.locked)"
                :min="activeElement.frame.xUnit && activeElement.frame.xUnit !== 'px' ? -100 : undefined"
                :max="activeElement.frame.xUnit && activeElement.frame.xUnit !== 'px' ? 100 : undefined"
                @update:model-value="activeElement.setPosition(Number($event), activeElement.frame.y); emit('change')"
                @update:unit="handleElementUnitChange('x', $event as SizeUnit)"
              />
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium inspector-label">Y 坐标</label>
              <UnitInput
                :model-value="activeElement.frame.y"
                :unit="activeElement.frame.yUnit || 'px'"
                :disabled="Boolean(activeElement.frame.locked)"
                :min="activeElement.frame.yUnit && activeElement.frame.yUnit !== 'px' ? -100 : undefined"
                :max="activeElement.frame.yUnit && activeElement.frame.yUnit !== 'px' ? 100 : undefined"
                @update:model-value="activeElement.setPosition(activeElement.frame.x, Number($event)); emit('change')"
                @update:unit="handleElementUnitChange('y', $event as SizeUnit)"
              />
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium inspector-label">宽度 (W)</label>
              <UnitInput
                :model-value="activeElement.frame.width"
                :unit="activeElement.frame.widthUnit || 'px'"
                :disabled="Boolean(activeElement.frame.locked)"
                :min="!activeElement.frame.widthUnit || activeElement.frame.widthUnit === 'px' ? 20 : 1"
                :max="100000"
                @update:model-value="activeElement.setSize(Number($event), activeElement.frame.height); emit('change')"
                @update:unit="handleElementUnitChange('width', $event as SizeUnit)"
              />
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium inspector-label">高度 (H)</label>
              <UnitInput
                :model-value="activeElement.frame.height"
                :unit="activeElement.frame.heightUnit || 'px'"
                :disabled="Boolean(activeElement.frame.locked)"
                :min="!activeElement.frame.heightUnit || activeElement.frame.heightUnit === 'px' ? 20 : 1"
                :max="100000"
                @update:model-value="activeElement.setSize(activeElement.frame.width, Number($event)); emit('change')"
                @update:unit="handleElementUnitChange('height', $event as SizeUnit)"
              />
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium inspector-label">层级 (Z)</label>
              <Input
                type="number"
                min="1"
                max="9999"
                :model-value="activeElement.frame.zIndex"
                @update:model-value="activeElement.frame.zIndex = Math.floor(clampNumber($event, 1, 9999, 1)); emit('change')"
              />
            </div>
            <div class="space-y-1">
              <label class="text-sm font-medium inspector-label">旋转 (°)</label>
              <Input
                type="number"
                min="-360"
                max="360"
                :disabled="Boolean(activeElement.frame.locked)"
                :model-value="activeElement.frame.rotation"
                @update:model-value="activeElement.frame.rotation = clampNumber($event, -360, 360, 0); emit('change')"
              />
            </div>
          </div>

          <div class="flex items-center gap-1.5 pt-0.5">
            <Button
              variant="outline"
              size="xs"
              class="flex-1"
              :disabled="Boolean(activeElement.frame.locked)"
              @click="applyElementSizePreset(33.33, 50, '%')"
            >
              33%×50%
            </Button>
            <Button
              variant="outline"
              size="xs"
              class="flex-1"
              :disabled="Boolean(activeElement.frame.locked)"
              @click="applyElementSizePreset(50, 50, '%')"
            >
              50%×50%
            </Button>
            <Button
              variant="outline"
              size="xs"
              class="flex-1"
              :disabled="Boolean(activeElement.frame.locked)"
              @click="applyElementSizePreset(100, 50, '%')"
            >
              100%×50%
            </Button>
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
            :renderer="activeElement.renderer"
            :set-option-opts="activeElement.setOptionOpts"
            @update:inherit-global="activeElement.inheritGlobalOption = $event"
            @update:renderer="activeElement.renderer = $event"
            @update:set-option-opts="activeElement.setOptionOpts = $event"
            @change="emit('change')"
          />
        </template>

        <!-- 2. Text / DateTime & Multi-Gradient Editor -->
        <template v-else-if="activeElement instanceof TextElement">
          <TextConfigEditor
            :element="activeElement"
            :global-font-family="props.engine.canvas.fontFamily"
            @change="emit('change')"
          />
        </template>

        <!-- 3. DataV Component Configuration (Decoration / Button) -->
        <template v-else-if="activeElement instanceof DataVElement">
          <DataVConfigEditor
            :element="activeElement"
            @change="emit('change')"
          />
        </template>

        <!-- 4. Shadcn-UI Date Picker Configuration -->
        <template v-else-if="activeElement instanceof DatePickerElement">
          <DatePickerConfigEditor
            :element="activeElement"
            @sync-variable="props.engine.syncDatePickerVariable(activeElement)"
            @change="emit('change')"
          />
        </template>

        <!-- 5. Shadcn-UI Interactive Controls (Input / Pagination / RadioGroup / Tabs / ToggleGroup) -->
        <template
          v-else-if="
            activeElement instanceof InputElement ||
            activeElement instanceof PaginationElement ||
            activeElement instanceof RadioGroupElement ||
            activeElement instanceof TabsElement ||
            activeElement instanceof ToggleGroupElement
          "
        >
          <InteractiveControlConfigEditor
            :element="activeElement"
            @sync-variable="props.engine.syncBoundControlVariable(activeElement)"
            @change="emit('change')"
          />
        </template>

        <!-- 6. Shadcn-UI Data Table Config -->
        <template v-else-if="activeElement instanceof TableElement">
          <TableConfigEditor
            :element="activeElement"
            @change="emit('change')"
          />
        </template>

        <!-- 7. Image / Video Media Display Config -->
        <template v-else-if="activeElement instanceof ImageElement || activeElement instanceof VideoElement">
          <MediaConfigEditor
            :element="activeElement"
            @change="emit('change')"
          />
        </template>

        <!-- 8. External Iframe + Bridge Config -->
        <template v-else-if="activeElement instanceof IframeElement">
          <IframeConfigEditor
            :element="activeElement"
            @change="emit('change')"
          />
        </template>

        <!-- 9. SVG Icon Component Config -->
        <template v-else-if="activeElement instanceof SvgElement">
          <SvgConfigEditor
            :element="activeElement"
            @change="emit('change')"
          />
        </template>
      </div>

      <!-- Single Tab 3: Data Protocol Binding & Monaco Callback -->
      <div v-else-if="singleTab === 'data'" class="flex-1 overflow-y-auto p-1 space-y-3.5 text-sm">
        <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs">
          <div class="font-semibold">数据源模式</div>
          <SegmentedControl
            :model-value="activeElement.dataBinding.mode"
            :options="[
              { value: 'none', label: '静态数据', title: '使用静态 Option 数据' },
              { value: 'global', label: '全局协议池', title: '复用图纸全局数据源' },
              { value: 'custom', label: '独立协议', title: '单独配置 HTTP / SSE / WS / MQTT' }
            ]"
            @update:model-value="setElementBindingMode($event as DataBindingMode)"
          />

          <div v-if="activeElement.dataBinding.mode === 'global'" class="space-y-2.5 pt-1">
            <div class="flex items-center gap-1.5">
              <Select
                class="flex-1"
                :model-value="activeElement.dataBinding.globalSourceId || ''"
                :clearable="true"
                :options="
                  props.engine.canvas.globalDataSources.map((s) => ({
                    label: `[${s.protocol.toUpperCase()}] ${s.name}`,
                    value: s.id
                  }))
                "
                placeholder="选择全局数据协议..."
                @update:model-value="activeElement.dataBinding.globalSourceId = $event; emit('change')"
              />
              <Button variant="secondary" size="sm" class="shrink-0" title="触发数据推送" @click="triggerElementDataTest">
                <Play class="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>测试</span>
              </Button>
            </div>
          </div>

          <div
            v-else-if="activeElement.dataBinding.mode === 'custom' && activeElement.dataBinding.customSource"
            class="border-t border-border pt-3"
          >
            <ProtocolConfigFields
              :source="activeElement.dataBinding.customSource"
              :global-variables="props.engine.canvas.globalVariables"
              :show-name="false"
              @change="handleCustomSourceChange"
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
              <span>数据映射回调</span>
            </span>
            <Badge variant="outline">
              {{ callbackSignatureHint }}
            </Badge>
          </div>
          <div class="p-2.5">
            <MonacoCodeEditor
              :model-value="activeElement.dataBinding.callbackCode"
              language="javascript"
              height="150px"
              :title="`编写数据转换填充回调函数 ${callbackSignatureHint}`"
              @update:model-value="activeElement.dataBinding.callbackCode = $event; emit('change')"
            />
          </div>
        </div>
      </div>

      <!-- Single Tab 4: ECharts Interactive Events Configurator -->
      <div
        v-else-if="singleTab === 'events' && activeElement instanceof ChartElement"
        class="flex-1 overflow-y-auto p-1 space-y-3 text-sm"
      >
        <ChartEventsEditor
          :element="activeElement"
          @change="emit('change')"
        />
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
        <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs">
          <div class="font-semibold">多图形对齐、分布与尺寸同步</div>
          <AlignmentButtonGroup
            mode="selection"
            :show-distribute="true"
            :show-match-size="true"
            :can-distribute="selectedElements.length >= 3"
            @align="props.engine.alignSelectedElements($event); emit('change')"
            @distribute="props.engine.distributeSelectedElements($event); emit('change')"
            @match-size="props.engine.matchSelectedElementsSize($event); emit('change')"
          />
        </div>

        <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs">
          <div class="font-semibold">相对图纸边界对齐</div>
          <AlignmentButtonGroup
            mode="canvas"
            @align="props.engine.alignSelectedToCanvas($event); emit('change')"
          />
        </div>

        <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs">
          <div class="font-semibold">批量容器外观</div>
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <label class="text-sm font-medium inspector-label">背景与底图</label>
              <label class="inline-flex cursor-pointer items-center gap-1 text-xs text-primary hover:underline">
                <Upload class="h-3.5 w-3.5" />
                <span>上传图片</span>
                <input type="file" accept="image/*" class="sr-only" @change="handleBgImageUpload($event, 'multi')" />
              </label>
            </div>
            <div class="flex items-center gap-1.5">
              <ColorPicker
                :model-value="selectedElements[0]?.style.backgroundColor || 'rgba(24, 24, 27, 0.75)'"
                @update:model-value="updateMultiStyle('backgroundColor', $event)"
              />
              <Input
                class="flex-1"
                :model-value="selectedElements[0]?.style.backgroundImage || ''"
                placeholder="批量背景图 URL..."
                @update:model-value="updateMultiStyle('backgroundImage', String($event))"
              />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div class="space-y-1.5">
              <label class="text-sm font-medium inspector-label">圆角 (px)</label>
              <Input
                type="number"
                min="0"
                max="200"
                :model-value="selectedElements[0]?.style.borderRadius ?? 8"
                @update:model-value="updateMultiStyle('borderRadius', clampNumber($event, 0, 200, 0))"
              />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-medium inspector-label">内边距 (px)</label>
              <Input
                type="number"
                min="0"
                max="200"
                :model-value="selectedElements[0]?.style.padding ?? 12"
                @update:model-value="updateMultiStyle('padding', clampNumber($event, 0, 200, 0))"
              />
            </div>
          </div>
        </div>
      </div>
    </template>
  </aside>
</template>
