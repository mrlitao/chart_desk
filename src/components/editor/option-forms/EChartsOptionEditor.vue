<script setup lang="ts">
import { ref, computed, watch } from 'vue'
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
import type { EChartsOptionRecord } from '@/core/types/schema'
import { OptionMerger } from '@/core/option/OptionMerger'
import { ECHARTS_THEME_PRESETS, type EChartsThemeStylePreset } from '@/core/option/echartsThemes'
import { FONT_FAMILY_PRESETS } from '@/core/presets/fontPresets'
import Input from '@/components/ui/Input.vue'
import Select from '@/components/ui/Select.vue'
import Switch from '@/components/ui/Switch.vue'
import Button from '@/components/ui/Button.vue'
import Badge from '@/components/ui/Badge.vue'
import Tooltip from '@/components/ui/Tooltip.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'
import SeriesItemEditor from './SeriesItemEditor.vue'

interface Props {
  option: EChartsOptionRecord
  globalOption?: EChartsOptionRecord
  mode: 'global' | 'instance'
  inheritGlobal?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  inheritGlobal: true
})

const emit = defineEmits<{
  (e: 'update:option', value: EChartsOptionRecord): void
  (e: 'update:inheritGlobal', value: boolean): void
  (e: 'change'): void
}>()

const merger = new OptionMerger()
const openSections = ref<Record<string, boolean>>({
  palette: props.mode === 'global',
  series: props.mode === 'instance',
  title: true,
  legend: false,
  tooltip: false,
  grid: false,
  xAxis: false,
  yAxis: false,
  toolbox: false,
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
  let cur: any = props.option
  for (const key of path) {
    if (cur == null || typeof cur !== 'object') return fallback
    cur = cur[key]
  }
  return cur !== undefined ? cur : fallback
}

function setNested(path: string[], value: any) {
  let cur: any = props.option
  for (let i = 0; i < path.length - 1; i++) {
    const k = path[i]
    if (cur[k] == null || typeof cur[k] !== 'object') {
      cur[k] = {}
    }
    cur = cur[k]
  }
  cur[path[path.length - 1]] = value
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
  setNested(['title', 'textStyle', 'color'], theme.textColor)
  setNested(['title', 'subtextStyle', 'color'], theme.subtextColor)
  setNested(['legend', 'textStyle', 'color'], theme.subtextColor)
  if (props.option.xAxis && !Array.isArray(props.option.xAxis)) {
    setNested(['xAxis', 'axisLine', 'lineStyle', 'color'], theme.axisLineColor)
    setNested(['xAxis', 'axisLabel', 'color'], theme.subtextColor)
  }
  if (props.option.yAxis && !Array.isArray(props.option.yAxis)) {
    setNested(['yAxis', 'splitLine', 'lineStyle', 'color'], theme.splitLineColor)
    setNested(['yAxis', 'axisLabel', 'color'], theme.subtextColor)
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

// XAxis Category Data Comma String Helper
const xAxisCategoryText = computed({
  get() {
    const data = getNested(['xAxis', 'data'], null)
    return Array.isArray(data) ? data.join(', ') : ''
  },
  set(val: string) {
    const arr = val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    setNested(['xAxis', 'data'], arr)
  }
})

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
</script>

<template>
  <div class="space-y-3 text-sm">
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

    <!-- ========================================================================= -->
    <!-- 1. SERIES ARRAY CONFIGURATION (option.series) — Core for Single Charts    -->
    <!-- ========================================================================= -->
    <div
      v-if="props.mode === 'instance'"
      class="rounded-md border border-border bg-background overflow-hidden"
    >
      <button
        type="button"
        class="flex w-full items-center justify-between px-3 py-2.5 text-left font-medium hover:bg-muted/50"
        @click="toggleSection('series')"
      >
        <div class="flex items-center gap-1.5">
          <component :is="openSections.series ? ChevronDown : ChevronRight" class="h-4 w-4" />
          <Layers class="h-4 w-4 text-primary" />
          <span>数据系列配置 (series 数组)</span>
        </div>
        <Badge variant="default">{{ seriesList.length }} 个系列</Badge>
      </button>

      <div v-if="openSections.series" class="border-t border-border p-3 space-y-3 bg-card/50">
        <div class="flex items-center justify-between">
          <span class="text-xs text-muted-foreground">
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
            class="rounded-md border border-border bg-background overflow-hidden"
          >
            <!-- Series Item Accordion Header -->
            <div
              class="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-muted/40"
              @click="expandedSeriesIndex = expandedSeriesIndex === sIdx ? -1 : sIdx"
            >
              <div class="flex items-center gap-2 truncate">
                <Badge variant="secondary" class="uppercase font-mono">
                  {{ sItem.type || 'bar' }}
                </Badge>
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
          </div>
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- 2. THEME STYLES, COLOR PALETTE & ANIMATION (ECharts Style Handbook)       -->
    <!-- ========================================================================= -->
    <div class="rounded-md border border-border bg-background overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between px-3 py-2.5 text-left font-medium hover:bg-muted/50"
        @click="toggleSection('palette')"
      >
        <div class="flex items-center gap-1.5">
          <component :is="openSections.palette ? ChevronDown : ChevronRight" class="h-4 w-4" />
          <Palette class="h-4 w-4 text-primary" />
          <span>调色板、主题风格与动画 (Style & Theme)</span>
        </div>
        <Badge variant="secondary">8 套主题</Badge>
      </button>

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
            <label class="text-xs text-muted-foreground">当前序列调色盘 (option.color)</label>
            <Button variant="outline" size="xs" @click="addPaletteColor">
              <Plus class="h-3 w-3" />
              <span>增加色值</span>
            </Button>
          </div>
          <div class="space-y-1.5">
            <div
              v-for="(c, idx) in paletteColors"
              :key="idx"
              class="flex items-center gap-1.5"
            >
              <span class="w-6 text-xs font-mono text-muted-foreground">#{{ idx + 1 }}</span>
              <ColorPicker
                :model-value="c"
                @update:model-value="updatePaletteColor(idx, $event)"
              />
              <Button
                v-if="paletteColors.length > 2"
                variant="ghost"
                size="icon"
                title="移除该色值"
                @click="removePaletteColor(idx)"
              >
                <Trash2 class="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
              </Button>
            </div>
          </div>
        </div>

        <!-- Global Font Family & Base Text Style -->
        <div class="space-y-1.5 pt-1 border-t border-border">
          <label class="text-xs text-muted-foreground">图表全局字体 (textStyle.fontFamily)</label>
          <Select
            :model-value="getNested(['textStyle', 'fontFamily'], FONT_FAMILY_PRESETS[0].value)"
            :options="FONT_FAMILY_PRESETS.map((f) => ({ label: f.label, value: f.value }))"
            @update:model-value="setNested(['textStyle', 'fontFamily'], $event)"
          />
        </div>

        <div class="space-y-1.5">
          <label class="text-xs text-muted-foreground">图表背景色 (option.backgroundColor)</label>
          <ColorPicker
            :model-value="getNested(['backgroundColor'], 'transparent')"
            @update:model-value="setNested(['backgroundColor'], $event)"
          />
        </div>

        <!-- Animation Settings -->
        <div class="space-y-2 pt-1 border-t border-border">
          <div class="flex items-center justify-between">
            <span class="text-xs text-muted-foreground">启用渲染动画 (animation)</span>
            <Switch
              :model-value="getNested(['animation'], true)"
              @update:model-value="setNested(['animation'], $event)"
            />
          </div>
          <div v-if="getNested(['animation'], true)" class="grid grid-cols-2 gap-2">
            <div class="space-y-1">
              <label class="text-xs text-muted-foreground">动画时长 (ms)</label>
              <Input
                type="number"
                :model-value="getNested(['animationDuration'], 600)"
                @update:model-value="setNested(['animationDuration'], Number($event))"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs text-muted-foreground">缓动效果 (easing)</label>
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
    </div>

    <!-- ========================================================================= -->
    <!-- 3. TITLE SECTION (option.title)                                           -->
    <!-- ========================================================================= -->
    <div class="rounded-md border border-border bg-background overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between px-3 py-2.5 text-left font-medium hover:bg-muted/50"
        @click="toggleSection('title')"
      >
        <div class="flex items-center gap-1.5">
          <component :is="openSections.title ? ChevronDown : ChevronRight" class="h-4 w-4" />
          <span>标题组件配置 (title)</span>
        </div>
        <Badge variant="secondary">option.title</Badge>
      </button>

      <div v-if="openSections.title" class="border-t border-border p-3 space-y-2.5 bg-card/50">
        <div class="flex items-center justify-between">
          <span class="text-muted-foreground">显示标题 (title.show)</span>
          <Switch
            :model-value="getNested(['title', 'show'], true)"
            @update:model-value="setNested(['title', 'show'], $event)"
          />
        </div>
        <div class="space-y-1.5">
          <label class="text-xs text-muted-foreground">主标题文本 (title.text)</label>
          <Input
            :model-value="getNested(['title', 'text'], '')"
            placeholder="输入图表主标题..."
            @update:model-value="setNested(['title', 'text'], String($event))"
          />
        </div>
        <div class="space-y-1.5">
          <label class="text-xs text-muted-foreground">副标题文本 (title.subtext)</label>
          <Input
            :model-value="getNested(['title', 'subtext'], '')"
            placeholder="输入副标题..."
            @update:model-value="setNested(['title', 'subtext'], String($event))"
          />
        </div>
        <div class="grid grid-cols-3 gap-2">
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">水平位置 (left)</label>
            <Select
              :model-value="getNested(['title', 'left'], 'left')"
              :options="[
                { label: '居左 (left)', value: 'left' },
                { label: '居中 (center)', value: 'center' },
                { label: '居右 (right)', value: 'right' }
              ]"
              @update:model-value="setNested(['title', 'left'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">顶部距离 (top)</label>
            <Input
              type="number"
              :model-value="getNested(['title', 'top'], 6)"
              @update:model-value="setNested(['title', 'top'], Number($event))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">主副间距 (gap)</label>
            <Input
              type="number"
              :model-value="getNested(['title', 'itemGap'], 6)"
              @update:model-value="setNested(['title', 'itemGap'], Number($event))"
            />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">主标题字号 (px)</label>
            <Input
              type="number"
              :model-value="getNested(['title', 'textStyle', 'fontSize'], 14)"
              @update:model-value="setNested(['title', 'textStyle', 'fontSize'], Number($event))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">主标题字重</label>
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
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">主标题文字颜色 (title.textStyle.color)</label>
          <ColorPicker
            :model-value="getNested(['title', 'textStyle', 'color'], '#f4f4f5')"
            @update:model-value="setNested(['title', 'textStyle', 'color'], $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">副标题文字颜色 (title.subtextStyle.color)</label>
          <ColorPicker
            :model-value="getNested(['title', 'subtextStyle', 'color'], '#a1a1aa')"
            @update:model-value="setNested(['title', 'subtextStyle', 'color'], $event)"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- 4. LEGEND SECTION (option.legend)                                         -->
    <!-- ========================================================================= -->
    <div class="rounded-md border border-border bg-background overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between px-3 py-2.5 text-left font-medium hover:bg-muted/50"
        @click="toggleSection('legend')"
      >
        <div class="flex items-center gap-1.5">
          <component :is="openSections.legend ? ChevronDown : ChevronRight" class="h-4 w-4" />
          <span>图例组件配置 (legend)</span>
        </div>
        <Badge variant="secondary">option.legend</Badge>
      </button>

      <div v-if="openSections.legend" class="border-t border-border p-3 space-y-2.5 bg-card/50">
        <div class="flex items-center justify-between">
          <span class="text-muted-foreground">显示图例 (legend.show)</span>
          <Switch
            :model-value="getNested(['legend', 'show'], true)"
            @update:model-value="setNested(['legend', 'show'], $event)"
          />
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">图例类型 (type)</label>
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
            <label class="text-xs text-muted-foreground">布局朝向 (orient)</label>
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
            <label class="text-xs text-muted-foreground">标记图形 (icon)</label>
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
            <label class="text-xs text-muted-foreground">图例间距 (itemGap)</label>
            <Input
              type="number"
              :model-value="getNested(['legend', 'itemGap'], 10)"
              @update:model-value="setNested(['legend', 'itemGap'], Number($event))"
            />
          </div>
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">图例文字颜色 (legend.textStyle.color)</label>
          <ColorPicker
            :model-value="getNested(['legend', 'textStyle', 'color'], '#a1a1aa')"
            @update:model-value="setNested(['legend', 'textStyle', 'color'], $event)"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- 5. TOOLTIP & AXIS POINTER SECTION (option.tooltip)                        -->
    <!-- ========================================================================= -->
    <div class="rounded-md border border-border bg-background overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between px-3 py-2.5 text-left font-medium hover:bg-muted/50"
        @click="toggleSection('tooltip')"
      >
        <div class="flex items-center gap-1.5">
          <component :is="openSections.tooltip ? ChevronDown : ChevronRight" class="h-4 w-4" />
          <span>提示框与指示器 (tooltip)</span>
        </div>
        <Badge variant="secondary">option.tooltip</Badge>
      </button>

      <div v-if="openSections.tooltip" class="border-t border-border p-3 space-y-2.5 bg-card/50">
        <div class="flex items-center justify-between">
          <span class="text-muted-foreground">显示提示框 (tooltip.show)</span>
          <Switch
            :model-value="getNested(['tooltip', 'show'], true)"
            @update:model-value="setNested(['tooltip', 'show'], $event)"
          />
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">触发类型 (trigger)</label>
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
            <label class="text-xs text-muted-foreground">指示器类型 (axisPointer)</label>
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
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">提示框背景色 (backgroundColor)</label>
          <ColorPicker
            :model-value="getNested(['tooltip', 'backgroundColor'], 'rgba(24, 24, 27, 0.94)')"
            @update:model-value="setNested(['tooltip', 'backgroundColor'], $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">提示框文字颜色 (textStyle.color)</label>
          <ColorPicker
            :model-value="getNested(['tooltip', 'textStyle', 'color'], '#f4f4f5')"
            @update:model-value="setNested(['tooltip', 'textStyle', 'color'], $event)"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- 6. GRID COORDINATE SYSTEM (option.grid)                                   -->
    <!-- ========================================================================= -->
    <div class="rounded-md border border-border bg-background overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between px-3 py-2.5 text-left font-medium hover:bg-muted/50"
        @click="toggleSection('grid')"
      >
        <div class="flex items-center gap-1.5">
          <component :is="openSections.grid ? ChevronDown : ChevronRight" class="h-4 w-4" />
          <span>直角坐标系网格与边距 (grid)</span>
        </div>
        <Badge variant="secondary">option.grid</Badge>
      </button>

      <div v-if="openSections.grid" class="border-t border-border p-3 space-y-2.5 bg-card/50">
        <div class="grid grid-cols-4 gap-2">
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">上 (top)</label>
            <Input
              type="number"
              :model-value="getNested(['grid', 'top'], 44)"
              @update:model-value="setNested(['grid', 'top'], Number($event))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">右 (right)</label>
            <Input
              type="number"
              :model-value="getNested(['grid', 'right'], 16)"
              @update:model-value="setNested(['grid', 'right'], Number($event))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">下 (bottom)</label>
            <Input
              type="number"
              :model-value="getNested(['grid', 'bottom'], 16)"
              @update:model-value="setNested(['grid', 'bottom'], Number($event))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">左 (left)</label>
            <Input
              type="number"
              :model-value="getNested(['grid', 'left'], 16)"
              @update:model-value="setNested(['grid', 'left'], Number($event))"
            />
          </div>
        </div>
        <div class="flex items-center justify-between pt-1">
          <span class="text-muted-foreground">防标签溢出 (grid.containLabel)</span>
          <Switch
            :model-value="getNested(['grid', 'containLabel'], true)"
            @update:model-value="setNested(['grid', 'containLabel'], $event)"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- 7. X-AXIS CONFIGURATION (option.xAxis)                                    -->
    <!-- ========================================================================= -->
    <div class="rounded-md border border-border bg-background overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between px-3 py-2.5 text-left font-medium hover:bg-muted/50"
        @click="toggleSection('xAxis')"
      >
        <div class="flex items-center gap-1.5">
          <component :is="openSections.xAxis ? ChevronDown : ChevronRight" class="h-4 w-4" />
          <span>X 轴详细配置 (xAxis)</span>
        </div>
        <Badge variant="secondary">option.xAxis</Badge>
      </button>

      <div v-if="openSections.xAxis" class="border-t border-border p-3 space-y-2.5 bg-card/50">
        <div class="flex items-center justify-between">
          <span class="text-muted-foreground">显示 X 轴 (xAxis.show)</span>
          <Switch
            :model-value="getNested(['xAxis', 'show'], true)"
            @update:model-value="setNested(['xAxis', 'show'], $event)"
          />
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">坐标轴类型 (type)</label>
            <Select
              :model-value="getNested(['xAxis', 'type'], 'category')"
              :options="[
                { label: '类目轴 (category)', value: 'category' },
                { label: '数值轴 (value)', value: 'value' },
                { label: '时间轴 (time)', value: 'time' },
                { label: '对数轴 (log)', value: 'log' }
              ]"
              @update:model-value="setNested(['xAxis', 'type'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">坐标轴名称 (name)</label>
            <Input
              :model-value="getNested(['xAxis', 'name'], '')"
              placeholder="如：月份 / 时间"
              @update:model-value="setNested(['xAxis', 'name'], String($event))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">标签旋转角 (axisLabel.rotate)</label>
            <Input
              type="number"
              min="-90"
              max="90"
              :model-value="getNested(['xAxis', 'axisLabel', 'rotate'], 0)"
              @update:model-value="setNested(['xAxis', 'axisLabel', 'rotate'], Number($event))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">标签字号 (fontSize)</label>
            <Input
              type="number"
              :model-value="getNested(['xAxis', 'axisLabel', 'fontSize'], 12)"
              @update:model-value="setNested(['xAxis', 'axisLabel', 'fontSize'], Number($event))"
            />
          </div>
        </div>

        <div v-if="getNested(['xAxis', 'type'], 'category') === 'category'" class="space-y-1">
          <label class="text-xs text-muted-foreground">X 轴类目数据 (逗号分隔)</label>
          <Input
            v-model="xAxisCategoryText"
            placeholder="1月, 2月, 3月, 4月, 5月, 6月"
          />
        </div>

        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">轴线颜色 (axisLine.lineStyle.color)</label>
          <ColorPicker
            :model-value="getNested(['xAxis', 'axisLine', 'lineStyle', 'color'], '#52525b')"
            @update:model-value="setNested(['xAxis', 'axisLine', 'lineStyle', 'color'], $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">刻度文字颜色 (axisLabel.color)</label>
          <ColorPicker
            :model-value="getNested(['xAxis', 'axisLabel', 'color'], '#a1a1aa')"
            @update:model-value="setNested(['xAxis', 'axisLabel', 'color'], $event)"
          />
        </div>
        <div class="flex items-center justify-between pt-1">
          <span class="text-xs text-muted-foreground">显示垂直网格分割线 (splitLine.show)</span>
          <Switch
            :model-value="Boolean(getNested(['xAxis', 'splitLine', 'show'], false))"
            @update:model-value="setNested(['xAxis', 'splitLine', 'show'], $event)"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- 8. Y-AXIS CONFIGURATION (option.yAxis)                                    -->
    <!-- ========================================================================= -->
    <div class="rounded-md border border-border bg-background overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between px-3 py-2.5 text-left font-medium hover:bg-muted/50"
        @click="toggleSection('yAxis')"
      >
        <div class="flex items-center gap-1.5">
          <component :is="openSections.yAxis ? ChevronDown : ChevronRight" class="h-4 w-4" />
          <span>Y 轴详细配置 (yAxis)</span>
        </div>
        <Badge variant="secondary">option.yAxis</Badge>
      </button>

      <div v-if="openSections.yAxis" class="border-t border-border p-3 space-y-2.5 bg-card/50">
        <div class="flex items-center justify-between">
          <span class="text-muted-foreground">显示 Y 轴 (yAxis.show)</span>
          <Switch
            :model-value="getNested(['yAxis', 'show'], true)"
            @update:model-value="setNested(['yAxis', 'show'], $event)"
          />
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">坐标轴类型 (type)</label>
            <Select
              :model-value="getNested(['yAxis', 'type'], 'value')"
              :options="[
                { label: '数值轴 (value)', value: 'value' },
                { label: '类目轴 (category)', value: 'category' },
                { label: '对数轴 (log)', value: 'log' }
              ]"
              @update:model-value="setNested(['yAxis', 'type'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">坐标轴名称/单位 (name)</label>
            <Input
              :model-value="getNested(['yAxis', 'name'], '')"
              placeholder="如：单位(万元)"
              @update:model-value="setNested(['yAxis', 'name'], String($event))"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">轴位置 (position)</label>
            <Select
              :model-value="getNested(['yAxis', 'position'], 'left')"
              :options="[
                { label: '左侧 (left)', value: 'left' },
                { label: '右侧 (right)', value: 'right' }
              ]"
              @update:model-value="setNested(['yAxis', 'position'], $event)"
            />
          </div>
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">分割线样式 (splitLine.type)</label>
            <Select
              :model-value="getNested(['yAxis', 'splitLine', 'lineStyle', 'type'], 'dashed')"
              :options="[
                { label: '虚线 (dashed)', value: 'dashed' },
                { label: '实线 (solid)', value: 'solid' },
                { label: '点线 (dotted)', value: 'dotted' }
              ]"
              @update:model-value="setNested(['yAxis', 'splitLine', 'lineStyle', 'type'], $event)"
            />
          </div>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-xs text-muted-foreground">显示水平分割线 (splitLine.show)</span>
          <Switch
            :model-value="getNested(['yAxis', 'splitLine', 'show'], true)"
            @update:model-value="setNested(['yAxis', 'splitLine', 'show'], $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">分割线颜色 (splitLine.lineStyle.color)</label>
          <ColorPicker
            :model-value="getNested(['yAxis', 'splitLine', 'lineStyle', 'color'], '#27272a')"
            @update:model-value="setNested(['yAxis', 'splitLine', 'lineStyle', 'color'], $event)"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- 9. TOOLBOX & DATAZOOM SECTION (option.toolbox & option.dataZoom)          -->
    <!-- ========================================================================= -->
    <div class="rounded-md border border-border bg-background overflow-hidden">
      <button
        type="button"
        class="flex w-full items-center justify-between px-3 py-2.5 text-left font-medium hover:bg-muted/50"
        @click="toggleSection('toolbox')"
      >
        <div class="flex items-center gap-1.5">
          <component :is="openSections.toolbox ? ChevronDown : ChevronRight" class="h-4 w-4" />
          <span>工具栏与区域缩放 (toolbox & dataZoom)</span>
        </div>
        <Badge variant="secondary">增强控件</Badge>
      </button>

      <div v-if="openSections.toolbox" class="border-t border-border p-3 space-y-2.5 bg-card/50">
        <div class="flex items-center justify-between">
          <span class="text-xs text-muted-foreground">启用内置滚轮缩放 (dataZoom.inside)</span>
          <Switch
            :model-value="hasInsideDataZoom"
            @update:model-value="toggleDataZoom('inside', $event)"
          />
        </div>
        <div class="flex items-center justify-between">
          <span class="text-xs text-muted-foreground">启用底部缩略轴滑块 (dataZoom.slider)</span>
          <Switch
            :model-value="hasSliderDataZoom"
            @update:model-value="toggleDataZoom('slider', $event)"
          />
        </div>
        <div class="flex items-center justify-between border-t border-border pt-2">
          <span class="text-xs text-muted-foreground">显示右上角导出图片工具栏 (toolbox)</span>
          <Switch
            :model-value="Boolean(getNested(['toolbox', 'show'], false))"
            @update:model-value="
              setNested(['toolbox', 'show'], $event);
              if ($event) setNested(['toolbox', 'feature', 'saveAsImage'], { show: true })
            "
          />
        </div>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- 10. VS CODE MONACO STRUCTURE PREVIEW (Hover Mask -> Click Modal)          -->
    <!-- ========================================================================= -->
    <div class="rounded-md border border-border bg-background overflow-hidden">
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
</template>
