<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import {
  ChevronDown,
  ChevronRight,
  Code2,
  Eye,
  Sparkles,
  Plus,
  Trash2,
  Palette,
  Layers,
  HelpCircle
} from 'lucide-vue-next'
import type {
  EChartsOptionRecord,
  EChartsRendererType,
  EChartsSetOptionOpts
} from '@/core/types/schema'
import { OptionMerger } from '@/core/option/OptionMerger'
import { ECHARTS_THEME_PRESETS, type EChartsThemeStylePreset } from '@/core/option/echartsThemes'
import { FONT_FAMILY_PRESETS } from '@/core/presets/fontPresets'
import {
  ORIENT_OPTIONS,
  PX_ONLY_UNIT_OPTIONS,
  TOOLBOX_IMAGE_TYPE_OPTIONS,
  DATAZOOM_FILTER_MODE_OPTIONS,
  DATAZOOM_TRIGGER_OPTIONS,
  LEGEND_ALIGN_OPTIONS,
  POSITION_LEFT_OPTIONS,
  POSITION_TOP_OPTIONS,
  POSITION_EDGE_OPTIONS,
  LEGEND_SIZE_OPTIONS,
  ECHARTS_RENDERER_OPTIONS
} from '@/libs/options'
import {
  getNestedValue,
  setNestedValue,
  getSeriesTypeBadgeClass
} from '@/utils/objectPath'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import ComboInput from '@/components/ui/ComboInput.vue'
import Select from '@/components/ui/Select.vue'
import Switch from '@/components/ui/Switch.vue'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Tooltip from '@/components/ui/Tooltip.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import CollapseTransition from '@/components/ui/CollapseTransition.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'
import SeriesItemEditor from './SeriesItemEditor.vue'
import AxisConfigEditor from './AxisConfigEditor.vue'
import OptionSection from './OptionSection.vue'
import type { EChartsOptionEditorProps } from './types'

const props = withDefaults(defineProps<EChartsOptionEditorProps>(), {
  inheritGlobal: true,
  renderer: 'canvas',
  setOptionOpts: () => ({ notMerge: false, lazyUpdate: false })
})

const emit = defineEmits<{
  (e: 'update:option', value: EChartsOptionRecord): void
  (e: 'update:inheritGlobal', value: boolean): void
  (e: 'update:renderer', value: EChartsRendererType): void
  (e: 'update:setOptionOpts', value: EChartsSetOptionOpts): void
  (e: 'change'): void
}>()

const replaceMergeText = computed(() => {
  const rm = props.setOptionOpts?.replaceMerge
  if (Array.isArray(rm)) return rm.join(', ')
  return rm || ''
})

function updateSetOptionOpts(patch: Partial<EChartsSetOptionOpts>) {
  const next: EChartsSetOptionOpts = {
    notMerge: Boolean(props.setOptionOpts?.notMerge),
    lazyUpdate: Boolean(props.setOptionOpts?.lazyUpdate),
    ...(props.setOptionOpts?.replaceMerge !== undefined
      ? { replaceMerge: props.setOptionOpts.replaceMerge }
      : {}),
    ...patch
  }
  if (next.replaceMerge === undefined || next.replaceMerge === '') {
    delete next.replaceMerge
  }
  emit('update:setOptionOpts', next)
  emit('change')
}

function handleReplaceMergeInput(raw: string | number) {
  const parts = String(raw)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (parts.length === 0) {
    updateSetOptionOpts({ replaceMerge: undefined })
  } else if (parts.length === 1) {
    updateSetOptionOpts({ replaceMerge: parts[0] })
  } else {
    updateSetOptionOpts({ replaceMerge: parts })
  }
}

const merger = new OptionMerger()
const openSections = ref<Record<string, boolean>>({
  palette: props.mode === 'global',
  textStyle: props.mode === 'global',
  series: props.mode === 'instance',
  title: true,
  legend: false,
  tooltip: false,
  grid: false,
  xAxis: false,
  yAxis: false,
  visualMap: false,
  toolbox: false,
  dataZoom: false,
  radar: false,
  coord3D: false,
  calendar: false,
  singleAxis: false,
  parallel: false,
  polar: false,
  code: true
})

const expandedSeriesIndex = ref<number>(0)
const showMergedPreview = ref(false)
const jsonText = ref(JSON.stringify(props.option, null, 2))
const jsonError = ref<string | null>(null)
const selectedThemeKey = ref<string>('shadcn-dark')

watch(
  () => props.option,
  (newOpt) => {
    const formatted = JSON.stringify(newOpt, null, 2)
    if (formatted !== jsonText.value) {
      jsonText.value = formatted
      jsonError.value = null
    }
  },
  { deep: true }
)

const mergedPreviewString = computed(() => {
  if (props.mode === 'global' || !props.globalOption) {
    return JSON.stringify(props.option, null, 2)
  }
  const resolved = merger.mergeOptions(props.globalOption, props.option, props.inheritGlobal)
  return JSON.stringify(resolved, null, 2)
})

function toggleSection(key: string) {
  openSections.value[key] = !openSections.value[key]
}

function getNested(path: string[], fallback: any = '') {
  const localVal = getNestedValue(props.option, path, undefined)
  if (localVal !== undefined) return localVal
  if (props.mode === 'instance' && props.inheritGlobal && props.globalOption) {
    return getNestedValue(props.globalOption, path, fallback)
  }
  return fallback
}

function setNested(path: string[], value: any) {
  setNestedValue(props.option, path, value)
  syncAndEmit()
}

function syncAndEmit() {
  jsonText.value = JSON.stringify(props.option, null, 2)
  emit('update:option', props.option)
  emit('change')
}

function handleCodeChange(val: string) {
  jsonText.value = val
  try {
    const parsed = JSON.parse(val)
    if (parsed && typeof parsed === 'object') {
      jsonError.value = null
      for (const k of Object.keys(props.option)) {
        delete props.option[k]
      }
      Object.assign(props.option, parsed)
      emit('update:option', props.option)
      emit('change')
    }
  } catch (err) {
    jsonError.value = err instanceof Error ? err.message : 'JSON 语法错误'
  }
}

// DataZoom (区域缩放)
const hasDataZoom = computed(() => {
  return Array.isArray(props.option.dataZoom) && props.option.dataZoom.length > 0
})

function updateDataZoomRange(key: 'start' | 'end' | 'minSpan' | 'maxSpan', val: number | undefined) {
  if (!Array.isArray(props.option.dataZoom)) return
  for (const dz of props.option.dataZoom) {
    if (dz && typeof dz === 'object') {
      if (val === undefined || Number.isNaN(val)) {
        delete dz[key]
      } else {
        dz[key] = Math.min(100, Math.max(0, Number(val)))
      }
    }
  }
  syncAndEmit()
}

function updateAllDataZoomField(key: string, val: any) {
  if (!Array.isArray(props.option.dataZoom)) return
  for (const dz of props.option.dataZoom) {
    if (dz && typeof dz === 'object') {
      if (val === undefined || val === '') {
        delete dz[key]
      } else {
        dz[key] = val
      }
    }
  }
  syncAndEmit()
}

function getTypedDataZoom(type: 'inside' | 'slider'): Record<string, any> | undefined {
  if (!Array.isArray(props.option.dataZoom)) return undefined
  return props.option.dataZoom.find((z: any) => z?.type === type)
}

function updateTypedDataZoomField(type: 'inside' | 'slider', key: string, val: any) {
  const target = getTypedDataZoom(type)
  if (!target) return
  if (val === undefined || val === '') {
    delete target[key]
  } else {
    target[key] = val
  }
  syncAndEmit()
}

function parseDataZoomTrigger(raw: string): boolean | 'shift' | 'ctrl' | 'alt' {
  if (raw === 'true') return true
  if (raw === 'false') return false
  if (raw === 'shift' || raw === 'ctrl' || raw === 'alt') return raw
  return true
}

const hasRadarCoord = computed(() => {
  return Boolean(
    props.option.radar ||
      (Array.isArray(props.option.series) && props.option.series.some((s: any) => s?.type === 'radar'))
  )
})

const has3DCoord = computed(() => {
  return Boolean(props.option.grid3D || props.option.globe)
})

const hasCalendarCoord = computed(() => Boolean(props.option.calendar))
const hasSingleAxisCoord = computed(() => Boolean(props.option.singleAxis))
const hasParallelCoord = computed(() => Boolean(props.option.parallel || props.option.parallelAxis))
const hasPolarCoord = computed(() => Boolean(props.option.polar || props.option.angleAxis || props.option.radiusAxis))

function updateCalendarCellSize(raw: string | number) {
  const str = String(raw)
  const parts = str.split(',').map((s) => s.trim()).filter(Boolean)
  if (parts.length > 1) {
    setNested(
      ['calendar', 'cellSize'],
      parts.map((p) => (p === 'auto' || Number.isNaN(Number(p)) ? p : Number(p)))
    )
    return
  }
  setNested(['calendar', 'cellSize'], str === '' || Number.isNaN(Number(str)) ? str : Number(str))
}

const gridUnitOptions: SelectOption[] = [
  { label: 'px', value: 'px' },
  { label: '%', value: '%' }
]

const activeGridIndex = ref(0)

const gridArray = computed<Record<string, any>[] | null>(() => {
  const val = props.option.grid
  return Array.isArray(val) ? val : null
})

const gridCount = computed(() => (gridArray.value ? gridArray.value.length : 1))

watch(
  () => gridArray.value?.length ?? 0,
  (len) => {
    if (len > 0 && activeGridIndex.value >= len) {
      activeGridIndex.value = 0
    }
  }
)

function getGridNested<T>(path: string[], fallback: T): T {
  const arr = gridArray.value
  if (arr) {
    const item = arr[activeGridIndex.value]
    return item ? getNestedValue<T>(item, path, fallback) : fallback
  }
  if (props.option.grid && typeof props.option.grid === 'object') {
    return getNestedValue<T>(props.option.grid, path, fallback)
  }
  if (props.inheritGlobal && props.globalOption) {
    const gVal = props.globalOption.grid
    if (Array.isArray(gVal)) {
      const gItem = gVal[activeGridIndex.value] ?? gVal[0]
      if (gItem) return getNestedValue(gItem, path, fallback)
    } else if (gVal && typeof gVal === 'object') {
      return getNestedValue(gVal, path, fallback)
    }
  }
  return fallback
}

