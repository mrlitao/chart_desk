<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  BarChart3,
  Type,
  Shapes,
  Sparkles,
  Layers,
  Search,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  FolderTree,
  Plus,
  Calendar,
  Image as ImageIcon,
  Film,
  Globe
} from 'lucide-vue-next'
import type { ElementType } from '@/types/schema'
import type { PresetItem } from '@/core/presets/PresetRegistry'
import { TextElement } from '@/core/elements/TextElement'
import { isLightHexColor } from '@/utils/color'
import { sanitizeSvgMarkup } from '@/utils/svg'
import DataVNodeRenderer from '@/components/datav/DataVNodeRenderer.vue'
import Input from '@/components/ui/Input.vue'
import Badge from '@/components/ui/Badge.vue'
import Tooltip from '@/components/ui/Tooltip.vue'
import SvgIcon from '@/components/ui/SvgIcon.vue'
import { useThemeMode } from '@/composables/useThemeMode'
import type { LeftPresetPanelProps } from './types'

const props = withDefaults(defineProps<LeftPresetPanelProps>(), {
  width: 300
})

const emit = defineEmits<{
  (e: 'change'): void
}>()

const { isDark } = useThemeMode()

function thumbSrc(item: PresetItem): string | undefined {
  return isDark.value ? item.thumbnailDark || item.thumbnail : item.thumbnailLight || item.thumbnail
}

const activeCategory = ref<ElementType | 'layers'>('echarts')
const searchKeyword = ref('')
const selectedSubCategory = ref<string>('all')
const presetScrollRef = ref<HTMLElement | null>(null)

watch(activeCategory, () => {
  selectedSubCategory.value = 'all'
  if (presetScrollRef.value) {
    presetScrollRef.value.scrollTop = 0
  }
})

const ECHARTS_SUBCATEGORY_ORDER: string[] = [
  'Bar 柱状图',
  'Line 折线图',
  'Pie 饼图',
  'Scatter 散点图',
  'Radar 雷达图',
  'Gauge 仪表盘',
  'Funnel 漏斗图',
  'Candlestick K线图',
  'Heatmap 热力图',
  'Boxplot 盒须图',
  'Graph 关系图',
  'Sankey 桑基图',
  'Tree 树图',
  'Treemap 矩形树图',
  'Sunburst 旭日图',
  'PictorialBar 象形柱图',
  'Lines 路径图',
  'Parallel 平行坐标系',
  'ThemeRiver 主题河流图',
  'Calendar 日历坐标系',
  'Matrix 矩阵坐标系',
  'Chord 和弦图',
  '3D 柱状图',
  '3D 散点图',
  '3D 地图'
]

const SHORT_SUBCATEGORY_LABELS: Record<string, string> = {
  'Bar 柱状图': '柱状',
  'Line 折线图': '折线',
  'Pie 饼图': '饼图',
  'Scatter 散点图': '散点',
  'Radar 雷达图': '雷达',
  'Gauge 仪表盘': '仪表',
  'Funnel 漏斗图': '漏斗',
  'Candlestick K线图': 'K线',
  'Heatmap 热力图': '热力',
  'Boxplot 盒须图': '盒须',
  'Graph 关系图': '关系',
  'Sankey 桑基图': '桑基',
  'Tree 树图': '树图',
  'Treemap 矩形树图': '矩树',
  'Sunburst 旭日图': '旭日',
  'PictorialBar 象形柱图': '象形',
  'Lines 路径图': '路径',
  'Parallel 平行坐标系': '平行',
  'ThemeRiver 主题河流图': '河流',
  'Calendar 日历坐标系': '日历',
  'Matrix 矩阵坐标系': '矩阵',
  'Chord 和弦图': '和弦',
  '3D 柱状图': '3D柱',
  '3D 散点图': '3D点',
  '3D 地图': '3D图',
  // SVG / Text / DataV concise 2-char labels
  '基础设施': '设施',
  '监控状态': '监控',
  '标题文本': '标题',
  '辅助文本': '辅助',
  '日期时间': '时间',
  '日期时间文字': '时间',
  '指标卡片': '指标',
  '标签徽章': '徽章',
  '日期选择': '日期',
  '输入框': '输入',
  '分页器': '分页',
  '单选框': '单选',
  '选项卡': '页签',
  '多选切换': '多选',
  '表格': '表格',
  '媒体与嵌入': '媒体'
}

