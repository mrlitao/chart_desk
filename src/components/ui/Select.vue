<script setup lang="ts">
import { computed } from 'vue'
import { X } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import type { SelectOption } from '@/libs/options'

export type { SelectOption }

export interface SelectProps {
  modelValue?: string | number
  options: SelectOption[]
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  class?: string
}

const props = withDefaults(defineProps<SelectProps>(), {
  modelValue: '',
  placeholder: '请选择...',
  disabled: false,
  clearable: false,
  class: ''
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'clear'): void
}>()

const hasValue = computed(() => {
  return props.modelValue !== '' && props.modelValue !== undefined && props.modelValue !== null
})

function onChange(event: Event) {
  const target = event.target as HTMLSelectElement
  emit('update:modelValue', target.value)
}

function onClear() {
  emit('update:modelValue', '')
  emit('clear')
}
</script>

<template>
  <div class="group/select relative flex w-full items-center">
    <select
      :value="props.modelValue"
      :disabled="props.disabled"
      :class="
        cn(
          'block h-8 w-full truncate whitespace-nowrap rounded-md border border-input bg-background px-2 py-1 text-sm shadow-sm ring-offset-background focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
          props.clearable && hasValue && !props.disabled ? 'pr-7' : '',
          props.class
        )
      "
      @change="onChange"
    >
      <option v-if="props.placeholder" value="" disabled>{{ props.placeholder }}</option>
      <option v-for="opt in props.options" :key="String(opt.value)" :value="opt.value">
        {{ opt.label }}
      </option>
    </select>
    <button
      v-if="props.clearable && hasValue && !props.disabled"
      type="button"
      tabindex="-1"
      title="清除已选项"
      class="absolute right-6 inline-flex h-5 w-5 items-center justify-center rounded-full bg-background/90 text-muted-foreground opacity-0 transition-all hover:bg-muted hover:text-foreground group-hover/select:opacity-100 focus:opacity-100"
      @click.stop="onClear"
    >
      <X class="h-3 w-3" />
    </button>
  </div>
</template>
