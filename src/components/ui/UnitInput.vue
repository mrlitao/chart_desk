<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { ChevronUp, ChevronDown } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import { SIZE_UNIT_OPTIONS } from '@/libs/options'
import { stepClampedNumber } from '@/utils/unit'
import type { UnitInputProps } from './types'

const props = withDefaults(defineProps<UnitInputProps>(), {
  modelValue: 0,
  unit: 'px',
  unitOptions: () => SIZE_UNIT_OPTIONS,
  lazy: true,
  placeholder: '',
  disabled: false,
  class: ''
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
  (e: 'update:unit', value: string): void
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

function stepNumber(direction: 1 | -1) {
  if (props.disabled) return
  const base = props.lazy ? draftValue.value : props.modelValue
  const next = stepClampedNumber(base, direction, props.step, props.min, props.max)
  draftValue.value = String(next)
  if (Number(props.modelValue) === next) return
  emit('update:modelValue', next)
  emit('change')
}

function commitValue(rawInput: string, target?: HTMLInputElement) {
  const raw = rawInput.trim()
  const minNum = props.min !== undefined && props.min !== '' ? Number(props.min) : undefined
  const maxNum = props.max !== undefined && props.max !== '' ? Number(props.max) : undefined

  if (raw === '') {
    let fallback = minNum !== undefined && Number.isFinite(minNum) ? Math.max(0, minNum) : 0
    if (maxNum !== undefined && Number.isFinite(maxNum)) {
      fallback = Math.min(maxNum, fallback)
    }
    draftValue.value = String(fallback)
    if (target) target.value = String(fallback)
    if (Number(props.modelValue) !== fallback) {
      emit('update:modelValue', fallback)
      emit('change')
    }
    return
  }

  let val = Number(raw)
  if (!Number.isFinite(val)) {
    const reverted = String(props.modelValue ?? 0)
    draftValue.value = reverted
    if (target) target.value = reverted
    return
  }
  if (minNum !== undefined && Number.isFinite(minNum) && val < minNum) {
    val = minNum
  }
  if (maxNum !== undefined && Number.isFinite(maxNum) && val > maxNum) {
    val = maxNum
  }
  draftValue.value = String(val)
  if (target) target.value = String(val)
  if (Number(props.modelValue) !== val) {
    emit('update:modelValue', val)
    emit('change')
    nextTick(() => {
      draftValue.value = String(props.modelValue ?? 0)
    })
  }
}

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  draftValue.value = target.value
  if (props.lazy) return
  const raw = target.value.trim()
  if (raw === '' || raw === '-' || raw === '.' || raw === '-.') return
  const num = Number(raw)
  if (Number.isFinite(num)) {
    emit('update:modelValue', num)
    emit('change')
  }
}

function onChange(event: Event) {
  if (!props.lazy) return
  const target = event.target as HTMLInputElement
  commitValue(target.value, target)
}

function onUnitChange(event: Event) {
  const target = event.target as HTMLSelectElement
  emit('update:unit', target.value)
  emit('change')
}

function onKeyDown(event: KeyboardEvent) {
  if (props.disabled) return
  if (event.key === 'Enter' && props.lazy && !event.isComposing) {
    const target = event.target as HTMLInputElement
    commitValue(target.value, target)
    return
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    stepNumber(1)
  } else if (event.key === 'ArrowDown') {
    event.preventDefault()
    stepNumber(-1)
  }
}

function onBlur(event: Event) {
  const target = event.target as HTMLInputElement
  commitValue(target.value, target)
}
</script>

<template>
  <div
    :class="
      cn(
        'flex h-8 w-full items-center overflow-hidden rounded-md border border-input bg-background shadow-sm transition-colors focus-within:ring-1 focus-within:ring-ring',
        props.disabled ? 'cursor-not-allowed opacity-50' : '',
        props.class
      )
    "
  >
    <input
      type="number"
      :value="displayValue"
      :min="props.min"
      :max="props.max"
      :step="props.step"
      :placeholder="props.placeholder"
      :disabled="props.disabled"
      class="h-full min-w-0 flex-1 bg-transparent px-2 text-sm text-foreground outline-none placeholder:text-muted-foreground [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      @input="onInput"
      @change="onChange"
      @keydown="onKeyDown"
      @blur="onBlur"
    />
    <!-- Multi-unit selector only shown when 2+ units are selectable -->
    <select
      v-if="props.unitOptions.length > 1"
      aria-label="选择单位"
      :value="props.unit"
      :disabled="props.disabled"
      class="h-full shrink-0 cursor-pointer border-l border-input bg-muted/40 px-1 text-xs font-mono text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground disabled:cursor-default"
      @change="onUnitChange"
    >
      <option
        v-for="opt in props.unitOptions"
        :key="String(opt.value)"
        :value="opt.value"
        class="bg-popover text-popover-foreground"
      >
        {{ opt.label }}
      </option>
    </select>
    <!-- Theme-adaptive custom spin buttons -->
    <div class="flex h-full w-4.5 shrink-0 flex-col border-l border-input bg-muted/30">
      <button
        type="button"
        tabindex="-1"
        :disabled="props.disabled"
        aria-label="增加数值"
        class="flex flex-1 items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground active:bg-accent/80 disabled:pointer-events-none cursor-pointer"
        @click.stop="stepNumber(1)"
      >
        <ChevronUp class="h-2.5 w-2.5" />
      </button>
      <button
        type="button"
        tabindex="-1"
        :disabled="props.disabled"
        aria-label="减少数值"
        class="flex flex-1 items-center justify-center border-t border-input/70 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground active:bg-accent/80 disabled:pointer-events-none cursor-pointer"
        @click.stop="stepNumber(-1)"
      >
        <ChevronDown class="h-2.5 w-2.5" />
      </button>
    </div>
  </div>
</template>