function ensureLocalGridArray(): Record<string, any>[] {
  if (Array.isArray(props.option.grid)) {
    return props.option.grid
  }
  if (props.option.grid && typeof props.option.grid === 'object') {
    props.option.grid = [JSON.parse(JSON.stringify(props.option.grid))]
    return props.option.grid
  }
  if (props.mode === 'instance' && props.inheritGlobal && props.globalOption?.grid) {
    const gGrid = props.globalOption.grid
    props.option.grid = Array.isArray(gGrid)
      ? JSON.parse(JSON.stringify(gGrid))
      : [JSON.parse(JSON.stringify(gGrid))]
    return props.option.grid as Record<string, any>[]
  }
  props.option.grid = [{}]
  return props.option.grid
}

function setGridNested(path: string[], value: unknown) {
  const arr = ensureLocalGridArray()
  if (!arr[activeGridIndex.value] || typeof arr[activeGridIndex.value] !== 'object') {
    arr[activeGridIndex.value] = {}
  }
  const item = arr[activeGridIndex.value]
  if (value === undefined && path.length === 1) {
    delete item[path[0]]
  } else {
    setNestedValue(item, path, value)
  }
  syncAndEmit()
}

function addGrid() {
  const arr = ensureLocalGridArray()
  const nextGrid = { top: '55%', left: 16, right: 16, bottom: 16, containLabel: true }
  arr.push(nextGrid)
  activeGridIndex.value = arr.length - 1
  syncAndEmit()
}

function removeGrid(idx: number) {
  const cur = props.option.grid
  if (!Array.isArray(cur) || cur.length <= 1) return
  cur.splice(idx, 1)
  if (activeGridIndex.value >= cur.length) {
    activeGridIndex.value = cur.length - 1
  }
  syncAndEmit()
}

// Theme & Palette Management
const paletteColors = computed<string[]>(() => {
  if (Array.isArray(props.option.color) && props.option.color.length > 0) {
    return props.option.color
  }
  if (props.globalOption && Array.isArray(props.globalOption.color)) {
    return props.globalOption.color
  }
  return ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4']
})

function applyThemePreset(theme: EChartsThemeStylePreset) {
  selectedThemeKey.value = theme.key
  props.option.color = [...theme.colors]
  props.option.backgroundColor = theme.backgroundColor
  setNested(['textStyle', 'color'], theme.textColor)
  if (props.option.title && typeof props.option.title === 'object' && !Array.isArray(props.option.title)) {
    if (props.option.title.textStyle) delete props.option.title.textStyle.color
    if (props.option.title.subtextStyle) delete props.option.title.subtextStyle.color
  }
  if (props.option.legend && typeof props.option.legend === 'object' && !Array.isArray(props.option.legend)) {
    if (props.option.legend.textStyle) delete props.option.legend.textStyle.color
  }
  if (props.option.xAxis) {
    const xList = Array.isArray(props.option.xAxis) ? props.option.xAxis : [props.option.xAxis]
    for (const ax of xList) {
      if (ax && typeof ax === 'object') {
        setNestedValue(ax, ['axisLine', 'lineStyle', 'color'], theme.axisLineColor)
        if (ax.axisLabel) delete ax.axisLabel.color
      }
    }
  }
  if (props.option.yAxis) {
    const yList = Array.isArray(props.option.yAxis) ? props.option.yAxis : [props.option.yAxis]
    for (const ax of yList) {
      if (ax && typeof ax === 'object') {
        setNestedValue(ax, ['splitLine', 'lineStyle', 'color'], theme.splitLineColor)
        if (ax.axisLabel) delete ax.axisLabel.color
      }
    }
  }
  syncAndEmit()
}

function updatePaletteColor(index: number, colorVal: string) {
  const next = [...paletteColors.value]
  next[index] = colorVal
  setNested(['color'], next)
}

function addPaletteColor() {
  const next = [...paletteColors.value, '#38bdf8']
  setNested(['color'], next)
}

function removePaletteColor(index: number) {
  if (paletteColors.value.length <= 2) return
  const next = paletteColors.value.filter((_, idx) => idx !== index)
  setNested(['color'], next)
}

// Series Array Management
const seriesList = computed<Record<string, any>[]>(() => {
  if (!Array.isArray(props.option.series)) return []
  return props.option.series
})

function addSeriesItem() {
  if (!Array.isArray(props.option.series)) {
    props.option.series = []
  }
  const existingType = props.option.series[0]?.type || 'bar'
  const idx = props.option.series.length + 1
  const newSeries: Record<string, any> =
    existingType === 'pie'
      ? {
          name: `新饼图系列 #${idx}`,
          type: 'pie',
          radius: ['40%', '70%'],
          data: [
            { value: 320, name: '类别 A' },
            { value: 240, name: '类别 B' }
          ]
        }
      : {
          name: `系列 #${idx}`,
          type: existingType === 'line' ? 'line' : 'bar',
          smooth: existingType === 'line',
          data: [150, 210, 180, 260, 230, 310]
        }
  props.option.series.push(newSeries)
  expandedSeriesIndex.value = props.option.series.length - 1
  syncAndEmit()
}

function removeSeriesItem(idx: number) {
  if (!Array.isArray(props.option.series)) return
  props.option.series.splice(idx, 1)
  if (expandedSeriesIndex.value >= props.option.series.length) {
    expandedSeriesIndex.value = Math.max(0, props.option.series.length - 1)
  }
  syncAndEmit()
}

// DataZoom Helpers
const hasInsideDataZoom = computed(() => {
  return (
    Array.isArray(props.option.dataZoom) &&
    props.option.dataZoom.some((z: any) => z?.type === 'inside')
  )
})

const hasSliderDataZoom = computed(() => {
  return (
    Array.isArray(props.option.dataZoom) &&
    props.option.dataZoom.some((z: any) => z?.type === 'slider')
  )
})

function toggleDataZoom(type: 'inside' | 'slider', enabled: boolean) {
  if (!Array.isArray(props.option.dataZoom)) {
    props.option.dataZoom = []
  }
  if (enabled) {
    if (!props.option.dataZoom.some((z: any) => z?.type === type)) {
      props.option.dataZoom.push({
        type,
        start: 0,
        end: 100
      })
    }
  } else {
    props.option.dataZoom = props.option.dataZoom.filter((z: any) => z?.type !== type)
    if (props.option.dataZoom.length === 0) {
      delete props.option.dataZoom
    }
  }
  syncAndEmit()
}

const groupsContainerRef = ref<HTMLElement | null>(null)
const activeQuickGroup = ref<string>(props.mode === 'instance' ? 'series' : 'palette')

interface OptionGroupNavItem {
  key: string
  label: string
  title: string
}

const optionGroupNavItems = computed<OptionGroupNavItem[]>(() => {
  const items: OptionGroupNavItem[] = []
  if (props.mode === 'instance') {
    items.push({ key: 'series', label: '系列', title: '数据系列配置 (series 数组)' })
  }
  items.push(
    { key: 'palette', label: '主题', title: '调色板、主题风格与动画' },
    { key: 'textStyle', label: '字体', title: '全局字体与基础文本' },
    { key: 'title', label: '标题', title: '图表主副标题 (title)' },
    { key: 'legend', label: '图例', title: '图例配置 (legend)' },
    { key: 'tooltip', label: '提示', title: '提示框与指示器 (tooltip)' },
    { key: 'grid', label: '网格', title: '直角坐标系网格与边距 (grid)' },
    { key: 'xAxis', label: 'X轴', title: 'X 轴详细配置 (xAxis)' },
    { key: 'yAxis', label: 'Y轴', title: 'Y 轴详细配置 (yAxis)' },
    { key: 'visualMap', label: '映射', title: '视觉映射与热力色阶 (visualMap)' },
    { key: 'toolbox', label: '工具', title: '工具栏与导出控件 (toolbox)' }
  )
  if (props.mode === 'instance') {
    items.push({ key: 'dataZoom', label: '缩放', title: '区域缩放 (dataZoom)' })
    if (hasRadarCoord.value) items.push({ key: 'radar', label: '雷达', title: '雷达坐标系 (radar)' })
    if (has3DCoord.value) items.push({ key: 'coord3D', label: '3D', title: '3D 坐标系与视角' })
    if (hasCalendarCoord.value) items.push({ key: 'calendar', label: '日历', title: '日历坐标系 (calendar)' })
    if (hasSingleAxisCoord.value) items.push({ key: 'singleAxis', label: '单轴', title: '单轴坐标系 (singleAxis)' })
    if (hasParallelCoord.value) items.push({ key: 'parallel', label: '平行', title: '平行坐标系 (parallel)' })
    if (hasPolarCoord.value) items.push({ key: 'polar', label: '极坐', title: '极坐标系 (polar / angleAxis)' })
  }
  items.push({ key: 'code', label: 'JSON', title: 'Option JSON 结构编辑' })
  return items
})