const LAYER_TYPE_LABELS: Record<ElementType, string> = {
  echarts: '图表',
  text: '文本',
  svg: 'SVG',
  datav: 'DataV',
  'date-picker': '日期',
  input: '输入',
  pagination: '分页',
  'radio-group': '单选',
  tabs: '页签',
  'toggle-group': '多选',
  table: '表格',
  image: '图片',
  video: '视频',
  iframe: '网页'
}

function getShortSubLabel(sub: string): string {
  if (SHORT_SUBCATEGORY_LABELS[sub]) return SHORT_SUBCATEGORY_LABELS[sub]
  const parts = sub.trim().split(/\s+/)
  const last = parts[parts.length - 1] || sub
  return last.length > 3 ? last.slice(0, 2) : last
}

function sortSubCategoryEntries(entries: [string, PresetItem[]][]): [string, PresetItem[]][] {
  if (activeCategory.value !== 'echarts') return entries
  return [...entries].sort(([a], [b]) => {
    const ia = ECHARTS_SUBCATEGORY_ORDER.indexOf(a)
    const ib = ECHARTS_SUBCATEGORY_ORDER.indexOf(b)
    if (ia === -1 && ib === -1) return a.localeCompare(b)
    if (ia === -1) return 1
    if (ib === -1) return -1
    return ia - ib
  })
}

const categories = [
  { key: 'echarts' as const, label: '图表', icon: BarChart3 },
  { key: 'text' as const, label: '文字', icon: Type },
  { key: 'svg' as const, label: 'SVG', icon: Shapes },
  { key: 'datav' as const, label: '组件', icon: Sparkles },
  { key: 'layers' as const, label: '图层', icon: Layers }
]

const COMPONENT_PRESET_CATEGORIES: ElementType[] = [
  'date-picker',
  'input',
  'pagination',
  'radio-group',
  'tabs',
  'toggle-group',
  'table',
  'image',
  'video',
  'iframe'
]

const categoryPresets = computed(() => {
  if (activeCategory.value === 'layers') return []
  const list = props.engine.presets.getPresetsByCategory(activeCategory.value)
  if (activeCategory.value === 'datav') {
    const datavNonBorder = list.filter(
      (item) => item.subCategory !== '边框' && item.datavConfig?.datavType !== 'border'
    )
    const interactivePresets = COMPONENT_PRESET_CATEGORIES.flatMap((cat) =>
      props.engine.presets.getPresetsByCategory(cat)
    )
    return [...interactivePresets, ...datavNonBorder]
  }
  return list
})

const availableSubCategories = computed(() => {
  const groups = new Map<string, PresetItem[]>()
  for (const item of categoryPresets.value) {
    const arr = groups.get(item.subCategory) || []
    arr.push(item)
    groups.set(item.subCategory, arr)
  }
  return sortSubCategoryEntries(Array.from(groups.entries())).map(([name]) => name)
})

const filteredPresets = computed(() => {
  if (activeCategory.value === 'layers') return []
  let list = categoryPresets.value
  if (selectedSubCategory.value !== 'all') {
    list = list.filter((p) => p.subCategory === selectedSubCategory.value)
  }
  const kw = searchKeyword.value.trim().toLowerCase()
  if (!kw) return list
  return list.filter(
    (p) =>
      p.name.toLowerCase().includes(kw) ||
      p.key.toLowerCase().includes(kw) ||
      p.subCategory.toLowerCase().includes(kw) ||
      p.description.toLowerCase().includes(kw)
  )
})

const groupedPresets = computed(() => {
  const groups = new Map<string, PresetItem[]>()
  for (const item of filteredPresets.value) {
    const arr = groups.get(item.subCategory) || []
    arr.push(item)
    groups.set(item.subCategory, arr)
  }
  return sortSubCategoryEntries(Array.from(groups.entries()))
})

