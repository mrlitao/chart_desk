<script setup lang="ts">
import { ref, reactive, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useDebounceFn } from '@vueuse/core'
import { useThemeMode } from '@/composables/useThemeMode'
import {
  BarChartBig,
  FileJson,
  Eye,
  Pencil,
  Download,
  Upload,
  RotateCcw,
  Copy,
  Check,
  Sun,
  Moon,
  Monitor,
  Save,
  ExternalLink,
  ChevronLeft,
  ChevronRight
} from 'lucide-vue-next'
import type { ChartDeskSchema, ChartDeskSavePayload } from '@/core/types/schema'
import { ChartDeskEngine } from '@/core/engine/ChartDeskEngine'
import LeftPresetPanel from './LeftPresetPanel.vue'
import CenterCanvas from './CenterCanvas.vue'
import RightInspector from './RightInspector.vue'
import ChartRenderer from '@/components/renderer/ChartRenderer.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'
import Button from '@/components/ui/Button.vue'
import Dialog from '@/components/ui/Dialog.vue'
import Badge from '@/components/ui/Badge.vue'
import DropdownMenu from '@/components/ui/DropdownMenu.vue'
import SvgIcon from '@/components/ui/SvgIcon.vue'
import FullscreenLoading from '@/components/ui/FullscreenLoading.vue'
import { copyTextToClipboard } from '@/utils/clipboard'
import type { ChartEditorProps } from './types'

const props = withDefaults(defineProps<ChartEditorProps>(), {
  showRoutePreviewButton: false
})

const emit = defineEmits<{
  (e: 'change', schema: ChartDeskSchema): void
  (e: 'save', payload: ChartDeskSavePayload): void
  (e: 'open-route-preview', schema: ChartDeskSchema): void
}>()

// Make engine deeply reactive so Vue tracks class property mutations cleanly
const engineInstance = reactive(
  props.engine ?? new ChartDeskEngine(props.initialSchema)
) as unknown as ChartDeskEngine

const isPreviewMode = ref(false)
const leftCollapsed = ref(false)
const rightCollapsed = ref(false)
const jsonModalOpen = ref(false)
const jsonEditorContent = ref('')
const jsonModalError = ref<string | null>(null)
const copied = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | null = null

// Resizable Left & Right Panel Widths (with min/max constraints)
const leftPanelWidth = ref(300)
const rightPanelWidth = ref(400)
const isResizingLeft = ref(false)
const isResizingRight = ref(false)
let stopResizeListeners: (() => void) | null = null

function clearResizeListeners() {
  if (stopResizeListeners) {
    stopResizeListeners()
    stopResizeListeners = null
  }
}

function startPanelResize(event: MouseEvent, side: 'left' | 'right') {
  event.preventDefault()
  clearResizeListeners()
  const isLeft = side === 'left'
  if (isLeft) isResizingLeft.value = true
  else isResizingRight.value = true

  const startX = event.clientX
  const startW = isLeft ? leftPanelWidth.value : rightPanelWidth.value

  const onMouseMove = (moveEvt: MouseEvent) => {
    const delta = moveEvt.clientX - startX
    if (isLeft) {
      leftPanelWidth.value = Math.max(240, Math.min(480, startW + delta))
    } else {
      rightPanelWidth.value = Math.max(400, Math.min(720, startW - delta))
    }
  }

  const onMouseUp = () => {
    clearResizeListeners()
  }

  stopResizeListeners = () => {
    isResizingLeft.value = false
    isResizingRight.value = false
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('mouseup', onMouseUp)
  }

  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)
}

function startResizeLeft(event: MouseEvent) {
  startPanelResize(event, 'left')
}

function startResizeRight(event: MouseEvent) {
  startPanelResize(event, 'right')
}

const currentSchema = computed<ChartDeskSchema>(() => {
  return engineInstance.exportJSON()
})

