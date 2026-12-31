<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { onClickOutside } from '@vueuse/core'
import { Check, ChevronDown, X } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import type { MultiSelectProps } from './types'

const props = withDefaults(defineProps<MultiSelectProps>(), {
  modelValue: () => [],
  placeholder: '请选择...',
  disabled: false,
  clearable: true,
  class: ''
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string[]): void
  (e: 'change', value: string[]): void
}>()

const open = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const dropdownRef = ref<HTMLElement | null>(null)
const dropdownStyle = ref<Record<string, string>>({})

const selectedSet = computed(() => new Set(props.modelValue || []))

const selectedItems = computed(() => {
  const knownMap = new Map(props.options.map((opt) => [opt.value, opt]))
  return (props.modelValue || []).map((val) => ({
    value: val,
    label: knownMap.get(val)?.label || val
  }))
})

function updatePosition() {
  const el = triggerRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const viewportW = window.innerWidth
  const viewportH = window.innerHeight
  const dropdownW = Math.min(Math.max(rect.width, 240), Math.max(200, viewportW - 16))
  const left = Math.max(8, Math.min(rect.left, viewportW - dropdownW - 8))
  const estimatedH = 280
  const spaceBelow = viewportH - rect.bottom
  const openAbove = spaceBelow < estimatedH && rect.top > spaceBelow

  dropdownStyle.value = {
    position: 'fixed',
    left: `${left}px`,
    width: `${dropdownW}px`,
    zIndex: '9999',
    ...(openAbove
      ? { bottom: `${viewportH - rect.top + 4}px` }
      : { top: `${rect.bottom + 4}px` })
  }
}

function toggleOpen() {
  if (props.disabled) return
  open.value = !open.value
  if (open.value) {
    nextTick(updatePosition)
  }
}

function close() {
  open.value = false
}

function toggleValue(value: string) {
  if (props.disabled) return
  const current = props.modelValue || []
  const next = selectedSet.value.has(value)
    ? current.filter((v) => v !== value)
    : [...current, value]
  emit('update:modelValue', next)
  emit('change', next)
}

function removeValue(value: string) {
  if (props.disabled) return
  const next = (props.modelValue || []).filter((v) => v !== value)
  emit('update:modelValue', next)
  emit('change', next)
}

function clearAll() {
  if (props.disabled) return
  emit('update:modelValue', [])
  emit('change', [])
}

onClickOutside(
  dropdownRef,
  () => {
    if (open.value) close()
  },
  { ignore: [triggerRef] }
)

const handleCaptureKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && open.value) {
    e.preventDefault()
    close()
  }
}

const handleScrollOrResize = () => {
  if (open.value) updatePosition()
}

function detachViewportListeners() {
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', handleScrollOrResize)
    window.removeEventListener('scroll', handleScrollOrResize, true)
    window.removeEventListener('keydown', handleCaptureKeyDown, true)
  }
}

watch(open, (isOpen) => {
  if (typeof window === 'undefined') return
  if (isOpen) {
    window.addEventListener('resize', handleScrollOrResize)
    window.addEventListener('scroll', handleScrollOrResize, true)
    window.addEventListener('keydown', handleCaptureKeyDown, true)
  } else {
    detachViewportListeners()
  }
})

onBeforeUnmount(detachViewportListeners)
</script>

<template>
  <div class="relative w-full min-w-0">
    <button
      ref="triggerRef"
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="open"
      :disabled="props.disabled"
      :class="
        cn(
          'flex min-h-8 w-full items-center justify-between gap-1.5 rounded-md border border-input bg-background px-2 py-1 text-left text-xs text-foreground shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer',
          props.class
        )
      "
      @click="toggleOpen"
    >
      <div v-if="selectedItems.length > 0" class="flex min-w-0 flex-1 flex-wrap items-center gap-1">
        <span
          v-for="item in selectedItems"
          :key="item.value"
          class="inline-flex max-w-full items-center gap-1 rounded border border-border bg-muted/70 px-1.5 py-0.5 font-mono text-[11px] leading-tight text-foreground"
        >
          <span class="truncate">{{ item.value }}</span>
          <span
            v-if="!props.disabled"
            role="button"
            tabindex="-1"
            aria-label="移除该权限"
            class="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-background hover:text-foreground"
            @click.stop="removeValue(item.value)"
          >
            <X class="h-2.5 w-2.5" />
          </span>
        </span>
      </div>
      <span v-else class="truncate text-xs text-muted-foreground">
        {{ props.placeholder }}
      </span>

      <div class="flex shrink-0 items-center gap-1">
        <span
          v-if="props.clearable && selectedItems.length > 0 && !props.disabled"
          role="button"
          tabindex="-1"
          title="清空全部"
          aria-label="清空全部"
          class="inline-flex h-4 w-4 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          @click.stop="clearAll"
        >
          <X class="h-3 w-3" />
        </span>
        <ChevronDown
          class="h-3.5 w-3.5 text-muted-foreground transition-transform"
          :class="open ? 'rotate-180' : ''"
        />
      </div>
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        ref="dropdownRef"
        role="listbox"
        aria-multiselectable="true"
        :style="dropdownStyle"
        class="max-h-68 overflow-y-auto rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-lg"
      >
        <div
          class="flex items-center justify-between border-b border-border/70 px-2 py-1 text-[11px] text-muted-foreground"
        >
          <span>已选 {{ selectedItems.length }} / {{ props.options.length }} 项</span>
          <button
            v-if="selectedItems.length > 0"
            type="button"
            class="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
            @click="clearAll"
          >
            清空
          </button>
        </div>

        <div class="mt-1 space-y-0.5">
          <button
            v-for="opt in props.options"
            :key="opt.value"
            type="button"
            role="option"
            :aria-selected="selectedSet.has(opt.value)"
            class="flex w-full items-start gap-2 rounded px-2 py-1.5 text-left text-xs transition-colors hover:bg-accent hover:text-accent-foreground cursor-pointer"
            :class="selectedSet.has(opt.value) ? 'bg-accent/60' : ''"
            @click="toggleValue(opt.value)"
          >
            <span
              class="mt-0.5 inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border transition-colors"
              :class="
                selectedSet.has(opt.value)
                  ? 'border-[#22C55E] bg-[#22C55E] text-white'
                  : 'border-input bg-background'
              "
            >
              <Check v-if="selectedSet.has(opt.value)" class="h-2.5 w-2.5 stroke-[3]" />
            </span>
            <div class="min-w-0 flex-1">
              <div class="truncate font-mono text-xs font-medium text-foreground">
                {{ opt.label }}
              </div>
              <div v-if="opt.description" class="text-[11px] leading-snug text-muted-foreground">
                {{ opt.description }}
              </div>
            </div>
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>