function getTextPreviewStyle(item: PresetItem): Record<string, string> {
  const t = item.textConfig
  if (!t) return {}
  let textColor = t.color || (isDark.value ? '#f8fafc' : '#1e293b')
  if (!isDark.value && !t.enableGradient && isLightHexColor(textColor)) {
    textColor = '#334155'
  }
  const style: Record<string, string> = {
    fontFamily: t.fontFamily || 'inherit',
    fontWeight: t.fontWeight || 'bold',
    color: textColor,
    letterSpacing: `${Math.min(2, t.letterSpacing || 0)}px`
  }
  if (t.enableGradient && t.gradientStops && t.gradientStops.length > 0) {
    const stops = [...t.gradientStops]
      .sort((a, b) => a.offset - b.offset)
      .map((s) => `${s.color} ${s.offset}%`)
      .join(', ')
    const grad =
      t.gradientType === 'radial'
        ? `radial-gradient(circle, ${stops})`
        : t.gradientType === 'conic'
          ? `conic-gradient(from ${t.gradientAngle ?? 45}deg, ${stops})`
          : `linear-gradient(${t.gradientAngle ?? 90}deg, ${stops})`
    style.backgroundImage = grad
    style.webkitBackgroundClip = 'text'
    style.backgroundClip = 'text'
    style.webkitTextFillColor = 'transparent'
    style.color = 'transparent'
  }
  return style
}

function getTextSample(item: PresetItem): string {
  const t = item.textConfig
  if (!t) return item.name
  if (t.isDateTime) {
    return TextElement.formatDateTime(new Date(), t.dateTimeFormat || 'HH:mm:ss')
  }
  return t.content || item.name
}

function getDataVPreviewConfig(item: PresetItem) {
  const cfg = item.datavConfig!
  if (cfg.variant === 'decoration-7') {
    return {
      ...cfg,
      title: '态势监控',
      fontSize: 12
    }
  }
  return cfg
}

function handleAddPreset(presetKey: string) {
  props.engine.addElementFromPreset(presetKey)
  emit('change')
}

function handleDragStart(event: DragEvent, presetKey: string) {
  if (!event.dataTransfer) return
  event.dataTransfer.setData('application/x-chartdesk-preset', presetKey)
  event.dataTransfer.effectAllowed = 'copy'

  const card = event.currentTarget as HTMLElement | null
  const previewEl = card?.querySelector<HTMLElement>('[data-drag-preview]')
  if (!previewEl) return

  const rect = previewEl.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return

  if (previewEl instanceof HTMLImageElement) {
    event.dataTransfer.setDragImage(
      previewEl,
      Math.round(rect.width / 2),
      Math.round(rect.height / 2)
    )
    return
  }

  // Clone only the inner visual preview off-screen so the drag ghost
  // excludes the outer preset card border, backdrop, and title footer.
  const ghost = previewEl.cloneNode(true) as HTMLElement
  ghost.style.position = 'fixed'
  ghost.style.top = '-9999px'
  ghost.style.left = '-9999px'
  ghost.style.width = `${Math.ceil(rect.width)}px`
  ghost.style.height = `${Math.ceil(rect.height)}px`
  ghost.style.margin = '0'
  ghost.style.pointerEvents = 'none'
  ghost.style.transform = 'none'
  document.body.appendChild(ghost)

  event.dataTransfer.setDragImage(
    ghost,
    Math.round(rect.width / 2),
    Math.round(rect.height / 2)
  )
  requestAnimationFrame(() => {
    ghost.remove()
  })
}

function handleLayerClick(event: MouseEvent, id: string) {
  if (event.shiftKey || event.ctrlKey || event.metaKey) {
    props.engine.selection.toggleSelection(id)
  } else {
    props.engine.selection.selectSingle(id)
  }
  emit('change')
}

function toggleLock(id: string) {
  const el = props.engine.canvas.getElementById(id)
  if (el) {
    el.frame.locked = !el.frame.locked
    emit('change')
  }
}

function toggleVisible(id: string) {
  const el = props.engine.canvas.getElementById(id)
  if (el) {
    el.frame.visible = !el.frame.visible
    emit('change')
  }
}

const sortedLayers = computed(() => {
  return [...props.engine.canvas.elements].sort((a, b) => b.frame.zIndex - a.frame.zIndex)
})

function removeLayer(id: string) {
  props.engine.removeElementById(id)
  emit('change')
}
</script>

