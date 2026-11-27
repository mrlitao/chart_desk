<script setup lang="ts">
import { computed } from 'vue'
import { X, ChevronUp, ChevronDown } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import type { InputProps } from './types'

const props = withDefaults(defineProps<InputProps>(), {
  modelValue: '',
  type: 'text',
  placeholder: '',
  disabled: false,
  clearable: true,
  class: ''
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'change', value: string | number): void
  (e: 'clear'): void
}>()

const hasValue = computed(() => {
  return props.modelValue !== '' && props.modelValue !== undefined && props.modelValue !== null
})

const showClearButton = computed(() => {
  return props.clearable && props.type !== 'number' && hasValue.value && !props.disabled
})

function stepNumber(direction: 1 | -1) {
  if (props.disabled) return
  const stepVal = props.step !== undefined && props.step !== '' ? Number(props.step) : 1
  const validStep = Number.isFinite(stepVal) && stepVal > 0 ? stepVal : 1
  const currentNum =
    props.modelValue === '' || props.modelValue === undefined || props.modelValue === null
      ? 0
      : Number(props.modelValue)
  const base = Number.isFinite(currentNum) ? currentNum : 0
  const precision = (String(validStep).split('.')[1] || '').length
  let next = Number((base + direction * validStep).toFixed(Math.max(precision, 4)))
  if (props.min !== undefined && props.min !== '' && Number.isFinite(Number(props.min))) {
    next = Math.max(Number(props.min), next)
  }
  if (props.max !== undefined && props.max !== '' && Number.isFinite(Number(props.max))) {
    next = Math.min(Number(props.max), next)
  }
  emit('update:modelValue', next)
  emit('change', next)
}

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  const val = props.type === 'number' ? (target.value === '' ? '' : Number(target.value)) : target.value
  emit('update:modelValue', val)
}

function onChange(event: Event) {
  const target = event.target as HTMLInputElement
  const val = props.type === 'number' ? (target.value === '' ? '' : Number(target.value)) : target.value
  emit('change', val)
}

function onKeyDown(event: KeyboardEvent) {
  if (props.disabled || props.type !== 'number') return
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    stepNumber(1)
  } else if (event.key === 'ArrowDown') {
    event.preventDefault()
    stepNumber(-1)
  }
}

function onClear() {
  emit('update:modelValue', '')
  emit('change', '')
  emit('clear')
}
</script>

<template>
  <div class="group/input relative flex w-full items-center">
    <input
      :type="props.type"
      :value="props.modelValue"
      :placeholder="props.placeholder"
      :disabled="props.disabled"
      :min="props.min"
      :max="props.max"
      :step="props.step"
      :class="
        cn(
          'flex h-8 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
          props.type === 'number'
            ? '[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none pr-6'
            : '',
          showClearButton ? 'pr-7' : '',
          props.class
        )
      "
      @input="onInput"
      @keydown="onKeyDown"
      @change="onChange"
    />
    <!-- Theme-adaptive custom spin buttons for number inputs (prevents white background in dark mode) -->
    <div
      v-if="props.type === 'number'"
      class="
        absolute right-[1px] top-[1px] bottom-[1px] flex w-5 flex-col overflow-hidden rounded-r-[5px]
        border-l border-input bg-muted/40
      "
    >
      <button
        type="button"
        tabindex="-1"
        :disabled="props.disabled"
        aria-label="增加数值"
        class="
          flex flex-1 items-center justify-center text-muted-foreground transition-colors
          hover:bg-accent hover:text-foreground active:bg-accent/80 disabled:pointer-events-none
          cursor-pointer
        "
        @click.stop="stepNumber(1)"
      >
        <ChevronUp class="h-2.5 w-2.5" />
      </button>
      <button
        type="button"
        tabindex="-1"
        :disabled="props.disabled"
        aria-label="减少数值"
        class="
          flex flex-1 items-center justify-center border-t border-input/70 text-muted-foreground
          transition-colors hover:bg-accent hover:text-foreground active:bg-accent/80
          disabled:pointer-events-none cursor-pointer
        "
        @click.stop="stepNumber(-1)"
      >
        <ChevronDown class="h-2.5 w-2.5" />
      </button>
    </div>
    <button
      v-if="showClearButton"
      type="button"
      tabindex="-1"
      title="清除内容"
      class="absolute right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground opacity-0 transition-all hover:bg-muted hover:text-foreground group-hover/input:opacity-100 focus:opacity-100"
      @click.stop="onClear"
    >
      <X class="h-3 w-3" />
    </button>
  </div>
</template>