const { themeMode, setThemeMode } = useThemeMode()
const themeOptions: { key: ThemePreference; label: string; icon: any }[] = [
  { key: 'light', label: '浅色主题', icon: Sun },
  { key: 'dark', label: '深色主题', icon: Moon },
  { key: 'auto', label: '跟随系统', icon: Monitor }
]

const centerCanvasRef = ref<InstanceType<typeof CenterCanvas> | null>(null)
const isSaving = ref(false)

const saveMenuItems = computed(() => [
  { key: 'reset', label: '重置示例', icon: RotateCcw },
  { key: 'json', label: '导出 / 加载 JSON', icon: FileJson },
  {
    key: 'route',
    label: '独立路由预览',
    icon: ExternalLink,
    hidden: !props.showRoutePreviewButton
  }
])

function onSaveMenuSelect(key: string) {
  if (key === 'reset') resetDemoScene()
  else if (key === 'json') openJsonModal()
  else if (key === 'route') emit('open-route-preview', engineInstance.exportJSON())
}

async function handleSave() {
  if (isSaving.value) return
  isSaving.value = true
  try {
    if (isPreviewMode.value) {
      isPreviewMode.value = false
      await nextTick()
      await new Promise((r) => setTimeout(r, 300))
    }
    const schema = engineInstance.exportJSON()
    let thumbnail = ''
    try {
      thumbnail = (await centerCanvasRef.value?.captureThumbnail(640)) ?? ''
    } catch (err) {
      console.warn('[ChartDesk] thumbnail capture failed:', err)
    }
    let thumbnailBlob: Blob | null = null
    if (thumbnail) {
      try {
        thumbnailBlob = await (await fetch(thumbnail)).blob()
      } catch {
        thumbnailBlob = null
      }
    }
    emit('save', { schema, thumbnail, thumbnailBlob })
  } finally {
    isSaving.value = false
  }
}

const commitHistoryDebounced = useDebounceFn(() => engineInstance.commitHistory(), 350)

function notifyChange() {
  commitHistoryDebounced()
  emit('change', engineInstance.exportJSON())
}

function openJsonModal() {
  jsonEditorContent.value = engineInstance.exportJSONString(true)
  jsonModalError.value = null
  jsonModalOpen.value = true
}

function applyJsonFromModal() {
  try {
    engineInstance.loadJSON(jsonEditorContent.value)
    jsonModalError.value = null
    jsonModalOpen.value = false
    notifyChange()
  } catch (err) {
    jsonModalError.value = err instanceof Error ? err.message : 'JSON 描述文件解析失败'
  }
}

async function copyJsonToClipboard() {
  const ok = await copyTextToClipboard(jsonEditorContent.value)
  if (ok) {
    copied.value = true
    if (copiedTimer) clearTimeout(copiedTimer)
    copiedTimer = setTimeout(() => {
      copied.value = false
      copiedTimer = null
    }, 1800)
  }
}

