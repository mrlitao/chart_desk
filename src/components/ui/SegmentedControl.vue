<script setup lang="ts">
import { cn } from '@/lib/utils'
import { sanitizeSvgMarkup } from '@/utils/svg'
import SvgIcon from './SvgIcon.vue'
import type { SegmentedControlProps } from './types'

const props = withDefaults(defineProps<SegmentedControlProps>(), {
  size: 'sm',
  block: true
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'change', value: string | number): void
}>()

function selectOption(val: string | number) {
  if (String(props.modelValue) === String(val)) return
  emit('update:modelValue', val)
  emit('change', val)
}
</script>

<template>
  <div
    role="radiogroup"
    :class="
      cn(
        'inline-flex min-w-0 items-center gap-0.5 overflow-hidden rounded-md border border-border bg-muted/40 p-0.5',
        props.block ? 'flex w-full' : '',
        props.class
      )
    "
  >
    <button
      v-for="opt in props.options"
      :key="String(opt.value)"
      type="button"
      role="radio"
      :aria-checked="String(props.modelValue) === String(opt.value)"
      :title="opt.title || opt.label || String(opt.value)"
      class="inline-flex min-w-0 items-center justify-center gap-0.5 rounded transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer"
      :class="[
        props.block ? 'flex-1 px-0.5' : 'px-2',
        props.size === 'xs' ? 'h-6 text-[11px]' : 'h-7 text-xs',
        String(props.modelValue) === String(opt.value)
          ? 'bg-[#22C55E]/20 text-[#22C55E] border border-[#22C55E]/40 font-semibold shadow-2xs'
          : 'text-muted-foreground hover:text-foreground hover:bg-background/60 border border-transparent'
      ]"
      @click="selectOption(opt.value)"
    >
      <SvgIcon v-if="opt.icon" :icon="opt.icon" class="text-sm shrink-0" />
      <span
        v-else-if="opt.svg"
        class="inline-flex items-center justify-center shrink-0"
        v-html="sanitizeSvgMarkup(opt.svg)"
      />
      <span v-if="opt.label" class="whitespace-nowrap leading-none">{{ opt.label }}</span>
    </button>
  </div>
</template>