<template>
  <aside
    class="flex h-full shrink-0 flex-col border-r border-border bg-card text-base"
    :style="{ width: `${props.width}px` }"
  >
    <!-- 5-Tab Category Switcher with #22C55E Active Tech Indicator -->
    <div class="grid grid-cols-5 border-b border-border bg-muted/40 p-1.5 gap-1">
      <button
        v-for="cat in categories"
        :key="cat.key"
        type="button"
        class="flex flex-col items-center justify-center gap-1 rounded py-1.5 text-xs font-medium transition-all"
        :class="
          activeCategory === cat.key
            ? 'bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/40 shadow-sm'
            : 'text-muted-foreground hover:text-foreground border border-transparent'
        "
        @click="activeCategory = cat.key"
      >
        <SvgIcon :icon="cat.icon" class="text-base" />
        <span>{{ cat.label }}</span>
      </button>
    </div>

    <!-- Compact Search Input with Folder Tooltip -->
    <div v-if="activeCategory !== 'layers'" class="border-b border-border p-2.5 flex items-center gap-1.5">
      <div class="relative flex-1">
        <Search class="absolute left-2.5 top-2 h-4 w-4 text-muted-foreground" />
        <Input
          v-model="searchKeyword"
          :lazy="false"
          placeholder="搜索组件..."
          class="pl-8"
        />
      </div>
      <Tooltip
        placement="right"
        :content="`组件源码目录: src/presets/${activeCategory === 'datav' ? 'components' : activeCategory}/<组件文件夹>/index.ts（同目录放入缩略图即可自动加载）`"
      >
        <button
          type="button"
          aria-label="查看组件目录说明"
          class="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-background text-emerald-700 dark:text-[#22C55E] hover:border-[#22C55E]"
        >
          <FolderTree class="h-4 w-4" />
        </button>
      </Tooltip>
    </div>

    <!-- Visual Thumbnail Grid List + Floating Category Filter Rail -->
    <div v-if="activeCategory !== 'layers'" class="relative flex flex-1 overflow-hidden">
      <div
        ref="presetScrollRef"
        class="flex-1 overflow-y-auto p-1 space-y-3.5"
        :class="availableSubCategories.length > 1 ? 'pl-[56px]' : ''"
      >
        <div v-for="[groupName, items] in groupedPresets" :key="groupName" class="space-y-2">
          <!-- High-Recognition Tech Group Header -->
          <div class="tech-group-header">
            <span>{{ groupName }}</span>
            <span class="rounded bg-[#22C55E]/20 px-1.5 py-0 text-[11px] font-mono text-emerald-700 dark:text-[#22C55E]">
              {{ items.length }}
            </span>
          </div>

          <!-- Single-Column Visual Thumbnail Cards (card width 100px ~ 240px) -->
          <div class="flex flex-col items-center gap-2.5">
            <Tooltip
              v-for="item in items"
              :key="item.key"
              placement="right"
              max-width="260px"
              class="w-full justify-center"
            >
              <template #content>
                <div class="space-y-1">
                  <div class="font-semibold text-emerald-700 dark:text-[#22C55E]">{{ item.name }}</div>
                  <p class="text-xs text-muted-foreground leading-relaxed">{{ item.description }}</p>
                  <div class="flex items-center justify-between pt-1 border-t border-border/60 font-mono text-[11px] text-muted-foreground">
                    <span>{{ item.category }}/{{ item.key }}</span>
                    <span>{{ item.defaultSize.width }}×{{ item.defaultSize.height }}</span>
                  </div>
                </div>
              </template>

              <div
                draggable="true"
                class="group relative tech-thumb-card w-full min-w-[100px] max-w-[240px]"
                @dragstart="handleDragStart($event, item.key)"
              >
                <button
                  type="button"
                  title="添加到绘制区"
                  class="absolute right-1.5 top-1.5 z-20 inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#22C55E]/90 text-white shadow-sm opacity-0 transition-all duration-150 group-hover:opacity-100 focus:opacity-100 hover:bg-[#16a34a] active:scale-90"
                  @click.stop="handleAddPreset(item.key)"
                >
                  <Plus class="h-3.5 w-3.5" />
                </button>
                <!-- Visual Preview Viewport (theme-aware; dark-screen DataV/gradient previews keep high-contrast backdrop) -->
                <div
                  class="relative flex aspect-[8/5] w-full items-center justify-center overflow-hidden p-1.5 transition-colors"
                  :class="
                    isDark || item.category === 'datav'
                      ? 'bg-[#070b14]'
                      : 'bg-white'
                  "
                >
                  <!-- 1. ECharts Image Thumbnail (e.g., bar-simple.webp) -->
                  <template v-if="item.category === 'echarts'">
                    <img
                      v-if="thumbSrc(item)"
                      data-drag-preview
                      :src="thumbSrc(item)"
                      :alt="item.name"
                      class="h-full w-full rounded object-contain transition-transform duration-200 group-hover:scale-105"
                    />
                    <BarChart3 v-else data-drag-preview class="h-8 w-8 text-[#22C55E]/60" />
                  </template>

                  <!-- 2. Text CSS Live Visual Preview -->
                  <template v-else-if="item.category === 'text'">
                    <div
                      class="max-h-full w-full overflow-hidden text-center px-1.5 py-1 rounded border transition-colors"
                      :class="
                        isDark || item.textConfig?.enableGradient || isLightHexColor(item.textConfig?.color || '')
                          ? 'border-slate-700/70 bg-slate-900'
                          : 'border-zinc-200 bg-zinc-100/80'
                      "
                    >
                      <div
                        data-drag-preview
                        class="truncate text-sm leading-snug"
                        :style="getTextPreviewStyle(item)"
                      >
                        {{ getTextSample(item) }}
                      </div>
                    </div>
                  </template>

                  <!-- 3. SVG Direct Graphic Preview -->
                  <template v-else-if="item.category === 'svg' && item.svgConfig">
                    <div
                      data-drag-preview
                      class="flex h-14 w-14 items-center justify-center rounded-lg p-2.5 transition-transform duration-200 group-hover:scale-110 svg-thumb"
                      :style="{
                        color: item.svgConfig.strokeColor || '#22C55E',
                        backgroundColor:
                          item.svgConfig.fillColor || (isDark ? 'rgba(34,197,94,0.1)' : 'rgba(34,197,94,0.12)')
                      }"
                      v-html="sanitizeSvgMarkup(item.svgConfig.svgContent)"
                    />
                  </template>

                  <!-- 4. DataV Direct Visual Preview (buttons & decorations rendered at compact button-like size) -->
                  <template v-else-if="item.category === 'datav' && item.datavConfig">
                    <div
                      v-if="item.datavConfig.datavType === 'button' || item.datavConfig.datavType === 'decoration'"
                      data-drag-preview
                      class="pointer-events-none flex items-center justify-center max-w-full"
                      :style="{
                        width: `${Math.min(item.defaultSize.width, 168)}px`,
                        height: `${Math.min(item.defaultSize.height, 48)}px`
                      }"
                    >
                      <DataVNodeRenderer :config="getDataVPreviewConfig(item)" />
                    </div>
                    <div v-else data-drag-preview class="h-full w-full pointer-events-none">
                      <DataVNodeRenderer :config="getDataVPreviewConfig(item)" />
                    </div>
                  </template>

                  <!-- 5. Shadcn-UI Date Picker Preview -->
                  <template v-else-if="item.category === 'date-picker' && item.datePickerConfig">
                    <div
                      data-drag-preview
                      class="pointer-events-none flex w-[92%] items-center justify-between gap-1.5 rounded-md border px-2.5 py-2 text-[11px] font-mono shadow-xs"
                      :class="
                        isDark
                          ? 'border-zinc-700 bg-zinc-900/90 text-zinc-200'
                          : 'border-zinc-300 bg-zinc-50 text-zinc-800'
                      "
                    >
                      <span class="flex items-center gap-1.5 truncate">
                        <Calendar class="h-3.5 w-3.5 shrink-0 text-[#22C55E]" />
                        <span class="truncate">
                          {{ item.datePickerConfig.mode === 'range' ? '2026-11-20 ~ 11-27' : '2026-11-27' }}
                        </span>
                      </span>
                      <span
                        v-if="item.datePickerConfig.showPresets"
                        class="shrink-0 rounded bg-[#22C55E]/15 px-1 py-0.5 text-[9px] text-[#22C55E]"
                      >
                        预设
                      </span>
                    </div>
                  </template>

                  <!-- 6. Shadcn-UI Input Preview -->
                  <template v-else-if="item.category === 'input' && item.inputConfig">
                    <div
                      data-drag-preview
                      class="pointer-events-none flex w-[92%] items-center justify-between gap-1.5 rounded-md border px-2.5 py-2 text-[11px] shadow-xs"
                      :class="
                        isDark
                          ? 'border-zinc-700 bg-zinc-900/90 text-zinc-300'
                          : 'border-zinc-300 bg-zinc-50 text-zinc-700'
                      "
                    >
                      <span class="truncate opacity-70">{{ item.inputConfig.placeholder }}</span>
                      <span class="shrink-0 rounded bg-[#22C55E]/15 px-1.5 py-0.5 text-[9px] font-mono text-[#22C55E]">
                        {{ item.inputConfig.inputType === 'number' ? '123' : 'Aa' }}
                      </span>
                    </div>
                  </template>

                  <!-- 7. Shadcn-UI Pagination Preview -->
                  <template v-else-if="item.category === 'pagination'">
                    <div data-drag-preview class="pointer-events-none flex items-center gap-1 text-[10px] font-mono">
                      <span
                        class="rounded border px-1.5 py-0.5"
                        :class="isDark ? 'border-zinc-700 text-zinc-400' : 'border-zinc-300 text-zinc-600'"
                      >
                        &lt;
                      </span>
                      <span class="rounded bg-[#22C55E] px-1.5 py-0.5 font-semibold text-white">1</span>
                      <span
                        class="rounded border px-1.5 py-0.5"
                        :class="isDark ? 'border-zinc-700 text-zinc-300' : 'border-zinc-300 text-zinc-700'"
                      >
                        2
                      </span>
                      <span
                        class="rounded border px-1.5 py-0.5"
                        :class="isDark ? 'border-zinc-700 text-zinc-300' : 'border-zinc-300 text-zinc-700'"
                      >
                        3
                      </span>
                      <span
                        class="rounded border px-1.5 py-0.5"
                        :class="isDark ? 'border-zinc-700 text-zinc-400' : 'border-zinc-300 text-zinc-600'"
                      >
                        &gt;
                      </span>
                    </div>
                  </template>

                  <!-- 8. Shadcn-UI RadioGroup Preview -->
                  <template v-else-if="item.category === 'radio-group'">
                    <div data-drag-preview class="pointer-events-none flex items-center gap-2.5 text-[11px]">
                      <span class="flex items-center gap-1">
                        <span class="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#22C55E]">
                          <span class="h-2 w-2 rounded-full bg-[#22C55E]" />
                        </span>
                        <span :class="isDark ? 'text-zinc-200' : 'text-zinc-800'">选项 A</span>
                      </span>
                      <span class="flex items-center gap-1 opacity-65">
                        <span
                          class="h-3.5 w-3.5 rounded-full border"
                          :class="isDark ? 'border-zinc-600' : 'border-zinc-400'"
                        />
                        <span :class="isDark ? 'text-zinc-300' : 'text-zinc-700'">选项 B</span>
                      </span>
                    </div>
                  </template>

                  <!-- 9. Shadcn-UI Tabs Preview -->
                  <template v-else-if="item.category === 'tabs'">
                    <div
                      data-drag-preview
                      class="pointer-events-none inline-flex items-center gap-0.5 rounded-md p-1 text-[10px]"
                      :class="isDark ? 'bg-zinc-900 text-zinc-400' : 'bg-zinc-100 text-zinc-600'"
                    >
                      <span
                        class="rounded px-2 py-0.5 font-medium shadow-xs"
                        :class="isDark ? 'bg-zinc-800 text-zinc-100' : 'bg-white text-zinc-900'"
                      >
                        日视图
                      </span>
                      <span class="px-2 py-0.5">周视图</span>
                      <span class="px-2 py-0.5">月视图</span>
                    </div>
                  </template>

                  <!-- 10. Shadcn-UI ToggleGroup Preview -->
                  <template v-else-if="item.category === 'toggle-group'">
                    <div data-drag-preview class="pointer-events-none flex items-center gap-1 text-[10px]">
                      <span class="rounded border border-[#22C55E]/60 bg-[#22C55E]/15 px-2 py-1 font-medium text-[#22C55E]">
                        华东
                      </span>
                      <span
                        class="rounded border px-2 py-1"
                        :class="isDark ? 'border-zinc-700 text-zinc-300' : 'border-zinc-300 text-zinc-700'"
                      >
                        华南
                      </span>
                      <span
                        class="rounded border px-2 py-1"
                        :class="isDark ? 'border-zinc-700 text-zinc-300' : 'border-zinc-300 text-zinc-700'"
                      >
                        华北
                      </span>
                    </div>
                  </template>

                  <!-- 11. Shadcn-UI Data Table Preview -->
                  <template v-else-if="item.category === 'table'">
                    <div
                      data-drag-preview
                      class="pointer-events-none w-[92%] overflow-hidden rounded border text-[9px] font-mono"
                      :class="isDark ? 'border-zinc-700 bg-zinc-900/90 text-zinc-300' : 'border-zinc-300 bg-zinc-50 text-zinc-700'"
                    >
                      <div
                        class="grid grid-cols-3 border-b px-1.5 py-1 font-semibold"
                        :class="isDark ? 'border-zinc-700 bg-zinc-800/80 text-zinc-200' : 'border-zinc-200 bg-zinc-100 text-zinc-800'"
                      >
                        <span>编号</span>
                        <span>节点</span>
                        <span class="text-right">吞吐</span>
                      </div>
                      <div class="grid grid-cols-3 px-1.5 py-0.5">
                        <span>01</span>
                        <span>华东</span>
                        <span class="text-right text-[#22C55E]">12.4k</span>
                      </div>
                      <div
                        class="grid grid-cols-3 px-1.5 py-0.5"
                        :class="isDark ? 'bg-white/5' : 'bg-zinc-200/40'"
                      >
                        <span>02</span>
                        <span>华南</span>
                        <span class="text-right text-[#22C55E]">9.8k</span>
                      </div>
                    </div>
                  </template>

                  <!-- 12. Image Upload / Display Preview -->
                  <template v-else-if="item.category === 'image'">
                    <div
                      data-drag-preview
                      class="pointer-events-none flex flex-col items-center justify-center gap-1.5 rounded-md border border-dashed px-4 py-3 text-[11px]"
                      :class="isDark ? 'border-zinc-700 bg-zinc-900/70 text-zinc-300' : 'border-zinc-300 bg-zinc-50 text-zinc-600'"
                    >
                      <ImageIcon class="h-6 w-6 text-[#22C55E]" />
                      <span>上传 / 展示图片</span>
                    </div>
                  </template>

                  <!-- 13. Video Player Preview -->
                  <template v-else-if="item.category === 'video'">
                    <div
                      data-drag-preview
                      class="pointer-events-none flex flex-col items-center justify-center gap-1.5 rounded-md border border-dashed px-4 py-3 text-[11px]"
                      :class="isDark ? 'border-zinc-700 bg-zinc-900/70 text-zinc-300' : 'border-zinc-300 bg-zinc-50 text-zinc-600'"
                    >
                      <Film class="h-6 w-6 text-sky-500" />
                      <span>上传 / 播放视频</span>
                    </div>
                  </template>

                  <!-- 14. External Iframe + Bridge Preview -->
                  <template v-else-if="item.category === 'iframe'">
                    <div
                      data-drag-preview
                      class="pointer-events-none flex w-[88%] flex-col overflow-hidden rounded-md border text-[10px]"
                      :class="isDark ? 'border-zinc-700 bg-zinc-900/80 text-zinc-300' : 'border-zinc-300 bg-zinc-50 text-zinc-700'"
                    >
                      <div
                        class="flex items-center gap-1 border-b px-2 py-1 font-mono text-[9px] opacity-75"
                        :class="isDark ? 'border-zinc-700 bg-zinc-800/80' : 'border-zinc-200 bg-zinc-100'"
                      >
                        <Globe class="h-3 w-3 text-[#22C55E]" />
                        <span class="truncate">https://... (Bridge)</span>
                      </div>
                      <div class="flex items-center justify-center py-3 text-[11px] opacity-80">
                        外部地图 / 网页嵌入
                      </div>
                    </div>
                  </template>
                </div>

                <!-- Concise Card Title Footer -->
                <div class="flex items-center justify-between border-t border-border/70 bg-card px-2 py-1.5">
                  <span class="truncate text-xs font-medium text-foreground group-hover:text-[#22C55E] transition-colors">
                    {{ item.name }}
                  </span>
                </div>
              </div>
            </Tooltip>
          </div>
        </div>

        <div
          v-if="groupedPresets.length === 0"
          class="py-12 text-center text-sm text-muted-foreground"
        >
          未找到匹配的组件
        </div>
      </div>

      <!-- Floating Vertical SubCategory Filter Rail (Left Side, 50px wide, max-h 640px) -->
      <div
        v-if="availableSubCategories.length > 1"
        class="floating-filter-rail absolute left-1.5 top-2 z-10 flex w-[50px] max-h-[640px] flex-col gap-1 overflow-y-auto rounded-lg border border-border/80 bg-card/90 p-1 shadow-md backdrop-blur-md"
      >
        <button
          type="button"
          :aria-pressed="selectedSubCategory === 'all'"
          class="w-full shrink-0 rounded px-1 py-1 text-center text-[11px] font-medium leading-tight transition-all active:scale-95 cursor-pointer"
          :class="
            selectedSubCategory === 'all'
              ? 'bg-[#22C55E] text-white font-semibold shadow-sm'
              : 'text-muted-foreground hover:bg-accent hover:text-foreground'
          "
          title="显示全部分类"
          @click="selectedSubCategory = 'all'"
        >
          全部
        </button>
        <button
          v-for="sub in availableSubCategories"
          :key="sub"
          type="button"
          :aria-pressed="selectedSubCategory === sub"
          class="w-full shrink-0 rounded px-1 py-1 text-center text-[11px] font-medium leading-tight transition-all active:scale-95 cursor-pointer"
          :class="
            selectedSubCategory === sub
              ? 'bg-[#22C55E] text-white font-semibold shadow-sm'
              : 'text-muted-foreground hover:bg-accent hover:text-foreground'
          "
          :title="sub"
          @click="selectedSubCategory = selectedSubCategory === sub ? 'all' : sub"
        >
          {{ getShortSubLabel(sub) }}
        </button>
      </div>
    </div>

    <!-- Layers Panel -->
    <div v-else class="flex-1 overflow-y-auto p-1 space-y-2">
      <div class="tech-group-header">
        <span>画布图层 (Shift/Ctrl 多选)</span>
        <Badge variant="outline">{{ props.engine.canvas.elements.length }}</Badge>
      </div>

      <div
        v-for="el in sortedLayers"
        :key="el.id"
        class="flex items-center justify-between rounded-md border px-2.5 py-2 text-sm cursor-pointer transition-colors"
        :class="
          props.engine.selection.isSelected(el.id)
            ? 'border-[#22C55E] bg-[#22C55E]/15 text-foreground font-medium'
            : 'border-border bg-background text-muted-foreground hover:text-foreground'
        "
        @click="handleLayerClick($event, el.id)"
      >
        <div class="flex items-center gap-2 min-w-0">
          <Badge variant="secondary" class="shrink-0 text-[11px] px-1.5">
            {{ LAYER_TYPE_LABELS[el.type] || el.type }}
          </Badge>
          <span class="truncate">{{ el.name }}</span>
        </div>
        <div class="flex items-center gap-1 shrink-0" @click.stop>
          <button
            type="button"
            class="p-1 rounded hover:bg-accent cursor-pointer"
            :aria-pressed="el.frame.locked"
            :aria-label="el.frame.locked ? '解锁组件' : '锁定组件'"
            :title="el.frame.locked ? '解锁' : '锁定'"
            @click="toggleLock(el.id)"
          >
            <Lock v-if="el.frame.locked" class="h-3.5 w-3.5 text-amber-500" />
            <Unlock v-else class="h-3.5 w-3.5 opacity-60" />
          </button>
          <button
            type="button"
            class="p-1 rounded hover:bg-accent cursor-pointer"
            :aria-pressed="!el.frame.visible"
            :aria-label="el.frame.visible ? '隐藏组件' : '显示组件'"
            :title="el.frame.visible ? '隐藏' : '显示'"
            @click="toggleVisible(el.id)"
          >
            <Eye v-if="el.frame.visible" class="h-3.5 w-3.5 opacity-60" />
            <EyeOff v-else class="h-3.5 w-3.5 text-muted-foreground" />
          </button>
          <button
            type="button"
            class="p-1 rounded hover:bg-destructive/20 hover:text-destructive cursor-pointer"
            aria-label="删除组件"
            title="删除组件"
            @click="removeLayer(el.id)"
          >
            <Trash2 class="h-3.5 w-3.5 opacity-60" />
          </button>
        </div>
      </div>

      <div
        v-if="sortedLayers.length === 0"
        class="py-12 text-center text-sm text-muted-foreground"
      >
        画布暂无组件，可从左侧拖拽或点击 + 添加
      </div>
    </div>
  </aside>
</template>

<style scoped>
.svg-thumb :deep(svg) {
  width: 100%;
  height: 100%;
}
.floating-filter-rail {
  scrollbar-width: none;
}
.floating-filter-rail::-webkit-scrollbar {
  display: none;
}
</style>