function downloadJsonFile() {
  const content = jsonEditorContent.value || engineInstance.exportJSONString(true)
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const safeName = (engineInstance.canvas.name || 'chart-desk-schema')
    .trim()
    .replace(/[\\/:*?"<>|]/g, '_') || 'chart-desk-schema'
  const a = document.createElement('a')
  a.href = url
  a.download = `${safeName}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function handleJsonFileUpload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    const text = String(reader.result || '')
    jsonEditorContent.value = text
    try {
      engineInstance.loadJSON(text)
      jsonModalError.value = null
      jsonModalOpen.value = false
      notifyChange()
    } catch (err) {
      jsonModalError.value = err instanceof Error ? err.message : '无效的 JSON 文件'
    }
  }
  reader.onerror = () => {
    jsonModalError.value = '读取 JSON 文件失败'
  }
  reader.readAsText(file)
  input.value = ''
}

function resetDemoScene() {
  engineInstance.resetToDefault()
  notifyChange()
}

watch(
  () => props.initialSchema,
  (newSchema) => {
    if (newSchema) {
      try {
        engineInstance.loadJSON(newSchema)
      } catch (err) {
        console.error('[ChartDesk] Failed to load initialSchema in ChartEditor:', err)
      }
    }
  }
)

function handleGlobalEditorKeyDown(event: KeyboardEvent) {
  if (event.defaultPrevented) return
  if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 's') {
    if (document.querySelector('[role="dialog"]')) return
    event.preventDefault()
    handleSave()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalEditorKeyDown)
})

onBeforeUnmount(() => {
  clearResizeListeners()
  if (copiedTimer) {
    clearTimeout(copiedTimer)
    copiedTimer = null
  }
  window.removeEventListener('keydown', handleGlobalEditorKeyDown)
  if (!props.engine) {
    engineInstance.dispose()
  }
})

defineExpose({
  engine: engineInstance,
  exportJSON: () => engineInstance.exportJSON(),
  loadJSON: (schema: string | ChartDeskSchema) => engineInstance.loadJSON(schema)
})
</script>

<template>
  <div class="flex h-screen w-full flex-col overflow-hidden bg-background text-foreground text-base">
    <!-- Top Header Bar (shadcn-ui minimal style) -->
    <header class="flex h-12 shrink-0 items-center justify-between border-b border-border bg-card px-4">
      <!-- Left: Logo & Canvas Info -->
      <div class="flex items-center gap-3">
        <div class="flex items-center gap-2 font-semibold tracking-tight text-base">
          <div class="flex h-7 w-7 items-center justify-center rounded bg-primary text-primary-foreground">
            <BarChartBig class="h-4 w-4" />
          </div>
          <span>ChartDesk</span>
        </div>
        <Badge variant="secondary" class="font-mono">v1.0</Badge>
        <span class="text-muted-foreground">|</span>
        <span
          class="max-w-[260px] truncate text-sm font-medium text-muted-foreground"
          :title="engineInstance.canvas.name"
        >
          {{ engineInstance.canvas.name }}
        </span>
      </div>

      <!-- Center: Mode Switcher (Editor vs Preview Component) -->
      <div
        role="group"
        aria-label="编辑与预览模式"
        class="flex items-center gap-1 rounded-md border border-border bg-muted/50 p-1"
      >
        <button
          type="button"
          :aria-pressed="!isPreviewMode"
          class="inline-flex items-center gap-1.5 rounded px-3 py-1 text-sm font-medium transition-all active:scale-95 cursor-pointer"
          :class="
            !isPreviewMode
              ? 'bg-[#22C55E] text-white shadow-sm'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          "
          @click="isPreviewMode = false"
        >
          <SvgIcon :icon="Pencil" class="text-sm" />
          <span>画布编辑</span>
        </button>
        <button
          type="button"
          :aria-pressed="isPreviewMode"
          class="inline-flex items-center gap-1.5 rounded px-3 py-1 text-sm font-medium transition-all active:scale-95 cursor-pointer"
          :class="
            isPreviewMode
              ? 'bg-[#22C55E] text-white shadow-sm'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          "
          @click="isPreviewMode = true"
        >
          <SvgIcon :icon="Eye" class="text-sm" />
          <span>大屏预览</span>
        </button>
      </div>

      <!-- Right: Theme + Save split button -->
      <div class="flex items-center gap-2">
        <!-- Theme: dark / light / follow system (persisted via VueUse useStorage) -->
        <div
          role="group"
          aria-label="界面主题切换"
          class="inline-flex items-center rounded-md border border-border bg-muted/50 p-0.5"
        >
          <button
            v-for="opt in themeOptions"
            :key="opt.key"
            type="button"
            :aria-label="opt.label"
            :aria-pressed="themeMode === opt.key"
            class="inline-flex h-7 w-7 items-center justify-center rounded transition-colors cursor-pointer"
            :class="
              themeMode === opt.key
                ? 'bg-[#22C55E]/20 text-emerald-700 dark:text-[#22C55E]'
                : 'text-muted-foreground hover:text-foreground'
            "
            :title="opt.label"
            @click="setThemeMode(opt.key)"
          >
            <SvgIcon :icon="opt.icon" class="text-base" />
          </button>
        </div>

        <!-- Save (primary action) + dropdown -->
        <div class="inline-flex items-center">
          <Button
            variant="default"
            size="sm"
            class="rounded-r-none"
            :disabled="isSaving"
            title="保存 (Ctrl+S)：向外部抛出最终 JSON 与绘制区缩略图 (PNG)"
            @click="handleSave"
          >
            <SvgIcon :icon="Save" class="text-base" />
            <span>{{ isSaving ? '保存中…' : '保存' }}</span>
          </Button>
          <DropdownMenu :items="saveMenuItems" label="更多操作" @select="onSaveMenuSelect" />
        </div>
      </div>
    </header>

    <!-- Main Content Area: Either 3-Column Resizable Editor OR Standalone ChartRenderer -->
    <div v-if="!isPreviewMode" class="flex flex-1 overflow-hidden">
      <!-- Left Panel (Resizable 240px ~ 480px) with X-axis Slide Transition -->
      <Transition name="sidebar-left">
        <LeftPresetPanel
          v-show="!leftCollapsed"
          :engine="engineInstance"
          :width="leftPanelWidth"
          :style="{ '--sidebar-w': `${leftPanelWidth}px` }"
          @change="notifyChange"
        />
      </Transition>

      <!-- Left Collapse/Expand Toggle (Flush against Left Panel when expanded, Left Edge when collapsed) -->
      <div class="relative w-0 shrink-0 z-30">
        <button
          type="button"
          :aria-expanded="!leftCollapsed"
          :aria-label="leftCollapsed ? '展开左侧组件栏' : '收起左侧组件栏'"
          :title="leftCollapsed ? '展开左侧组件栏' : '收起左侧组件栏'"
          class="absolute left-0 top-1/2 -translate-y-1/2 flex w-[18px] h-[80px] text-[20px] items-center justify-center rounded-r-md border border-l-0 border-border bg-card/90 text-muted-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-accent hover:text-[#22C55E] active:scale-95 cursor-pointer"
          @click="leftCollapsed = !leftCollapsed"
        >
          <SvgIcon :icon="leftCollapsed ? ChevronRight : ChevronLeft" />
        </button>
      </div>

      <!-- Left Resize Splitter Handle -->
      <div
        v-show="!leftCollapsed"
        role="separator"
        aria-orientation="vertical"
        aria-label="调节左侧面板宽度"
        class="group relative z-50 w-1.5 shrink-0 cursor-col-resize bg-transparent hover:bg-primary/40 transition-colors"
        :class="isResizingLeft ? 'bg-primary/60' : ''"
        title="左右拖拽调节左侧面板宽度 (240px ~ 480px)"
        @mousedown="startResizeLeft"
      />

      <!-- Center Drawing Canvas -->
      <CenterCanvas ref="centerCanvasRef" :engine="engineInstance" @change="notifyChange" />

      <!-- Right Resize Splitter Handle -->
      <div
        v-show="!rightCollapsed"
        role="separator"
        aria-orientation="vertical"
        aria-label="调节右侧面板宽度"
        class="group relative z-50 w-1.5 shrink-0 cursor-col-resize bg-transparent hover:bg-primary/40 transition-colors"
        :class="isResizingRight ? 'bg-primary/60' : ''"
        title="左右拖拽调节右侧面板宽度 (400px ~ 720px)"
        @mousedown="startResizeRight"
      />

      <!-- Right Collapse/Expand Toggle (Flush against Right Panel when expanded, Right Edge when collapsed) -->
      <div class="relative w-0 shrink-0 z-30">
        <button
          type="button"
          :aria-expanded="!rightCollapsed"
          :aria-label="rightCollapsed ? '展开右侧属性栏' : '收起右侧属性栏'"
          :title="rightCollapsed ? '展开右侧属性栏' : '收起右侧属性栏'"
          class="absolute right-0 top-1/2 -translate-y-1/2 flex w-[18px] h-[80px] text-[20px] items-center justify-center rounded-l-md border border-r-0 border-border bg-card/90 text-muted-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-accent hover:text-[#22C55E] active:scale-95 cursor-pointer"
          @click="rightCollapsed = !rightCollapsed"
        >
          <SvgIcon :icon="rightCollapsed ? ChevronLeft : ChevronRight" />
        </button>
      </div>

      <!-- Right Panel (Resizable 400px ~ 720px) with X-axis Slide Transition -->
      <Transition name="sidebar-right">
        <RightInspector
          v-show="!rightCollapsed"
          :engine="engineInstance"
          :width="rightPanelWidth"
          :style="{ '--sidebar-w': `${rightPanelWidth}px` }"
          @change="notifyChange"
        />
      </Transition>
    </div>

    <div v-else class="flex-1 overflow-hidden">
      <ChartRenderer :schema="currentSchema" :auto-fit="true" />
    </div>

    <!-- JSON Export / Load Dialog -->
    <Dialog
      v-model:open="jsonModalOpen"
      title="JSON 描述文件 — 导出与加载渲染"
      max-width-class="max-w-4xl"
      :close-on-backdrop="false"
    >
      <template #default="{ isScreenFull }">
        <div class="space-y-3 text-sm" :class="isScreenFull ? 'flex-1 flex flex-col h-full overflow-hidden' : ''">
          <div class="flex items-center justify-between shrink-0">
            <div class="flex items-center gap-2">
              <label
                class="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium shadow-sm hover:bg-accent"
              >
                <Upload class="h-4 w-4 text-[#22C55E]" />
                <span>从本地加载 .json 文件</span>
                <input type="file" accept=".json,application/json" class="sr-only" @change="handleJsonFileUpload" />
              </label>
              <Button variant="outline" size="sm" @click="downloadJsonFile">
                <Download class="h-4 w-4 text-[#22C55E]" />
                <span>导出下载 .json 文件</span>
              </Button>
            </div>
            <Button variant="secondary" size="sm" @click="copyJsonToClipboard">
              <Check v-if="copied" class="h-4 w-4 text-[#22C55E]" />
              <Copy v-else class="h-4 w-4" />
              <span>{{ copied ? '已复制 JSON' : '复制 JSON 内容' }}</span>
            </Button>
          </div>

          <MonacoCodeEditor
            v-model="jsonEditorContent"
            language="json"
            :height="isScreenFull ? 'calc(100vh - 175px)' : '440px'"
            :direct="true"
          />

          <p v-if="jsonModalError" class="text-sm text-destructive font-mono shrink-0">
            {{ jsonModalError }}
          </p>
        </div>
      </template>

      <template #footer>
        <Button variant="outline" size="sm" @click="jsonModalOpen = false">取消</Button>
        <Button variant="default" size="sm" @click="applyJsonFromModal">
          加载此 JSON 并重新渲染画布
        </Button>
      </template>
    </Dialog>
    <FullscreenLoading v-if="!isPreviewMode" />
  </div>
</template>

<style scoped>
.sidebar-left-enter-active,
.sidebar-left-leave-active,
.sidebar-right-enter-active,
.sidebar-right-leave-active {
  transition:
    transform 0.24s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.2s ease,
    margin 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.sidebar-left-enter-from,
.sidebar-left-leave-to {
  transform: translateX(-100%);
  opacity: 0;
  margin-left: calc(var(--sidebar-w, 300px) * -1);
}

.sidebar-right-enter-from,
.sidebar-right-leave-to {
  transform: translateX(100%);
  opacity: 0;
  margin-right: calc(var(--sidebar-w, 400px) * -1);
}
</style>
