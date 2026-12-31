<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { X, ChevronUp, ChevronDown } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import { stepClampedNumber } from '@/utils/unit'
import type { InputProps } from './types'

const props = withDefaults(defineProps<InputProps>(), {
  modelValue: '',
  type: 'text',
  placeholder: '',
  disabled: false,
  clearable: true,
  lazy: true,
  class: ''
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'change', value: string | number): void
  (e: 'blur', event: FocusEvent): void
  (e: 'clear'): void
}>()

const draftValue = ref<string | number>(props.modelValue ?? '')

watch(
  () => props.modelValue,
  (val) => {
    draftValue.value = val ?? ''
  }
)

const displayValue = computed(() => (props.lazy ? draftValue.value : props.modelValue ?? ''))

const hasValue = computed(() => {
  const cur = displayValue.value
  return cur !== '' && cur !== undefined && cur !== null
})

const showClearButton = computed(() => {
  return props.clearable && props.type !== 'number' && hasValue.value && !props.disabled
})

function stepNumber(direction: 1 | -1) {
  if (props.disabled) return
  const base = props.lazy ? draftValue.value : props.modelValue
  const next = stepClampedNumber(base, direction, props.step, props.min, props.max)
  draftValue.value = next
  if (props.modelValue !== '' && Number(props.modelValue) === next) return
  emit('update:modelValue', next)
  emit('change', next)
}

function parseInputValue(raw: string): string | number | null {
  if (props.type !== 'number') return raw
  if (raw === '') return ''
  const num = Number(raw)
  return Number.isFinite(num) ? num : null
}

function commitLazyValue(raw: string) {
  const val = parseInputValue(raw)
  if (val === null) {
    draftValue.value = props.modelValue ?? ''
    return
  }
  draftValue.value = val
  if (val !== props.modelValue) {
    emit('update:modelValue', val)
    emit('change', val)
    nextTick(() => {
      draftValue.value = props.modelValue ?? ''
    })
  }
}

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  if (props.lazy) {
    draftValue.value = target.value
    return
  }
  const val = parseInputValue(target.value)
  if (val === null) return
  draftValue.value = val
  emit('update:modelValue', val)
}

function onChange(event: Event) {
  const target = event.target as HTMLInputElement
  if (props.lazy) {
    commitLazyValue(target.value)
    return
  }
  const val = parseInputValue(target.value)
  if (val === null) return
  emit('change', val)
}

function onBlur(event: FocusEvent) {
  if (props.lazy) {
    const target = event.target as HTMLInputElement
    commitLazyValue(target.value)
  }
  emit('blur', event)
}

function onKeyDown(event: KeyboardEvent) {
  if (props.disabled) return
  if (event.key === 'Enter' && props.lazy && !event.isComposing) {
    const target = event.target as HTMLInputElement
    commitLazyValue(target.value)
    return
  }
  if (props.type !== 'number') return
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    stepNumber(1)
  } else if (event.key === 'ArrowDown') {
    event.preventDefault()
    stepNumber(-1)
  }
}

function onClear() {
  draftValue.value = ''
  emit('update:modelValue', '')
  emit('change', '')
  emit('clear')
}
</script>

<template>
  <div class="group/input relative flex w-full items-center">
    <input
      :type="props.type"
      :value="displayValue"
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
      @blur="onBlur"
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
      aria-label="清除内容"
      class="absolute right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground opacity-0 transition-all hover:bg-muted hover:text-foreground group-hover/input:opacity-100 focus:opacity-100 cursor-pointer"
      @click.stop="onClear"
    >
      <X class="h-3 w-3" />
    </button>
  </div>
</template>
