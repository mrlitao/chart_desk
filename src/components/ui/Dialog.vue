<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'
import { X, Maximize2, Minimize2, GripHorizontal } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import SvgIcon from './SvgIcon.vue'
import type { DialogProps } from './types'

const props = withDefaults(defineProps<DialogProps>(), {
  description: '',
  maxWidthClass: 'max-w-3xl',
  closeOnBackdrop: true
})

const emit = defineEmits<{
  (e: 'update:open', value: boolean): void
}>()

const isScreenFull = ref(false)
const offsetX = ref(0)
const offsetY = ref(0)
const isDragging = ref(false)
let stopDragListeners: (() => void) | null = null

function clearDragListeners() {
  if (stopDragListeners) {
    stopDragListeners()
    stopDragListeners = null
  }
}

function handleEscapeKeyDown(e: KeyboardEvent) {
  if (e.key !== 'Escape' || e.defaultPrevented || !props.open) return
  e.preventDefault()
  emit('update:open', false)
}

watch(
  () => props.open,
  (val) => {
    if (val) {
      offsetX.value = 0
      offsetY.value = 0
      isScreenFull.value = false
      if (typeof window !== 'undefined') {
        window.addEventListener('keydown', handleEscapeKeyDown)
      }
    } else {
      clearDragListeners()
      if (typeof window !== 'undefined') {
        window.removeEventListener('keydown', handleEscapeKeyDown)
      }
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  clearDragListeners()
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleEscapeKeyDown)
  }
})

function toggleScreenFull() {
  isScreenFull.value = !isScreenFull.value
  if (isScreenFull.value) {
    offsetX.value = 0
    offsetY.value = 0
  }
}

function startDrag(event: MouseEvent) {
  if (isScreenFull.value || event.button !== 0) return
  const target = event.target as HTMLElement
  if (target.closest('button')) return

  event.preventDefault()
  clearDragListeners()
  isDragging.value = true
  const startX = event.clientX
  const startY = event.clientY
  const origX = offsetX.value
  const origY = offsetY.value

  const onMouseMove = (moveEvt: MouseEvent) => {
    const maxX = Math.max(120, window.innerWidth * 0.45)
    const maxY = Math.max(80, window.innerHeight * 0.45)
    offsetX.value = Math.max(-maxX, Math.min(maxX, origX + (moveEvt.clientX - startX)))
    offsetY.value = Math.max(-maxY, Math.min(maxY, origY + (moveEvt.clientY - startY)))
  }

  const onMouseUp = () => {
    clearDragListeners()
  }

  stopDragListeners = () => {
    isDragging.value = false
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('mouseup', onMouseUp)
  }

  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="props.open"
      role="dialog"
      aria-modal="true"
      :aria-label="props.title"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-[2px]"
      :class="isScreenFull ? 'p-0' : 'p-4'"
      @mousedown.self="props.closeOnBackdrop && emit('update:open', false)"
    >
      <div
        :class="
          cn(
            'relative flex flex-col bg-background text-foreground shadow-[0_0_40px_rgba(0,0,0,0.75)] overflow-hidden transition-shadow',
            isScreenFull
              ? 'fixed inset-0 h-screen w-screen max-w-none rounded-none border-0'
              : cn('w-full rounded-lg border border-[#22C55E]/40', props.maxWidthClass)
          )
        "
        :style="
          !isScreenFull && (offsetX !== 0 || offsetY !== 0)
            ? { transform: `translate(${offsetX}px, ${offsetY}px)` }
            : undefined
        "
      >
        <!-- Draggable Title Bar -->
        <div
          class="flex items-center justify-between border-b border-border bg-gradient-to-r from-[#22C55E]/15 via-card to-card px-4 py-3 select-none"
          :class="isScreenFull ? 'cursor-default' : isDragging ? 'cursor-grabbing' : 'cursor-move'"
          title="按住标题栏可拖拽移动窗口，双击切换 100% 窗口全屏"
          @mousedown="startDrag"
          @dblclick="toggleScreenFull"
        >
          <div class="flex items-center gap-2 min-w-0">
            <SvgIcon v-if="!isScreenFull" :icon="GripHorizontal" class="text-base text-[#22C55E]" />
            <div class="truncate">
              <h3 class="text-sm font-semibold leading-none tracking-tight text-foreground truncate">
                {{ props.title }}
              </h3>
              <p v-if="props.description" class="mt-1 text-xs text-muted-foreground truncate">
                {{ props.description }}
              </p>
            </div>
          </div>

          <div class="flex items-center gap-1.5 shrink-0 ml-3">
            <button
              type="button"
              :aria-pressed="isScreenFull"
              :aria-label="isScreenFull ? '退出窗口全屏' : '窗口全屏'"
              class="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/60 bg-background/60 text-muted-foreground transition-colors hover:border-[#22C55E] hover:text-[#22C55E] focus:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer"
              :title="isScreenFull ? '退出 100% 窗口全屏 (还原默认窗口)' : 'ScreenFull (100% 浏览器窗口展示)'"
              @click="toggleScreenFull"
            >
              <SvgIcon :icon="isScreenFull ? Minimize2 : Maximize2" class="text-sm" />
            </button>
            <button
              type="button"
              aria-label="关闭窗口"
              class="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border/60 bg-background/60 text-muted-foreground transition-colors hover:border-destructive hover:text-destructive focus:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer"
              title="关闭窗口"
              @click="emit('update:open', false)"
            >
              <SvgIcon :icon="X" class="text-base" />
            </button>
          </div>
        </div>

        <!-- Body Content -->
        <div
          class="p-4 overflow-y-auto"
          :class="isScreenFull ? 'flex-1 flex flex-col overflow-hidden' : 'max-h-[78vh]'"
        >
          <slot :is-screen-full="isScreenFull" />
        </div>

        <!-- Footer -->
        <div
          v-if="$slots.footer"
          class="flex items-center justify-end gap-2 border-t border-border px-4 py-2.5 bg-muted/30 shrink-0"
        >
          <slot name="footer" :is-screen-full="isScreenFull" />
        </div>
      </div>
    </div>
  </Teleport>
</template>
