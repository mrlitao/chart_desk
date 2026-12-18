<script setup lang="ts">
import { computed } from 'vue'
import { X } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import type { SelectProps } from './types'

const props = withDefaults(defineProps<SelectProps>(), {
  modelValue: '',
  placeholder: '请选择...',
  disabled: false,
  clearable: false,
  class: ''
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
  (e: 'clear'): void
}>()

const hasValue = computed(() => {
  return props.modelValue !== '' && props.modelValue !== undefined && props.modelValue !== null
})

const hasEmptyOption = computed(() => props.options.some((opt) => String(opt.value) === ''))

function onChange(event: Event) {
  const target = event.target as HTMLSelectElement
  emit('update:modelValue', target.value)
  emit('change', target.value)
}

function onClear() {
  emit('update:modelValue', '')
  emit('change', '')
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
          'block h-8 w-full truncate whitespace-nowrap rounded-md border border-input bg-background px-2 py-1 text-sm text-foreground shadow-sm ring-offset-background focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
          props.clearable && hasValue && !props.disabled ? 'pr-7' : '',
          props.class
        )
      "
      @change="onChange"
    >
      <option v-if="props.placeholder && !hasEmptyOption" value="" disabled class="bg-popover text-muted-foreground">{{ props.placeholder }}</option>
      <option v-for="(opt, idx) in props.options" :key="`${idx}:${String(opt.value)}`" :value="opt.value" class="bg-popover text-popover-foreground">
        {{ opt.label }}
      </option>
    </select>
    <button
      v-if="props.clearable && hasValue && !props.disabled"
      type="button"
      tabindex="-1"
      title="清除已选项"
      aria-label="清除已选项"
      class="absolute right-6 inline-flex h-5 w-5 items-center justify-center rounded-full bg-background/90 text-muted-foreground opacity-0 transition-all hover:bg-muted hover:text-foreground group-hover/select:opacity-100 focus:opacity-100 cursor-pointer"
      @click.stop="onClear"
    >
      <X class="h-3 w-3" />
    </button>
  </div>
</template>
