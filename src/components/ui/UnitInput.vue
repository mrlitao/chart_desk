<script setup lang="ts">
import { cn } from '@/lib/utils'
import { SIZE_UNIT_OPTIONS, type SelectOption } from '@/libs/options'

export interface UnitInputProps {
  modelValue?: number | string
  unit?: string
  unitOptions?: SelectOption[]
  min?: number | string
  max?: number | string
  step?: number | string
  placeholder?: string
  disabled?: boolean
  class?: string
}

const props = withDefaults(defineProps<UnitInputProps>(), {
  modelValue: 0,
  unit: 'px',
  unitOptions: () => SIZE_UNIT_OPTIONS,
  placeholder: '',
  disabled: false,
  class: ''
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
  (e: 'update:unit', value: string): void
  (e: 'change'): void
}>()

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  const raw = target.value.trim()
  const num = raw === '' ? 0 : Number(raw)
  if (!Number.isNaN(num)) {
    emit('update:modelValue', num)
    emit('change')
  }
}

function onUnitChange(event: Event) {
  const target = event.target as HTMLSelectElement
  emit('update:unit', target.value)
  emit('change')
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
      :value="props.modelValue"
      :min="props.min"
      :max="props.max"
      :step="props.step"
      :placeholder="props.placeholder"
      :disabled="props.disabled"
      class="h-full min-w-0 flex-1 bg-transparent px-2.5 text-sm outline-none placeholder:text-muted-foreground"
      @input="onInput"
    />
    <select
      :value="props.unit"
      :disabled="props.disabled || props.unitOptions.length <= 1"
      class="h-full shrink-0 cursor-pointer border-l border-input bg-muted/40 px-1.5 text-xs font-mono text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground disabled:cursor-default"
      @change="onUnitChange"
    >
      <option v-for="opt in props.unitOptions" :key="String(opt.value)" :value="opt.value">
        {{ opt.label }}
      </option>
    </select>
  </div>
</template>
