<script setup lang="ts">
import { ref, computed, watch, nextTick, onBeforeUnmount } from 'vue'
import { onClickOutside } from '@vueuse/core'
import { ChevronDown, Check, Lock, Globe } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import {
  COMPONENT_VAR_BADGE_CLASS,
  GLOBAL_VAR_BADGE_CLASS,
  getVariableTypeBadgeClass
} from '@/utils/variableBadge'

export interface VariableSelectOption {
  value: string
  name: string
  locked: boolean
  boundElementName?: string
  typeLabel: string
}

const props = withDefaults(
  defineProps<{
    modelValue?: string
    options: VariableSelectOption[]
    placeholder?: string
    error?: boolean
    disabled?: boolean
    class?: string
  }>(),
  {
    modelValue: '',
    placeholder: '选择变量...',
    error: false,
    disabled: false,
    class: ''
  }
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
}>()

const open = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const dropdownRef = ref<HTMLElement | null>(null)
const dropdownStyle = ref<Record<string, string>>({})

const componentOptions = computed(() => props.options.filter((opt) => opt.locked))
const globalOptions = computed(() => props.options.filter((opt) => !opt.locked))

const selectedOption = computed(() =>
  props.options.find((opt) => opt.value === props.modelValue) || null
)

function updatePosition() {
  const el = triggerRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const viewportW = window.innerWidth
  const viewportH = window.innerHeight
  const dropdownW = Math.min(Math.max(rect.width, 220), Math.max(180, viewportW - 16))
  const left = Math.max(8, Math.min(rect.left, viewportW - dropdownW - 8))
  const estimatedH = 260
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

function selectOption(value: string) {
  open.value = false
  if (value !== props.modelValue) {
    emit('update:modelValue', value)
    emit('change', value)
  }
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
          'flex h-8 w-full items-center justify-between gap-1.5 rounded-md border border-input bg-background px-2 py-1 text-left text-xs text-foreground shadow-sm transition-colors focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer',
          props.error ? 'border-destructive focus:ring-destructive' : '',
          props.class
        )
      "
      @click="toggleOpen"
    >
      <div v-if="selectedOption" class="flex min-w-0 flex-1 items-center gap-1.5">
        <span
          class="inline-flex shrink-0 items-center gap-0.5 rounded border px-1 py-0.5 text-[10px] font-medium leading-none"
          :class="selectedOption.locked ? COMPONENT_VAR_BADGE_CLASS : GLOBAL_VAR_BADGE_CLASS"
        >
          <Lock v-if="selectedOption.locked" class="h-2.5 w-2.5 shrink-0" />
          <Globe v-else class="h-2.5 w-2.5 shrink-0" />
          <span>{{ selectedOption.locked ? selectedOption.boundElementName || '组件' : '全局' }}</span>
        </span>
        <span class="truncate font-mono text-xs text-foreground">{{ selectedOption.name }}</span>
        <span
          class="ml-auto inline-flex shrink-0 rounded border px-1 py-0.5 font-mono text-[10px] leading-none"
          :class="getVariableTypeBadgeClass(selectedOption.typeLabel)"
        >
          {{ selectedOption.typeLabel }}
        </span>
      </div>
      <span
        v-else
        class="truncate text-xs"
        :class="props.error ? 'text-destructive' : 'text-muted-foreground'"
      >
        {{ props.placeholder }}
      </span>
      <ChevronDown
        class="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform"
        :class="open ? 'rotate-180' : ''"
      />
    </button>

    <Teleport to="body">
      <div
        v-if="open"
        ref="dropdownRef"
        role="listbox"
        :style="dropdownStyle"
        class="max-h-64 overflow-y-auto rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-lg"
      >
        <div
          v-if="props.options.length === 0"
          class="px-2.5 py-3 text-center text-xs text-muted-foreground"
        >
          暂无可选变量，请先添加全局变量或交互组件
        </div>

        <!-- Group 1: 组件变量 -->
        <div v-if="componentOptions.length > 0" class="space-y-0.5">
          <div
            class="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400"
          >
            <span class="inline-flex items-center gap-1">
              <Lock class="h-3 w-3" />
              <span>组件变量</span>
            </span>
            <span class="font-mono text-[10px] opacity-75">{{ componentOptions.length }}</span>
          </div>
          <button
            v-for="opt in componentOptions"
            :key="opt.value"
            type="button"
            role="option"
            :aria-selected="opt.value === props.modelValue"
            class="flex w-full items-center gap-1.5 rounded px-2 py-1.5 text-left text-xs transition-colors hover:bg-accent hover:text-accent-foreground cursor-pointer"
            :class="opt.value === props.modelValue ? 'bg-accent/70 font-medium' : ''"
            @click="selectOption(opt.value)"
          >
            <span
              class="inline-flex shrink-0 items-center rounded border px-1 py-0.5 text-[10px] font-medium leading-none"
              :class="COMPONENT_VAR_BADGE_CLASS"
            >
              {{ opt.boundElementName || '组件' }}
            </span>
            <span class="min-w-0 flex-1 truncate font-mono text-xs">{{ opt.name }}</span>
            <span
              class="inline-flex shrink-0 rounded border px-1 py-0.5 font-mono text-[10px] leading-none"
              :class="getVariableTypeBadgeClass(opt.typeLabel)"
            >
              {{ opt.typeLabel }}
            </span>
            <Check
              v-if="opt.value === props.modelValue"
              class="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
            />
          </button>
        </div>

        <!-- Divider between groups -->
        <div
          v-if="componentOptions.length > 0 && globalOptions.length > 0"
          class="my-1 border-t border-border/80"
        />

        <!-- Group 2: 全局变量 -->
        <div v-if="globalOptions.length > 0" class="space-y-0.5">
          <div
            class="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-sky-700 dark:text-sky-400"
          >
            <span class="inline-flex items-center gap-1">
              <Globe class="h-3 w-3" />
              <span>全局变量</span>
            </span>
            <span class="font-mono text-[10px] opacity-75">{{ globalOptions.length }}</span>
          </div>
          <button
            v-for="opt in globalOptions"
            :key="opt.value"
            type="button"
            role="option"
            :aria-selected="opt.value === props.modelValue"
            class="flex w-full items-center gap-1.5 rounded px-2 py-1.5 text-left text-xs transition-colors hover:bg-accent hover:text-accent-foreground cursor-pointer"
            :class="opt.value === props.modelValue ? 'bg-accent/70 font-medium' : ''"
            @click="selectOption(opt.value)"
          >
            <span
              class="inline-flex shrink-0 items-center rounded border px-1 py-0.5 text-[10px] font-medium leading-none"
              :class="GLOBAL_VAR_BADGE_CLASS"
            >
              全局
            </span>
            <span class="min-w-0 flex-1 truncate font-mono text-xs">{{ opt.name }}</span>
            <span
              class="inline-flex shrink-0 rounded border px-1 py-0.5 font-mono text-[10px] leading-none"
              :class="getVariableTypeBadgeClass(opt.typeLabel)"
            >
              {{ opt.typeLabel }}
            </span>
            <Check
              v-if="opt.value === props.modelValue"
              class="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400"
            />
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>