async function scrollToOptionGroup(key: string) {
  activeQuickGroup.value = key
  if (key !== 'code') {
    openSections.value[key] = true
  }
  await nextTick()
  const target = groupsContainerRef.value?.querySelector<HTMLElement>(
    `[data-option-group="${key}"]`
  )
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
</script>

<template>
  <div class="relative flex items-start gap-2 text-base">
    <div ref="groupsContainerRef" class="min-w-0 flex-1 space-y-3">
    <!-- Inheritance Banner for Single Chart -->
    <div
      v-if="props.mode === 'instance'"
      class="flex items-center justify-between rounded-md border border-[#22C55E]/40 bg-[#22C55E]/10 px-3 py-2"
    >
      <div class="flex items-center gap-1.5 font-medium text-sm">
        <Sparkles class="h-4 w-4 text-[#22C55E]" />
        <span>继承图纸全局 Option</span>
        <Tooltip
          placement="top"
          content="开启后默认以图纸全局 ECharts Option 为基础深度合并当前图表配置"
        >
          <HelpCircle class="h-3.5 w-3.5 text-muted-foreground hover:text-[#22C55E] cursor-help" />
        </Tooltip>
      </div>
      <Switch
        :model-value="props.inheritGlobal"
        @update:model-value="emit('update:inheritGlobal', $event); emit('change')"
      />
    </div>

    <!-- Init Renderer & setOption Opts for Single Chart -->
    <div
      v-if="props.mode === 'instance'"
      class="rounded-lg border border-border/80 bg-background p-3 space-y-2.5 shadow-xs"
    >
      <div class="flex items-center justify-between">
        <span class="text-sm font-semibold text-foreground">渲染器与更新参数 (init &amp; setOption)</span>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-xs font-medium text-foreground/85">渲染器 (renderer)</label>
          <Select
            :model-value="props.renderer || 'canvas'"
            :options="ECHARTS_RENDERER_OPTIONS"
            @update:model-value="emit('update:renderer', $event as EChartsRendererType); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs font-medium text-foreground/85">局部替换 (replaceMerge)</label>
          <Input
            :model-value="replaceMergeText"
            placeholder="如 series 或 xAxis, series"
            @update:model-value="handleReplaceMergeInput"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="flex items-center justify-between rounded border border-border/70 bg-background/60 px-2.5 py-1.5">
          <label class="text-xs font-medium text-foreground/85" title="不与之前设置的配置合并 (opts.notMerge)">
            不合并 (notMerge)
          </label>
          <Switch
            :model-value="Boolean(props.setOptionOpts?.notMerge)"
            @update:model-value="updateSetOptionOpts({ notMerge: $event })"
          />
        </div>
        <div class="flex items-center justify-between rounded border border-border/70 bg-background/60 px-2.5 py-1.5">
          <label class="text-xs font-medium text-foreground/85" title="阻止立即更新图表 (opts.lazyUpdate)">
            延迟更新 (lazyUpdate)
          </label>
          <Switch
            :model-value="Boolean(props.setOptionOpts?.lazyUpdate)"
            @update:model-value="updateSetOptionOpts({ lazyUpdate: $event })"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- 1. SERIES ARRAY CONFIGURATION (option.series) — Core for Single Charts    -->
    <!-- ========================================================================= -->
    <div data-option-group="series"
      v-if="props.mode === 'instance'"
      class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden"
    >
      <button
        type="button"
        class="flex w-full items-center justify-between bg-muted/25 px-3 py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
        @click="toggleSection('series')"
      >
        <div class="flex items-center gap-1.5">
          <span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200" :class="openSections.series ? 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]' : ''"><ChevronRight class="h-3.5 w-3.5" /></span>
          <Layers class="h-4 w-4 text-primary" />
          <span>数据系列配置 (series 数组)</span>
        </div>
        <Badge variant="default">{{ seriesList.length }} 个系列</Badge>
      </button>

      <CollapseTransition>
      <div v-if="openSections.series" class="border-t border-border p-3 space-y-3 bg-card/50">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-foreground/85">
            支持多系列叠加（如折柱混合、多柱对比、多折线）
          </span>
          <Button variant="outline" size="xs" @click="addSeriesItem">
            <Plus class="h-3.5 w-3.5 text-primary" />
            <span>新增系列</span>
          </Button>
        </div>

        <div class="space-y-2">
          <div
            v-for="(sItem, sIdx) in seriesList"
            :key="sIdx"
            class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden"
          >
            <!-- Series Item Accordion Header -->
            <div
              class="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-muted/40 transition-colors"
              @click="expandedSeriesIndex = expandedSeriesIndex === sIdx ? -1 : sIdx"
            >
              <div class="flex items-center gap-2 truncate">
                <span
                  class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200"
                  :class="expandedSeriesIndex === sIdx ? 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]' : ''"
                >
                  <ChevronRight class="h-3.5 w-3.5" />
                </span>
                <span
                  class="inline-flex shrink-0 items-center rounded border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide shadow-sm"
                  :class="getSeriesTypeBadgeClass(sItem.type)"
                >
                  {{ sItem.type || 'bar' }}
                </span>
                <span class="font-medium truncate">
                  #{{ sIdx + 1 }} {{ sItem.name || `未命名系列` }}
                </span>
              </div>
              <div class="flex items-center gap-1 shrink-0" @click.stop>
                <Button
                  v-if="seriesList.length > 1"
                  variant="ghost"
                  size="icon"
                  title="删除该系列"
                  @click="removeSeriesItem(sIdx)"
                >
                  <Trash2 class="h-3.5 w-3.5 text-destructive" />
                </Button>
              </div>
            </div>

            <!-- Expanded Detailed Series Editor -->
            <CollapseTransition>
              <div
                v-if="expandedSeriesIndex === sIdx"
                class="border-t border-border p-3 bg-card/30"
              >
                <SeriesItemEditor
                  :series-item="sItem"
                  :index="sIdx"
                  @change="syncAndEmit"
                />
              </div>
            </CollapseTransition>
          </div>
        </div>
      </div>
      </CollapseTransition>
    </div>

    <!-- ========================================================================= -->
    <!-- 2. THEME STYLES, COLOR PALETTE & ANIMATION (ECharts Style Handbook)       -->
    <!-- ========================================================================= -->
    <div data-option-group="palette" class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between bg-muted/25 px-3 py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
        @click="toggleSection('palette')"
      >
        <div class="flex items-center gap-1.5">
          <span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200" :class="openSections.palette ? 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]' : ''"><ChevronRight class="h-3.5 w-3.5" /></span>
          <Palette class="h-4 w-4 text-primary" />
          <span class="transition-colors" :class="openSections.palette ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'">调色板、主题风格与动画 (Style & Theme)</span>
        </div>
      </button>

      <CollapseTransition>
      <div v-if="openSections.palette" class="border-t border-border p-3 space-y-3 bg-card/50">
        <!-- 8 Official & Curated Theme Style Presets -->
        <div class="space-y-1.5">
          <label class="text-xs font-medium text-muted-foreground">
            预设主题风格备选 (点击一键应用调色盘与坐标系配色)
          </label>
          <div class="grid grid-cols-2 gap-1.5">
            <button
              v-for="theme in ECHARTS_THEME_PRESETS"
              :key="theme.key"
              type="button"
              class="flex flex-col gap-1.5 rounded-md border p-2 text-left transition-all hover:border-primary/70"
              :class="
                selectedThemeKey === theme.key
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-background'
              "
              :title="theme.description"
              @click="applyThemePreset(theme)"
            >
              <span class="text-xs font-medium truncate">{{ theme.name }}</span>
              <div class="flex items-center gap-1">
                <span
                  v-for="(c, cIdx) in theme.colors.slice(0, 6)"
                  :key="cIdx"
                  class="h-3 flex-1 rounded-sm"
                  :style="{ backgroundColor: c }"
                />
              </div>
            </button>
          </div>
        </div>

        <!-- Custom Palette Color List -->
        <div class="space-y-1.5 pt-1">
          <div class="flex items-center justify-between">
            <label class="text-xs font-medium text-foreground/85">当前序列调色盘 (option.color)</label>
            <Button variant="outline" size="xs" @click="addPaletteColor">
              <Plus class="h-3 w-3" />
              <span>增加色值</span>
            </Button>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div
              v-for="(c, idx) in paletteColors"
              :key="idx"
              class="group relative inline-flex items-center"
            >
              <ColorPicker
                :model-value="c"
                @update:model-value="updatePaletteColor(idx, $event)"
              />
              <button
                v-if="paletteColors.length > 2"
                type="button"
                title="移除该色值"
                class="absolute -top-1.5 -right-1.5 hidden h-4 w-4 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm hover:text-destructive group-hover:inline-flex cursor-pointer"
                @click="removePaletteColor(idx)"
              >
                <Trash2 class="h-2.5 w-2.5" />
              </button>
            </div>
          </div>
        </div>

        <!-- Global Font Family & Base Text Style -->
        <div class="space-y-1.5 pt-1 border-t border-border">
          <label class="text-xs font-medium text-foreground/85">图表全局字体 (textStyle.fontFamily)</label>
          <Select
            :model-value="getNested(['textStyle', 'fontFamily'], FONT_FAMILY_PRESETS[0].value)"
            :options="FONT_FAMILY_PRESETS.map((f) => ({ label: f.label, value: f.value }))"
            @update:model-value="setNested(['textStyle', 'fontFamily'], $event)"
          />
        </div>

        <div class="space-y-1.5">
          <label class="text-xs font-medium text-foreground/85">图表背景色 (option.backgroundColor)</label>
          <ColorPicker
            :model-value="getNested(['backgroundColor'], 'transparent')"
            @update:model-value="setNested(['backgroundColor'], $event)"
          />
        </div>

        <!-- Animation Settings -->
        <div class="space-y-2 pt-1 border-t border-border">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-foreground/85">启用渲染动画 (animation)</span>
            <Switch
              :model-value="getNested(['animation'], true)"
              @update:model-value="setNested(['animation'], $event)"
            />
          </div>
          <div v-if="getNested(['animation'], true)" class="grid grid-cols-2 gap-2">
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">动画时长 (ms)</label>
              <Input
                type="number"
                :model-value="getNested(['animationDuration'], 600)"
                @update:model-value="setNested(['animationDuration'], Number($event))"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">缓动效果 (easing)</label>
              <Select
                :model-value="getNested(['animationEasing'], 'cubicOut')"
                :options="[
                  { label: '平滑减速 (cubicOut)', value: 'cubicOut' },
                  { label: '匀速线性 (linear)', value: 'linear' },
                  { label: '弹性震荡 (elasticOut)', value: 'elasticOut' },
                  { label: '回弹落地 (bounceOut)', value: 'bounceOut' },
                  { label: '超越回缩 (backOut)', value: 'backOut' }
                ]"
                @update:model-value="setNested(['animationEasing'], $event)"
              />
            </div>
          </div>
        </div>
      </div>
      </CollapseTransition>
    </div>

    <!-- ========================================================================= -->
    <!-- 2B. GLOBAL TEXT STYLE (option.textStyle)                                  -->
    <!-- ========================================================================= -->
    <div data-option-group="textStyle" class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between bg-muted/25 px-3 py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
        @click="toggleSection('textStyle')"
      >
        <div class="flex items-center gap-1.5">
          <span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200" :class="openSections.textStyle ? 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]' : ''"><ChevronRight class="h-3.5 w-3.5" /></span>
          <span class="transition-colors" :class="openSections.textStyle ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'">全局文本与字体样式 (textStyle)</span>
        </div>
        <Badge variant="secondary">option.textStyle</Badge>
      </button>

      <CollapseTransition>
      <div v-if="openSections.textStyle" class="border-t border-border p-3 space-y-2.5 bg-card/50">
        <div class="space-y-1.5">
          <label class="text-xs font-medium text-foreground/85">
            字体系列 (textStyle.fontFamily，覆盖 macOS / Windows 常用字体)
          </label>
          <Select
            :model-value="getNested(['textStyle', 'fontFamily'], FONT_FAMILY_PRESETS[0].value)"
            :options="FONT_FAMILY_PRESETS.map((f) => ({ label: f.label, value: f.value }))"
            @update:model-value="setNested(['textStyle', 'fontFamily'], $event)"
          />
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">文本颜色 (color)</label>
            <ColorPicker
              :model-value="getNested(['textStyle', 'color'], '#a1a1aa')"
              @update:model-value="setNested(['textStyle', 'color'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">基础字号 (fontSize)</label>
            <Input
              type="number"
              min="10"
              max="48"
              :model-value="getNested(['textStyle', 'fontSize'], 12)"
              @update:model-value="setNested(['textStyle', 'fontSize'], Number($event))"
            />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">字体粗细 (fontWeight)</label>
            <Select
              :model-value="String(getNested(['textStyle', 'fontWeight'], 'normal'))"
              :options="[
                { label: '常规 (normal)', value: 'normal' },
                { label: '中等 (500)', value: '500' },
                { label: '半粗 (600)', value: '600' },
                { label: '加粗 (bold)', value: 'bold' }
              ]"
              @update:model-value="setNested(['textStyle', 'fontWeight'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">字体风格 (fontStyle)</label>
            <Select
              :model-value="String(getNested(['textStyle', 'fontStyle'], 'normal'))"
              :options="[
                { label: '正常 (normal)', value: 'normal' },
                { label: '斜体 (italic)', value: 'italic' },
                { label: '倾斜 (oblique)', value: 'oblique' }
              ]"
              @update:model-value="setNested(['textStyle', 'fontStyle'], $event)"
            />
          </div>
        </div>
      </div>
      </CollapseTransition>
    </div>

    <!-- ========================================================================= -->
    <!-- 3. TITLE SECTION (option.title)                                           -->
    <!-- ========================================================================= -->
    <div data-option-group="title" class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between bg-muted/25 px-3 py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
        @click="toggleSection('title')"
      >
        <div class="flex items-center gap-1.5">
          <span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200" :class="openSections.title ? 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]' : ''"><ChevronRight class="h-3.5 w-3.5" /></span>
          <span class="transition-colors" :class="openSections.title ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'">标题组件配置 (title)</span>
        </div>
        <Badge variant="secondary">option.title</Badge>
      </button>

      <CollapseTransition>
      <div v-if="openSections.title" class="border-t border-border p-3 space-y-2.5 bg-card/50">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-foreground/85">显示标题 (title.show)</span>
          <Switch
            :model-value="getNested(['title', 'show'], true)"
            @update:model-value="setNested(['title', 'show'], $event)"
          />
        </div>
        <template v-if="props.mode === 'instance'">
          <div class="space-y-1.5">
            <label class="text-xs font-medium text-foreground/85">主标题文本 (text)</label>
            <Input
              :model-value="getNested(['title', 'text'], '')"
              placeholder="输入图表主标题..."
              @update:model-value="setNested(['title', 'text'], String($event))"
            />
          </div>
          <div class="space-y-1.5">
            <label class="text-xs font-medium text-foreground/85">副标题文本 (subtext)</label>
            <Input
              :model-value="getNested(['title', 'subtext'], '')"
              placeholder="输入副标题..."
              @update:model-value="setNested(['title', 'subtext'], String($event))"
            />
          </div>
        </template>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">左侧位置 (left)</label>
            <ComboInput
              :model-value="getNested(['title', 'left'], 'left')"
              :options="POSITION_LEFT_OPTIONS"
              value-type="auto"
              placeholder="left / center / 20"
              @update:model-value="setNested(['title', 'left'], $event === '' ? 'auto' : $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">顶部位置 (top)</label>
            <ComboInput
              :model-value="getNested(['title', 'top'], 6)"
              :options="POSITION_TOP_OPTIONS"
              value-type="auto"
              placeholder="6 / top / 10%"
              @update:model-value="setNested(['title', 'top'], $event === '' ? 'auto' : $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">右侧位置 (right)</label>
            <ComboInput
              :model-value="getNested(['title', 'right'], 'auto')"
              :options="POSITION_EDGE_OPTIONS"
              value-type="auto"
              placeholder="auto / 20 / 10%"
              @update:model-value="setNested(['title', 'right'], $event === '' ? 'auto' : $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">底部位置 (bottom)</label>
            <ComboInput
              :model-value="getNested(['title', 'bottom'], 'auto')"
              :options="POSITION_EDGE_OPTIONS"
              value-type="auto"
              placeholder="auto / 20 / 10%"
              @update:model-value="setNested(['title', 'bottom'], $event === '' ? 'auto' : $event)"
            />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">主标题字号 (fontSize)</label>
            <Input
              type="number"
              :model-value="getNested(['title', 'textStyle', 'fontSize'], 14)"
              @update:model-value="setNested(['title', 'textStyle', 'fontSize'], Number($event))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">主副间距 (itemGap)</label>
            <Input
              type="number"
              :model-value="getNested(['title', 'itemGap'], 6)"
              @update:model-value="setNested(['title', 'itemGap'], Number($event))"
            />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">主标题字重 (fontWeight)</label>
            <Select
              :model-value="String(getNested(['title', 'textStyle', 'fontWeight'], 600))"
              :options="[
                { label: '常规 (normal)', value: 'normal' },
                { label: '半粗 (600)', value: '600' },
                { label: '加粗 (bold)', value: 'bold' }
              ]"
              @update:model-value="setNested(['title', 'textStyle', 'fontWeight'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">副标题字号 (fontSize)</label>
            <Input
              type="number"
              :model-value="getNested(['title', 'subtextStyle', 'fontSize'], 11)"
              @update:model-value="setNested(['title', 'subtextStyle', 'fontSize'], Number($event))"
            />
          </div>
        </div>
        <div class="space-y-1">
          <label class="text-xs font-medium text-foreground/85">主标题文字颜色 (textStyle.color)</label>
          <ColorPicker
            :model-value="getNested(['title', 'textStyle', 'color'], '#f4f4f5')"
            @update:model-value="setNested(['title', 'textStyle', 'color'], $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs font-medium text-foreground/85">副标题文字颜色 (subtextStyle.color)</label>
          <ColorPicker
            :model-value="getNested(['title', 'subtextStyle', 'color'], '#a1a1aa')"
            @update:model-value="setNested(['title', 'subtextStyle', 'color'], $event)"
          />
        </div>
      </div>
      </CollapseTransition>
    </div>

    <!-- ========================================================================= -->
    <!-- 4. LEGEND SECTION (option.legend)                                         -->
    <!-- ========================================================================= -->
    <div data-option-group="legend" class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between bg-muted/25 px-3 py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
        @click="toggleSection('legend')"
      >
        <div class="flex items-center gap-1.5">
          <span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200" :class="openSections.legend ? 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]' : ''"><ChevronRight class="h-3.5 w-3.5" /></span>
          <span class="transition-colors" :class="openSections.legend ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'">图例组件配置 (legend)</span>
        </div>
        <Badge variant="secondary">option.legend</Badge>
      </button>

      <CollapseTransition>
      <div v-if="openSections.legend" class="border-t border-border p-3 space-y-2.5 bg-card/50">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-foreground/85">显示图例 (show)</span>
          <Switch
            :model-value="getNested(['legend', 'show'], true)"
            @update:model-value="setNested(['legend', 'show'], $event)"
          />
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">图例类型 (type)</label>
            <Select
              :model-value="getNested(['legend', 'type'], 'plain')"
              :options="[
                { label: '普通图例 (plain)', value: 'plain' },
                { label: '可滚动翻页 (scroll)', value: 'scroll' }
              ]"
              @update:model-value="setNested(['legend', 'type'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">布局朝向 (orient)</label>
            <Select
              :model-value="getNested(['legend', 'orient'], 'horizontal')"
              :options="[
                { label: '水平排列 (horizontal)', value: 'horizontal' },
                { label: '垂直排列 (vertical)', value: 'vertical' }
              ]"
              @update:model-value="setNested(['legend', 'orient'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">标记图形 (icon)</label>
            <Select
              :model-value="getNested(['legend', 'icon'], 'roundRect')"
              :options="[
                { label: '圆角矩形 (roundRect)', value: 'roundRect' },
                { label: '圆形 (circle)', value: 'circle' },
                { label: '矩形 (rect)', value: 'rect' },
                { label: '菱形 (diamond)', value: 'diamond' },
                { label: '三角形 (triangle)', value: 'triangle' }
              ]"
              @update:model-value="setNested(['legend', 'icon'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">文本对齐 (align)</label>
            <Select
              :model-value="getNested(['legend', 'align'], 'auto')"
              :options="LEGEND_ALIGN_OPTIONS"
              @update:model-value="setNested(['legend', 'align'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">图例间距 (itemGap)</label>
            <UnitInput
              :model-value="Number(getNested(['legend', 'itemGap'], 10))"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              @update:model-value="setNested(['legend', 'itemGap'], Math.max(0, Number($event) || 0))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">内边距 (padding)</label>
            <UnitInput
              :model-value="Number(getNested(['legend', 'padding'], 5))"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              @update:model-value="setNested(['legend', 'padding'], Math.max(0, Number($event) || 0))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">标记宽度 (itemWidth)</label>
            <UnitInput
              :model-value="Number(getNested(['legend', 'itemWidth'], 25))"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="4"
              @update:model-value="setNested(['legend', 'itemWidth'], Math.max(4, Number($event) || 25))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">标记高度 (itemHeight)</label>
            <UnitInput
              :model-value="Number(getNested(['legend', 'itemHeight'], 14))"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="4"
              @update:model-value="setNested(['legend', 'itemHeight'], Math.max(4, Number($event) || 14))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">组件宽度 (width)</label>
            <ComboInput
              :model-value="getNested(['legend', 'width'], 'auto')"
              :options="LEGEND_SIZE_OPTIONS"
              value-type="auto"
              placeholder="auto / 80% / 300"
              @update:model-value="setNested(['legend', 'width'], $event === '' ? 'auto' : $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">组件高度 (height)</label>
            <ComboInput
              :model-value="getNested(['legend', 'height'], 'auto')"
              :options="LEGEND_SIZE_OPTIONS"
              value-type="auto"
              placeholder="auto / 50% / 200"
              @update:model-value="setNested(['legend', 'height'], $event === '' ? 'auto' : $event)"
            />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">左侧距离 (left)</label>
            <ComboInput
              :model-value="getNested(['legend', 'left'], 'auto')"
              :options="POSITION_LEFT_OPTIONS"
              value-type="auto"
              placeholder="20 / 20% / left"
              @update:model-value="setNested(['legend', 'left'], $event === '' ? 'auto' : $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">顶部距离 (top)</label>
            <ComboInput
              :model-value="getNested(['legend', 'top'], 'auto')"
              :options="POSITION_TOP_OPTIONS"
              value-type="auto"
              placeholder="20 / 20% / top"
              @update:model-value="setNested(['legend', 'top'], $event === '' ? 'auto' : $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">右侧距离 (right)</label>
            <ComboInput
              :model-value="getNested(['legend', 'right'], 'auto')"
              :options="POSITION_EDGE_OPTIONS"
              value-type="auto"
              placeholder="20 / 20% / auto"
              @update:model-value="setNested(['legend', 'right'], $event === '' ? 'auto' : $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">底部距离 (bottom)</label>
            <ComboInput
              :model-value="getNested(['legend', 'bottom'], 'auto')"
              :options="POSITION_EDGE_OPTIONS"
              value-type="auto"
              placeholder="20 / 20% / auto"
              @update:model-value="setNested(['legend', 'bottom'], $event === '' ? 'auto' : $event)"
            />
          </div>
        </div>
        <div class="space-y-1">
          <label class="text-xs font-medium text-foreground/85">图例文字颜色 (textStyle.color)</label>
          <ColorPicker
            :model-value="getNested(['legend', 'textStyle', 'color'], '#a1a1aa')"
            @update:model-value="setNested(['legend', 'textStyle', 'color'], $event)"
          />
        </div>
      </div>
      </CollapseTransition>
    </div>

    <!-- ========================================================================= -->
    <!-- 5. TOOLTIP & AXIS POINTER SECTION (option.tooltip)                        -->
    <!-- ========================================================================= -->
    <div data-option-group="tooltip" class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between bg-muted/25 px-3 py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
        @click="toggleSection('tooltip')"
      >
        <div class="flex items-center gap-1.5">
          <span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200" :class="openSections.tooltip ? 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]' : ''"><ChevronRight class="h-3.5 w-3.5" /></span>
          <span class="transition-colors" :class="openSections.tooltip ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'">提示框与指示器 (tooltip)</span>
        </div>
        <Badge variant="secondary">option.tooltip</Badge>
      </button>

      <CollapseTransition>
      <div v-if="openSections.tooltip" class="border-t border-border p-3 space-y-2.5 bg-card/50">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-foreground/85">显示提示框 (tooltip.show)</span>
          <Switch
            :model-value="getNested(['tooltip', 'show'], true)"
            @update:model-value="setNested(['tooltip', 'show'], $event)"
          />
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">触发类型 (trigger)</label>
            <Select
              :model-value="getNested(['tooltip', 'trigger'], 'axis')"
              :options="[
                { label: '坐标轴触发 (axis)', value: 'axis' },
                { label: '数据项图形触发 (item)', value: 'item' },
                { label: '不触发 (none)', value: 'none' }
              ]"
              @update:model-value="setNested(['tooltip', 'trigger'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">指示器类型 (axisPointer)</label>
            <Select
              :model-value="getNested(['tooltip', 'axisPointer', 'type'], 'line')"
              :options="[
                { label: '直线指示器 (line)', value: 'line' },
                { label: '阴影指示器 (shadow)', value: 'shadow' },
                { label: '十字准星 (cross)', value: 'cross' },
                { label: '无指示器 (none)', value: 'none' }
              ]"
              @update:model-value="setNested(['tooltip', 'axisPointer', 'type'], $event)"
            />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">提示框背景色 (backgroundColor)</label>
            <ColorPicker
              :model-value="getNested(['tooltip', 'backgroundColor'], 'rgba(24, 24, 27, 0.94)')"
              @update:model-value="setNested(['tooltip', 'backgroundColor'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">提示框文字颜色 (textStyle.color)</label>
            <ColorPicker
              :model-value="getNested(['tooltip', 'textStyle', 'color'], '#f4f4f5')"
              @update:model-value="setNested(['tooltip', 'textStyle', 'color'], $event)"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">边框颜色 (borderColor)</label>
            <ColorPicker
              :model-value="getNested(['tooltip', 'borderColor'], '#27272a')"
              @update:model-value="setNested(['tooltip', 'borderColor'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">边框宽度 (borderWidth)</label>
            <Input
              type="number"
              min="0"
              :model-value="getNested(['tooltip', 'borderWidth'], 1)"
              @update:model-value="setNested(['tooltip', 'borderWidth'], Number($event))"
            />
          </div>
        </div>

        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-foreground/85">限制在图表区域内 (confine)</span>
          <Switch
            :model-value="Boolean(getNested(['tooltip', 'confine'], false))"
            @update:model-value="setNested(['tooltip', 'confine'], $event)"
          />
        </div>

        <!-- Tooltip Formatter (Template String or JS Callback Function) -->
        <div class="space-y-1.5 pt-1 border-t border-border/60">
          <div class="flex items-center justify-between">
            <label class="text-xs font-medium text-foreground/85">
              内容格式器 (formatter)
            </label>
            <button
              v-if="getNested(['tooltip', 'formatter'], '')"
              type="button"
              class="text-[11px] text-destructive hover:underline"
              @click="setNested(['tooltip', 'formatter'], undefined)"
            >
              清除
            </button>
          </div>
          <MonacoCodeEditor
            :model-value="String(getNested(['tooltip', 'formatter'], ''))"
            language="javascript"
            height="92px"
            title="编辑 tooltip.formatter（支持字符串模板如 {b}: {c} 或回调函数 (params) => ...）"
            @update:model-value="setNested(['tooltip', 'formatter'], $event)"
          />
          <p class="text-[11px] text-muted-foreground leading-snug">
            支持模板 <code class="font-mono">{b}: {c}</code> 或函数 <code class="font-mono">(params) =&gt; `${params.name}: ${params.value}`</code>
          </p>
        </div>
      </div>
      </CollapseTransition>
    </div>

    <!-- ========================================================================= -->
    <!-- 6. GRID COORDINATE SYSTEM (option.grid)                                   -->
    <!-- ========================================================================= -->
    <div data-option-group="grid" class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between bg-muted/25 px-3 py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
        @click="toggleSection('grid')"
      >
        <div class="flex items-center gap-1.5">
          <span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200" :class="openSections.grid ? 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]' : ''"><ChevronRight class="h-3.5 w-3.5" /></span>
          <span class="transition-colors" :class="openSections.grid ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'">直角坐标系网格与边距 (grid)</span>
        </div>
        <Badge variant="secondary">option.grid</Badge>
      </button>

      <CollapseTransition>
      <div v-if="openSections.grid" class="border-t border-border p-3 space-y-2.5 bg-card/50">
        <div class="flex items-center justify-between gap-1.5 flex-wrap">
          <div class="flex items-center gap-1.5 flex-wrap">
            <button
              v-for="idx in gridCount"
              :key="idx"
              type="button"
              class="rounded border px-2 py-0.5 text-xs font-medium transition-colors cursor-pointer"
              :class="
                activeGridIndex === idx - 1
                  ? 'border-primary bg-primary/15 text-primary'
                  : 'border-border bg-background text-muted-foreground hover:text-foreground'
              "
              @click="activeGridIndex = idx - 1"
            >
              网格 #{{ idx }}
            </button>
          </div>
          <div class="flex items-center gap-1">
            <button
              type="button"
              class="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-0.5 text-xs font-medium text-foreground/85 hover:bg-accent cursor-pointer"
              title="新增网格 (grid)"
              @click="addGrid"
            >
              <Plus class="h-3 w-3" />
              <span>新增</span>
            </button>
            <button
              v-if="gridCount > 1"
              type="button"
              class="inline-flex h-6 w-6 items-center justify-center rounded border border-border bg-background text-destructive hover:bg-destructive/10 cursor-pointer"
              title="删除当前网格"
              @click="removeGrid(activeGridIndex)"
            >
              <Trash2 class="h-3 w-3" />
            </button>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">上 (top)</label>
            <ComboInput
              :model-value="getGridNested(['top'], '')"
              :options="POSITION_TOP_OPTIONS"
              value-type="auto"
              placeholder="默认 / 44 / 10% / top"
              @update:model-value="setGridNested(['top'], $event === '' ? undefined : $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">右 (right)</label>
            <ComboInput
              :model-value="getGridNested(['right'], '')"
              :options="POSITION_EDGE_OPTIONS"
              value-type="auto"
              placeholder="默认 / 16 / 10%"
              @update:model-value="setGridNested(['right'], $event === '' ? undefined : $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">下 (bottom)</label>
            <ComboInput
              :model-value="getGridNested(['bottom'], '')"
              :options="POSITION_EDGE_OPTIONS"
              value-type="auto"
              placeholder="默认 / 16 / 10%"
              @update:model-value="setGridNested(['bottom'], $event === '' ? undefined : $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">左 (left)</label>
            <ComboInput
              :model-value="getGridNested(['left'], '')"
              :options="POSITION_LEFT_OPTIONS"
              value-type="auto"
              placeholder="默认 / 16 / 10% / left"
              @update:model-value="setGridNested(['left'], $event === '' ? undefined : $event)"
            />
          </div>
        </div>
        <div class="flex items-center justify-between pt-1">
          <span class="text-xs font-medium text-foreground/85">防标签溢出 (containLabel)</span>
          <Switch
            :model-value="getGridNested(['containLabel'], true)"
            @update:model-value="setGridNested(['containLabel'], $event)"
          />
        </div>
      </div>
      </CollapseTransition>
    </div>

    <!-- ========================================================================= -->
    <!-- 7. X-AXIS CONFIGURATION (option.xAxis)                                    -->
    <!-- ========================================================================= -->
    <OptionSection
      group-key="xAxis"
      title="X 轴详细配置 (xAxis)"
      badge="option.xAxis"
      :open="openSections.xAxis"
      body-class="border-t border-border p-3 bg-card/50"
      @toggle="toggleSection('xAxis')"
    >
      <AxisConfigEditor
        axis-type="xAxis"
        :option="props.option"
        :global-option="props.globalOption"
        :inherit-global="props.inheritGlobal"
        @change="syncAndEmit"
      />
    </OptionSection>

    <!-- ========================================================================= -->
    <!-- 8. Y-AXIS CONFIGURATION (option.yAxis)                                    -->
    <!-- ========================================================================= -->
    <OptionSection
      group-key="yAxis"
      title="Y 轴详细配置 (yAxis)"
      badge="option.yAxis"
      :open="openSections.yAxis"
      body-class="border-t border-border p-3 bg-card/50"
      @toggle="toggleSection('yAxis')"
    >
      <AxisConfigEditor
        axis-type="yAxis"
        :option="props.option"
        :global-option="props.globalOption"
        :inherit-global="props.inheritGlobal"
        @change="syncAndEmit"
      />
    </OptionSection>

    <!-- ========================================================================= -->
    <!-- 8B. VISUAL MAP SECTION (option.visualMap)                                 -->
    <!-- ========================================================================= -->
    <div data-option-group="visualMap" class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between bg-muted/25 px-3 py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
        @click="toggleSection('visualMap')"
      >
        <div class="flex items-center gap-1.5">
          <span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200" :class="openSections.visualMap ? 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]' : ''"><ChevronRight class="h-3.5 w-3.5" /></span>
          <span class="transition-colors" :class="openSections.visualMap ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'">视觉映射组件 (visualMap)</span>
        </div>
        <Badge variant="secondary">option.visualMap</Badge>
      </button>

      <CollapseTransition>
      <div v-if="openSections.visualMap" class="border-t border-border p-3 space-y-2.5 bg-card/50">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-foreground/85">启用视觉映射 (visualMap)</span>
          <Switch
            :model-value="Boolean(props.option.visualMap)"
            @update:model-value="
              if ($event) {
                props.option.visualMap = { show: true, type: 'continuous', min: 0, max: 100, orient: 'vertical', left: 'left', bottom: 'bottom', inRange: { color: ['#1e3a8a', '#22C55E', '#fde047'] } };
              } else {
                delete props.option.visualMap;
              }
              syncAndEmit()
            "
          />
        </div>
        <template v-if="Boolean(props.option.visualMap)">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-foreground/85">显示映射条 (visualMap.show)</span>
            <Switch
              :model-value="getNested(['visualMap', 'show'], true)"
              @update:model-value="setNested(['visualMap', 'show'], $event)"
            />
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">映射类型 (type)</label>
              <Select
                :model-value="getNested(['visualMap', 'type'], 'continuous')"
                :options="[
                  { label: '连续型 (continuous)', value: 'continuous' },
                  { label: '分段型 (piecewise)', value: 'piecewise' }
                ]"
                @update:model-value="setNested(['visualMap', 'type'], $event)"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">布局朝向 (orient)</label>
              <Select
                :model-value="getNested(['visualMap', 'orient'], 'vertical')"
                :options="[
                  { label: '垂直 (vertical)', value: 'vertical' },
                  { label: '水平 (horizontal)', value: 'horizontal' }
                ]"
                @update:model-value="setNested(['visualMap', 'orient'], $event)"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">最小值 (min)</label>
              <Input
                type="number"
                :model-value="getNested(['visualMap', 'min'], 0)"
                @update:model-value="setNested(['visualMap', 'min'], Number($event))"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">最大值 (max)</label>
              <Input
                type="number"
                :model-value="getNested(['visualMap', 'max'], 100)"
                @update:model-value="setNested(['visualMap', 'max'], Number($event))"
              />
            </div>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-foreground/85">显示拖拽手柄 (calculable)</span>
            <Switch
              :model-value="Boolean(getNested(['visualMap', 'calculable'], false))"
              @update:model-value="setNested(['visualMap', 'calculable'], $event)"
            />
          </div>
        </template>
      </div>
      </CollapseTransition>
    </div>

    <!-- ========================================================================= -->
    <!-- 9. TOOLBOX SECTION (option.toolbox)                                       -->
    <!-- ========================================================================= -->
    <OptionSection
      group-key="toolbox"
      title="工具栏 (toolbox)"
      :badge="getNested(['toolbox', 'show'], false) ? '已启用' : undefined"
      badge-variant="default"
      :open="openSections.toolbox"
      @toggle="toggleSection('toolbox')"
    >
      <div class="flex items-center justify-between">
        <label class="text-xs font-medium text-foreground/85">显示工具栏 (show)</label>
        <Switch
          :model-value="Boolean(getNested(['toolbox', 'show'], false))"
          @update:model-value="
            setNested(['toolbox', 'show'], $event);
            if ($event && !getNested(['toolbox', 'feature'], null)) {
              setNested(['toolbox', 'feature'], { saveAsImage: { show: true }, restore: { show: true } });
            }
          "
        />
      </div>

      <template v-if="getNested(['toolbox', 'show'], false)">
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">布局朝向 (orient)</label>
            <Select
              :model-value="String(getNested(['toolbox', 'orient'], 'horizontal'))"
              :options="ORIENT_OPTIONS"
              @update:model-value="setNested(['toolbox', 'orient'], $event)"
            />
          </div>
          <div class="flex items-center justify-between rounded border border-border/70 bg-background/60 px-2.5 py-1.5 self-end">
            <label class="text-xs font-medium text-foreground/85">悬停标题 (showTitle)</label>
            <Switch
              :model-value="getNested(['toolbox', 'showTitle'], true) !== false"
              @update:model-value="setNested(['toolbox', 'showTitle'], $event)"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">图标大小 (itemSize)</label>
            <UnitInput
              :model-value="Number(getNested(['toolbox', 'itemSize'], 15))"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="8"
              @update:model-value="setNested(['toolbox', 'itemSize'], Math.max(8, Number($event) || 15))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">图标间隔 (itemGap)</label>
            <UnitInput
              :model-value="Number(getNested(['toolbox', 'itemGap'], 8))"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              @update:model-value="setNested(['toolbox', 'itemGap'], Math.max(0, Number($event) || 0))"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">左 (left)</label>
            <ComboInput
              :model-value="getNested(['toolbox', 'left'], 'auto')"
              :options="POSITION_LEFT_OPTIONS"
              value-type="auto"
              placeholder="auto / left / 16"
              @update:model-value="setNested(['toolbox', 'left'], $event === '' ? 'auto' : $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">上 (top)</label>
            <ComboInput
              :model-value="getNested(['toolbox', 'top'], 'auto')"
              :options="POSITION_TOP_OPTIONS"
              value-type="auto"
              placeholder="auto / top / 16"
              @update:model-value="setNested(['toolbox', 'top'], $event === '' ? 'auto' : $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">右 (right)</label>
            <ComboInput
              :model-value="getNested(['toolbox', 'right'], 'auto')"
              :options="POSITION_EDGE_OPTIONS"
              value-type="auto"
              placeholder="auto / 16 / 10%"
              @update:model-value="setNested(['toolbox', 'right'], $event === '' ? 'auto' : $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">下 (bottom)</label>
            <ComboInput
              :model-value="getNested(['toolbox', 'bottom'], 'auto')"
              :options="POSITION_EDGE_OPTIONS"
              value-type="auto"
              placeholder="auto / 16 / 10%"
              @update:model-value="setNested(['toolbox', 'bottom'], $event === '' ? 'auto' : $event)"
            />
          </div>
        </div>

        <div class="border-t border-border pt-2.5 space-y-2">
          <div class="text-xs font-semibold text-foreground">内置工具项 (feature)</div>
          <div class="grid grid-cols-2 gap-2">
            <div class="flex items-center justify-between rounded border border-border/60 px-2.5 py-1.5">
              <label class="text-xs font-medium text-foreground/85">保存图片</label>
              <Switch
                :model-value="Boolean(getNested(['toolbox', 'feature', 'saveAsImage', 'show'], true))"
                @update:model-value="setNested(['toolbox', 'feature', 'saveAsImage', 'show'], $event)"
              />
            </div>
            <div class="flex items-center justify-between rounded border border-border/60 px-2.5 py-1.5">
              <label class="text-xs font-medium text-foreground/85">配置还原</label>
              <Switch
                :model-value="Boolean(getNested(['toolbox', 'feature', 'restore', 'show'], true))"
                @update:model-value="setNested(['toolbox', 'feature', 'restore', 'show'], $event)"
              />
            </div>
            <div class="flex items-center justify-between rounded border border-border/60 px-2.5 py-1.5">
              <label class="text-xs font-medium text-foreground/85">数据视图</label>
              <Switch
                :model-value="Boolean(getNested(['toolbox', 'feature', 'dataView', 'show'], false))"
                @update:model-value="setNested(['toolbox', 'feature', 'dataView', 'show'], $event)"
              />
            </div>
            <div class="flex items-center justify-between rounded border border-border/60 px-2.5 py-1.5">
              <label class="text-xs font-medium text-foreground/85">框选缩放</label>
              <Switch
                :model-value="Boolean(getNested(['toolbox', 'feature', 'dataZoom', 'show'], false))"
                @update:model-value="setNested(['toolbox', 'feature', 'dataZoom', 'show'], $event)"
              />
            </div>
            <div class="flex items-center justify-between rounded border border-border/60 px-2.5 py-1.5 col-span-2">
              <label class="text-xs font-medium text-foreground/85">动态类型切换 (折线/柱状)</label>
              <Switch
                :model-value="Boolean(getNested(['toolbox', 'feature', 'magicType', 'show'], false))"
                @update:model-value="
                  setNested(
                    ['toolbox', 'feature', 'magicType'],
                    $event ? { show: true, type: ['line', 'bar'] } : { show: false }
                  )
                "
              />
            </div>
          </div>

          <div
            v-if="getNested(['toolbox', 'feature', 'saveAsImage', 'show'], true)"
            class="grid grid-cols-2 gap-2.5 pt-1"
          >
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">导出图片格式</label>
              <Select
                :model-value="String(getNested(['toolbox', 'feature', 'saveAsImage', 'type'], 'png'))"
                :options="TOOLBOX_IMAGE_TYPE_OPTIONS"
                @update:model-value="setNested(['toolbox', 'feature', 'saveAsImage', 'type'], $event)"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">导出分辨率倍率</label>
              <Input
                type="number"
                min="1"
                max="5"
                step="0.5"
                :model-value="Number(getNested(['toolbox', 'feature', 'saveAsImage', 'pixelRatio'], 1))"
                @update:model-value="setNested(['toolbox', 'feature', 'saveAsImage', 'pixelRatio'], Math.max(1, Number($event) || 1))"
              />
            </div>
          </div>

          <div
            v-if="getNested(['toolbox', 'feature', 'dataView', 'show'], false)"
            class="flex items-center justify-between rounded border border-border/60 px-2.5 py-1.5"
          >
            <label class="text-xs font-medium text-foreground/85">数据视图只读 (dataView.readOnly)</label>
            <Switch
              :model-value="Boolean(getNested(['toolbox', 'feature', 'dataView', 'readOnly'], false))"
              @update:model-value="setNested(['toolbox', 'feature', 'dataView', 'readOnly'], $event)"
            />
          </div>
        </div>
      </template>
    </OptionSection>

    <!-- ========================================================================= -->
    <!-- 9B. DATA ZOOM (区域缩放)                                                   -->
    <!-- ========================================================================= -->
    <OptionSection
      v-if="props.mode === 'instance'"
      group-key="dataZoom"
      title="区域缩放 (dataZoom)"
      :badge="hasDataZoom ? '已启用' : undefined"
      badge-variant="default"
      :open="openSections.dataZoom"
      @toggle="toggleSection('dataZoom')"
    >
      <div class="flex items-center justify-between">
        <label class="text-xs font-medium text-foreground/85">内置滚轮/拖拽缩放 (inside)</label>
        <Switch :model-value="hasInsideDataZoom" @update:model-value="toggleDataZoom('inside', $event)" />
      </div>
      <div class="flex items-center justify-between">
        <label class="text-xs font-medium text-foreground/85">滑块缩放条 (slider)</label>
        <Switch :model-value="hasSliderDataZoom" @update:model-value="toggleDataZoom('slider', $event)" />
      </div>

      <template v-if="hasDataZoom">
        <div class="grid grid-cols-2 gap-2.5 border-t border-border pt-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">布局朝向 (orient)</label>
            <Select
              :model-value="String(props.option.dataZoom?.[0]?.orient || 'horizontal')"
              :options="ORIENT_OPTIONS"
              @update:model-value="updateAllDataZoomField('orient', $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">过滤模式 (filterMode)</label>
            <Select
              :model-value="String(props.option.dataZoom?.[0]?.filterMode || 'filter')"
              :options="DATAZOOM_FILTER_MODE_OPTIONS"
              @update:model-value="updateAllDataZoomField('filterMode', $event)"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">起始百分比 (start %)</label>
            <Input
              type="number"
              min="0"
              max="100"
              :model-value="props.option.dataZoom?.[0]?.start ?? 0"
              @update:model-value="updateDataZoomRange('start', Number($event))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">结束百分比 (end %)</label>
            <Input
              type="number"
              min="0"
              max="100"
              :model-value="props.option.dataZoom?.[0]?.end ?? 100"
              @update:model-value="updateDataZoomRange('end', Number($event))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">最小窗口 (minSpan %)</label>
            <Input
              type="number"
              min="0"
              max="100"
              :model-value="props.option.dataZoom?.[0]?.minSpan ?? ''"
              placeholder="不限"
              @update:model-value="updateDataZoomRange('minSpan', $event === '' ? undefined : Number($event))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">最大窗口 (maxSpan %)</label>
            <Input
              type="number"
              min="0"
              max="100"
              :model-value="props.option.dataZoom?.[0]?.maxSpan ?? ''"
              placeholder="不限"
              @update:model-value="updateDataZoomRange('maxSpan', $event === '' ? undefined : Number($event))"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div class="flex items-center justify-between rounded border border-border/70 bg-background/60 px-2.5 py-1.5">
            <label class="text-xs font-medium text-foreground/85">锁定选区 (zoomLock)</label>
            <Switch
              :model-value="Boolean(props.option.dataZoom?.[0]?.zoomLock)"
              @update:model-value="updateAllDataZoomField('zoomLock', $event)"
            />
          </div>
          <div class="flex items-center justify-between rounded border border-border/70 bg-background/60 px-2.5 py-1.5">
            <label class="text-xs font-medium text-foreground/85">实时刷新 (realtime)</label>
            <Switch
              :model-value="props.option.dataZoom?.[0]?.realtime !== false"
              @update:model-value="updateAllDataZoomField('realtime', $event)"
            />
          </div>
        </div>

        <!-- 内置缩放 (inside) 专属参数 -->
        <div v-if="hasInsideDataZoom" class="border-t border-border pt-2.5 space-y-2">
          <div class="text-xs font-semibold text-foreground">内置缩放交互 (inside)</div>
          <div class="grid grid-cols-2 gap-2.5">
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">滚轮缩放触发</label>
              <Select
                :model-value="String(getTypedDataZoom('inside')?.zoomOnMouseWheel ?? true)"
                :options="DATAZOOM_TRIGGER_OPTIONS"
                @update:model-value="updateTypedDataZoomField('inside', 'zoomOnMouseWheel', parseDataZoomTrigger(String($event)))"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">鼠标平移触发</label>
              <Select
                :model-value="String(getTypedDataZoom('inside')?.moveOnMouseMove ?? true)"
                :options="DATAZOOM_TRIGGER_OPTIONS"
                @update:model-value="updateTypedDataZoomField('inside', 'moveOnMouseMove', parseDataZoomTrigger(String($event)))"
              />
            </div>
          </div>
        </div>

        <!-- 滑块缩放条 (slider) 专属参数 -->
        <div v-if="hasSliderDataZoom" class="border-t border-border pt-2.5 space-y-2">
          <div class="text-xs font-semibold text-foreground">滑块样式与位置 (slider)</div>
          <div class="grid grid-cols-2 gap-2.5">
            <div class="flex items-center justify-between rounded border border-border/70 bg-background/60 px-2.5 py-1.5">
              <label class="text-xs font-medium text-foreground/85">数据阴影</label>
              <Switch
                :model-value="getTypedDataZoom('slider')?.showDataShadow !== false"
                @update:model-value="updateTypedDataZoomField('slider', 'showDataShadow', $event)"
              />
            </div>
            <div class="flex items-center justify-between rounded border border-border/70 bg-background/60 px-2.5 py-1.5">
              <label class="text-xs font-medium text-foreground/85">详情文字</label>
              <Switch
                :model-value="getTypedDataZoom('slider')?.showDetail !== false"
                @update:model-value="updateTypedDataZoomField('slider', 'showDetail', $event)"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">滑块高度</label>
              <UnitInput
                :model-value="Number(getTypedDataZoom('slider')?.height ?? 24)"
                unit="px"
                :unit-options="PX_ONLY_UNIT_OPTIONS"
                :min="12"
                @update:model-value="updateTypedDataZoomField('slider', 'height', Math.max(12, Number($event) || 24))"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">距底位置 (bottom)</label>
              <Input
                :model-value="String(getTypedDataZoom('slider')?.bottom ?? '8')"
                placeholder="如 8 或 2%"
                @update:model-value="updateTypedDataZoomField('slider', 'bottom', String($event) || undefined)"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">选中填充色</label>
              <ColorPicker
                :model-value="String(getTypedDataZoom('slider')?.fillerColor || 'rgba(167,183,204,0.4)')"
                @update:model-value="updateTypedDataZoomField('slider', 'fillerColor', $event)"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">边框颜色</label>
              <ColorPicker
                :model-value="String(getTypedDataZoom('slider')?.borderColor || '#ddd')"
                @update:model-value="updateTypedDataZoomField('slider', 'borderColor', $event)"
              />
            </div>
          </div>
        </div>
      </template>
    </OptionSection>

    <!-- ========================================================================= -->
    <!-- 9C. RADAR COORDINATE SYSTEM (雷达图坐标系)                                -->
    <!-- ========================================================================= -->
    <div data-option-group="radar" v-if="props.mode === 'instance' && hasRadarCoord" class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between bg-muted/25 px-3 py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
        @click="toggleSection('radar')"
      >
        <div class="flex items-center gap-1.5">
          <span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200" :class="openSections.radar ? 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]' : ''"><ChevronRight class="h-3.5 w-3.5" /></span>
          <span class="transition-colors" :class="openSections.radar ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'">雷达坐标系 (radar)</span>
        </div>
      </button>
      <CollapseTransition>
      <div v-if="openSections.radar" class="border-t border-border p-3 space-y-2.5 bg-muted/10">
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">雷达形状 (shape)</label>
            <Select
              :model-value="getNested(['radar', 'shape'], 'polygon')"
              :options="[
                { label: '多边形 (polygon)', value: 'polygon' },
                { label: '圆形 (circle)', value: 'circle' }
              ]"
              @update:model-value="setNested(['radar', 'shape'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">分割段数 (splitNumber)</label>
            <Input
              type="number"
              min="1"
              :model-value="getNested(['radar', 'splitNumber'], 5)"
              @update:model-value="setNested(['radar', 'splitNumber'], Math.max(1, Number($event) || 5))"
            />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">半径 (radar.radius)</label>
            <Input
              :model-value="String(getNested(['radar', 'radius'], '65%'))"
              @update:model-value="setNested(['radar', 'radius'], String($event))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">指示器文字色</label>
            <ColorPicker
              :model-value="getNested(['radar', 'axisName', 'color'], '#a1a1aa')"
              @update:model-value="setNested(['radar', 'axisName', 'color'], $event)"
            />
          </div>
        </div>
      </div>
      </CollapseTransition>
    </div>

    <!-- ========================================================================= -->
    <!-- 9D. 3D GRID / GLOBE VIEW CONTROL (3D 坐标系与视角控制)                     -->
    <!-- ========================================================================= -->
    <div data-option-group="coord3D" v-if="props.mode === 'instance' && has3DCoord" class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between bg-muted/25 px-3 py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
        @click="toggleSection('coord3D')"
      >
        <div class="flex items-center gap-1.5">
          <span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200" :class="openSections.coord3D ? 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]' : ''"><ChevronRight class="h-3.5 w-3.5" /></span>
          <span class="transition-colors" :class="openSections.coord3D ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'">3D 坐标系与视角 ({{ props.option.globe ? 'globe' : 'grid3D' }})</span>
        </div>
      </button>
      <CollapseTransition>
      <div v-if="openSections.coord3D" class="border-t border-border p-3 space-y-2.5 bg-muted/10">
        <template v-if="props.option.grid3D">
          <div class="grid grid-cols-3 gap-2">
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">宽度 (boxWidth)</label>
              <Input
                type="number"
                min="20"
                :model-value="getNested(['grid3D', 'boxWidth'], 100)"
                @update:model-value="setNested(['grid3D', 'boxWidth'], Math.max(20, Number($event) || 100))"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">深度 (boxDepth)</label>
              <Input
                type="number"
                min="20"
                :model-value="getNested(['grid3D', 'boxDepth'], 80)"
                @update:model-value="setNested(['grid3D', 'boxDepth'], Math.max(20, Number($event) || 80))"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">高度 (boxHeight)</label>
              <Input
                type="number"
                min="20"
                :model-value="getNested(['grid3D', 'boxHeight'], 80)"
                @update:model-value="setNested(['grid3D', 'boxHeight'], Math.max(20, Number($event) || 80))"
              />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2.5 items-center">
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">视角距离 (distance)</label>
              <Input
                type="number"
                min="40"
                :model-value="getNested(['grid3D', 'viewControl', 'distance'], 200)"
                @update:model-value="setNested(['grid3D', 'viewControl', 'distance'], Math.max(40, Number($event) || 200))"
              />
            </div>
            <div class="flex items-center justify-between pt-4">
              <span class="text-xs font-medium text-foreground/85">自动旋转</span>
              <Switch
                :model-value="Boolean(getNested(['grid3D', 'viewControl', 'autoRotate'], false))"
                @update:model-value="setNested(['grid3D', 'viewControl', 'autoRotate'], $event)"
              />
            </div>
          </div>
        </template>
        <template v-else-if="props.option.globe">
          <div class="grid grid-cols-2 gap-2.5 items-center">
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">球体半径 (globeRadius)</label>
              <Input
                type="number"
                min="20"
                :model-value="getNested(['globe', 'globeRadius'], 80)"
                @update:model-value="setNested(['globe', 'globeRadius'], Math.max(20, Number($event) || 80))"
              />
            </div>
            <div class="flex items-center justify-between pt-4">
              <span class="text-xs font-medium text-foreground/85">自动旋转</span>
              <Switch
                :model-value="Boolean(getNested(['globe', 'viewControl', 'autoRotate'], true))"
                @update:model-value="setNested(['globe', 'viewControl', 'autoRotate'], $event)"
              />
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2.5">
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">旋转速度 (autoRotateSpeed)</label>
              <Input
                type="number"
                min="1"
                :model-value="getNested(['globe', 'viewControl', 'autoRotateSpeed'], 10)"
                @update:model-value="setNested(['globe', 'viewControl', 'autoRotateSpeed'], Math.max(1, Number($event) || 10))"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs font-medium text-foreground/85">视角距离 (distance)</label>
              <Input
                type="number"
                min="50"
                :model-value="getNested(['globe', 'viewControl', 'distance'], 150)"
                @update:model-value="setNested(['globe', 'viewControl', 'distance'], Math.max(50, Number($event) || 150))"
              />
            </div>
          </div>
        </template>
      </div>
      </CollapseTransition>
    </div>

    <!-- ========================================================================= -->
    <!-- 9E. CALENDAR COORDINATE SYSTEM (日历坐标系)                               -->
    <!-- ========================================================================= -->
    <div data-option-group="calendar" v-if="props.mode === 'instance' && hasCalendarCoord" class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between bg-muted/25 px-3 py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
        @click="toggleSection('calendar')"
      >
        <div class="flex items-center gap-1.5">
          <span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200" :class="openSections.calendar ? 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]' : ''"><ChevronRight class="h-3.5 w-3.5" /></span>
          <span class="transition-colors" :class="openSections.calendar ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'">日历坐标系 (calendar)</span>
        </div>
      </button>
      <CollapseTransition>
      <div v-if="openSections.calendar" class="border-t border-border p-3 space-y-2.5 bg-muted/10">
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">排布方向 (orient)</label>
            <Select
              :model-value="getNested(['calendar', 'orient'], 'horizontal')"
              :options="[
                { label: '水平 (horizontal)', value: 'horizontal' },
                { label: '垂直 (vertical)', value: 'vertical' }
              ]"
              @update:model-value="setNested(['calendar', 'orient'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">日期范围 (range)</label>
            <Input
              :model-value="String(getNested(['calendar', 'range'], '2025'))"
              placeholder="如 2025 或 2025-03"
              @update:model-value="setNested(['calendar', 'range'], String($event))"
            />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2.5 items-center">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">单元格尺寸 (cellSize)</label>
            <Input
              :model-value="Array.isArray(getNested(['calendar', 'cellSize'], undefined)) ? getNested(['calendar', 'cellSize'], ['auto', 14]).join(',') : String(getNested(['calendar', 'cellSize'], 20))"
              placeholder="auto,14 或 20"
              @update:model-value="updateCalendarCellSize($event)"
            />
          </div>
          <div class="flex items-center justify-between pt-4">
            <span class="text-xs font-medium text-foreground/85">显示年份 (yearLabel)</span>
            <Switch
              :model-value="Boolean(getNested(['calendar', 'yearLabel', 'show'], true))"
              @update:model-value="setNested(['calendar', 'yearLabel', 'show'], $event)"
            />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">星期文字色 (dayLabel)</label>
            <ColorPicker
              :model-value="getNested(['calendar', 'dayLabel', 'color'], '#a1a1aa')"
              @update:model-value="setNested(['calendar', 'dayLabel', 'color'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">月份文字色 (monthLabel)</label>
            <ColorPicker
              :model-value="getNested(['calendar', 'monthLabel', 'color'], '#a1a1aa')"
              @update:model-value="setNested(['calendar', 'monthLabel', 'color'], $event)"
            />
          </div>
        </div>
      </div>
      </CollapseTransition>
    </div>

    <!-- ========================================================================= -->
    <!-- 9F. SINGLE AXIS COORDINATE SYSTEM (单轴坐标系)                            -->
    <!-- ========================================================================= -->
    <OptionSection
      v-if="props.mode === 'instance' && hasSingleAxisCoord"
      group-key="singleAxis"
      title="单轴坐标系 (singleAxis)"
      :open="openSections.singleAxis"
      body-class="border-t border-border p-3 space-y-2.5 bg-muted/10"
      @toggle="toggleSection('singleAxis')"
    >
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-xs font-medium text-foreground/85">轴类型 (type)</label>
          <Select
            :model-value="getNested(['singleAxis', 'type'], 'time')"
            :options="[
              { label: '时间轴 (time)', value: 'time' },
              { label: '数值轴 (value)', value: 'value' },
              { label: '类目轴 (category)', value: 'category' }
            ]"
            @update:model-value="setNested(['singleAxis', 'type'], $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs font-medium text-foreground/85">朝向 (orient)</label>
          <Select
            :model-value="getNested(['singleAxis', 'orient'], 'horizontal')"
            :options="ORIENT_OPTIONS"
            @update:model-value="setNested(['singleAxis', 'orient'], $event)"
          />
        </div>
      </div>
      <div class="space-y-1">
        <label class="text-xs font-medium text-foreground/85">刻度文字色 (axisLabel.color)</label>
        <ColorPicker
          :model-value="getNested(['singleAxis', 'axisLabel', 'color'], '#a1a1aa')"
          @update:model-value="setNested(['singleAxis', 'axisLabel', 'color'], $event)"
        />
      </div>
    </OptionSection>

    <!-- ========================================================================= -->
    <!-- 9G. PARALLEL COORDINATE SYSTEM (平行坐标系)                               -->
    <!-- ========================================================================= -->
    <div data-option-group="parallel" v-if="props.mode === 'instance' && hasParallelCoord" class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between bg-muted/25 px-3 py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
        @click="toggleSection('parallel')"
      >
        <div class="flex items-center gap-1.5">
          <span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200" :class="openSections.parallel ? 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]' : ''"><ChevronRight class="h-3.5 w-3.5" /></span>
          <span class="transition-colors" :class="openSections.parallel ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'">平行坐标系 (parallel)</span>
        </div>
      </button>
      <CollapseTransition>
      <div v-if="openSections.parallel" class="border-t border-border p-3 space-y-2.5 bg-muted/10">
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">轴排布方向 (layout)</label>
            <Select
              :model-value="getNested(['parallel', 'layout'], 'horizontal')"
              :options="ORIENT_OPTIONS"
              @update:model-value="setNested(['parallel', 'layout'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">轴扩展交互 (axisExpandable)</label>
            <div class="pt-1">
              <Switch
                :model-value="Boolean(getNested(['parallel', 'axisExpandable'], false))"
                @update:model-value="setNested(['parallel', 'axisExpandable'], $event)"
              />
            </div>
          </div>
        </div>
        <div class="space-y-1">
          <label class="text-xs font-medium text-foreground/85">默认轴标签色 (parallelAxisDefault)</label>
          <ColorPicker
            :model-value="getNested(['parallel', 'parallelAxisDefault', 'axisLabel', 'color'], '#a1a1aa')"
            @update:model-value="setNested(['parallel', 'parallelAxisDefault', 'axisLabel', 'color'], $event)"
          />
        </div>
      </div>
      </CollapseTransition>
    </div>

    <!-- ========================================================================= -->
    <!-- 9H. POLAR COORDINATE SYSTEM (极坐标系)                                    -->
    <!-- ========================================================================= -->
    <div data-option-group="polar" v-if="props.mode === 'instance' && hasPolarCoord" class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between bg-muted/25 px-3 py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
        @click="toggleSection('polar')"
      >
        <div class="flex items-center gap-1.5">
          <span class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200" :class="openSections.polar ? 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]' : ''"><ChevronRight class="h-3.5 w-3.5" /></span>
          <span class="transition-colors" :class="openSections.polar ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'">极坐标系 (polar / angleAxis)</span>
        </div>
      </button>
      <CollapseTransition>
      <div v-if="openSections.polar" class="border-t border-border p-3 space-y-2.5 bg-muted/10">
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">极坐标半径 (polar.radius)</label>
            <Input
              :model-value="String(getNested(['polar', 'radius'], '75%'))"
              @update:model-value="setNested(['polar', 'radius'], String($event))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-foreground/85">起始角度 (angleAxis.startAngle)</label>
            <Input
              type="number"
              :model-value="getNested(['angleAxis', 'startAngle'], 90)"
              @update:model-value="setNested(['angleAxis', 'startAngle'], Number($event))"
            />
          </div>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-foreground/85">顺时针刻度 (angleAxis.clockwise)</span>
          <Switch
            :model-value="getNested(['angleAxis', 'clockwise'], true) !== false"
            @update:model-value="setNested(['angleAxis', 'clockwise'], $event)"
          />
        </div>
      </div>
      </CollapseTransition>
    </div>

    <div
      data-option-group="code"
      class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden"
    >
      <div class="flex items-center justify-between border-b border-border px-3 py-2 bg-muted/30">
        <div class="flex items-center gap-1.5 font-medium">
          <Code2 class="h-4 w-4 text-primary" />
          <span>{{ props.mode === 'global' ? '全局 Option 结构' : '当前图表 Option 结构' }}</span>
        </div>
        <button
          v-if="props.mode === 'instance'"
          type="button"
          class="inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs text-primary hover:underline"
          @click="showMergedPreview = !showMergedPreview"
        >
          <Eye class="h-3.5 w-3.5" />
          <span>{{ showMergedPreview ? '切换局部 Option' : '查看合并后 Option' }}</span>
        </button>
      </div>

      <div class="p-2.5 space-y-1.5">
        <MonacoCodeEditor
          v-if="!showMergedPreview"
          :model-value="jsonText"
          language="json"
          height="150px"
          :title="props.mode === 'global' ? '编辑图纸全局 ECharts Option (JSON)' : '编辑当前图表 ECharts Option (JSON)'"
          @update:model-value="handleCodeChange"
        />
        <MonacoCodeEditor
          v-else
          :model-value="mergedPreviewString"
          language="json"
          height="150px"
          :read-only="true"
          title="合并全局配置后的完整 ECharts Option (只读预览)"
        />
        <p v-if="jsonError" class="text-xs text-destructive font-mono">
          {{ jsonError }}
        </p>
      </div>
    </div>
    </div>

    <!-- Floating Vertical Option Group Filter Rail (Top-Right, 50px wide, max-h 640px) -->
    <div
      class="floating-filter-rail sticky top-2 z-10 flex w-[50px] max-h-[640px] shrink-0 flex-col gap-1 overflow-y-auto rounded-lg border border-border/80 bg-card/90 p-1 shadow-md backdrop-blur-md"
    >
      <button
        v-for="nav in optionGroupNavItems"
        :key="nav.key"
        type="button"
        class="w-full shrink-0 rounded px-1 py-1 text-center text-[11px] font-medium leading-tight transition-all active:scale-95 cursor-pointer"
        :class="
          activeQuickGroup === nav.key
            ? 'bg-[#22C55E] text-white font-semibold shadow-sm'
            : 'text-muted-foreground hover:bg-accent hover:text-foreground'
        "
        :title="nav.title"
        @click="scrollToOptionGroup(nav.key)"
      >
        {{ nav.label }}
      </button>
    </div>
  </div>
</template>
