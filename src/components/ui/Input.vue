<script setup lang="ts">
import { computed } from 'vue'
import { X } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

export interface InputProps {
  modelValue?: string | number
  type?: string
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  min?: number | string
  max?: number | string
  step?: number | string
  class?: string
}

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
          'flex h-8 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
          showClearButton ? 'pr-7' : '',
          props.class
        )
      "
      @input="onInput"
      @change="onChange"
    />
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
