<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { X, ChevronDown } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import type { ComboInputProps } from './types'

const props = withDefaults(defineProps<ComboInputProps>(), {
  modelValue: '',
  valueType: 'auto',
  lazy: true,
  placeholder: '输入或选择...',
  selectPlaceholder: '预设',
  disabled: false,
  class: ''
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: number | string): void
  (e: 'change'): void
}>()

const draftValue = ref<string>(String(props.modelValue ?? ''))

watch(
  () => props.modelValue,
  (val) => {
    draftValue.value = String(val ?? '')
  }
)

const displayValue = computed(() => (props.lazy ? draftValue.value : String(props.modelValue ?? '')))

function clampNumber(num: number): number {
  let res = num
  if (props.min !== undefined) res = Math.max(props.min, res)
  if (props.max !== undefined) res = Math.min(props.max, res)
  return res
}

function parseValue(raw: string): number | string {
  const trimmed = raw.trim()
  if (props.valueType === 'string') return raw
  if (props.valueType === 'number') {
    const num = trimmed === '' ? 0 : Number(trimmed)
    return Number.isFinite(num) ? clampNumber(num) : 0
  }
  const parsed = Number(trimmed)
  if (trimmed !== '' && Number.isFinite(parsed)) {
    return clampNumber(parsed)
  }
  return trimmed
}

const selectedOptionValue = computed(() => {
  const cur = String(props.modelValue ?? '')
  const matched = props.options.find((opt) => String(opt.value) === cur)
  return matched ? String(matched.value) : ''
})

function commitValue(raw: string, target?: HTMLInputElement) {
  const parsed = parseValue(raw)
  draftValue.value = String(parsed)
  if (target) target.value = String(parsed)
  if (parsed !== props.modelValue) {
    emit('update:modelValue', parsed)
    emit('change')
    nextTick(() => {
      draftValue.value = String(props.modelValue ?? '')
    })
  }
}

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  const raw = target.value
  draftValue.value = raw
  if (props.lazy) return
  if (raw === '-' || raw === '.' || raw === '-.' || /^-?\d+\.$/.test(raw)) return
  emit('update:modelValue', parseValue(raw))
  emit('change')
}

function onChange(event: Event) {
  if (!props.lazy) return
  const target = event.target as HTMLInputElement
  commitValue(target.value, target)
}

function onKeyDown(event: KeyboardEvent) {
  if (props.disabled) return
  if (event.key === 'Enter' && props.lazy && !event.isComposing) {
    const target = event.target as HTMLInputElement
    commitValue(target.value, target)
  }
}

function onBlur(event: Event) {
  const target = event.target as HTMLInputElement
  if (props.lazy) {
    commitValue(target.value, target)
    return
  }
  target.value = String(props.modelValue ?? '')
}

const hasValue = computed(() => {
  const cur = displayValue.value
  return cur !== '' && cur !== undefined && cur !== null
})

function onClear() {
  if (props.disabled) return
  draftValue.value = ''
  emit('update:modelValue', '')
  emit('change')
}

function onSelectChange(event: Event) {
  const target = event.target as HTMLSelectElement
  if (target.value === '') return
  const parsed = parseValue(target.value)
  draftValue.value = String(parsed)
  emit('update:modelValue', parsed)
  emit('change')
}
</script>

<template>
  <div
    :class="
      cn(
        'group/combo flex h-8 w-full items-center overflow-hidden rounded-md border border-input bg-background shadow-sm transition-colors focus-within:ring-1 focus-within:ring-ring',
        props.disabled ? 'cursor-not-allowed opacity-50' : '',
        props.class
      )
    "
  >
    <div class="relative flex h-full min-w-0 flex-1 items-center">
      <input
        :type="props.valueType === 'number' ? 'number' : 'text'"
        :value="displayValue"
        :min="props.min"
        :max="props.max"
        :step="props.step"
        :placeholder="props.placeholder"
        :disabled="props.disabled"
        :class="
          cn(
            'h-full min-w-0 flex-1 bg-transparent px-2 text-sm text-foreground outline-none placeholder:text-muted-foreground [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none',
            hasValue && !props.disabled ? 'pr-5' : ''
          )
        "
        @input="onInput"
        @change="onChange"
        @keydown="onKeyDown"
        @blur="onBlur"
      />
      <button
        v-if="hasValue && !props.disabled"
        type="button"
        tabindex="-1"
        title="清除内容"
        aria-label="清除内容"
        class="absolute right-0.5 inline-flex h-4 w-4 items-center justify-center rounded-full text-muted-foreground opacity-0 transition-all hover:bg-muted hover:text-foreground group-hover/combo:opacity-100 focus:opacity-100 cursor-pointer"
        @click.stop="onClear"
      >
        <X class="h-3 w-3" />
      </button>
    </div>

    <!-- Compact 24px Visual Preset Trigger (No redundant text width) -->
    <div
      v-if="props.options.length > 0"
      class="relative flex h-full w-6 shrink-0 items-center justify-center border-l border-input bg-muted/40 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      :title="props.selectPlaceholder"
    >
      <ChevronDown class="h-3.5 w-3.5 pointer-events-none" />
      <select
        :value="selectedOptionValue"
        :disabled="props.disabled"
        :aria-label="props.selectPlaceholder"
        class="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-default"
        @change="onSelectChange"
      >
        <option value="" disabled class="bg-popover text-muted-foreground">{{ props.selectPlaceholder }}</option>
        <option
          v-for="(opt, idx) in props.options"
          :key="`${idx}:${String(opt.value)}`"
          :value="String(opt.value)"
          class="bg-popover text-popover-foreground"
        >
          {{ opt.label }}
        </option>
      </select>
    </div>
  </div>
</template>
