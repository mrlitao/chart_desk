<script setup lang="ts">
import { cn } from '@/lib/utils'
import type { TabsProps } from './types'

const props = defineProps<TabsProps>()
const emit = defineEmits<{
  (e: 'update:modelValue', key: string): void
}>()
</script>

<template>
  <div :class="cn('flex flex-col', props.class)">
    <div role="tablist" class="inline-flex h-9 items-center justify-start rounded-md bg-muted p-1 text-muted-foreground">
      <button
        v-for="tab in props.tabs"
        :key="tab.key"
        type="button"
        role="tab"
        :aria-selected="props.modelValue === tab.key"
        :class="
          cn(
            'inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-sm px-2.5 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer',
            props.modelValue === tab.key
              ? 'bg-background text-foreground shadow-sm'
              : 'hover:text-foreground/80'
          )
        "
        @click="props.modelValue !== tab.key && emit('update:modelValue', tab.key)"
      >
        <span class="truncate">{{ tab.label }}</span>
        <span
          v-if="tab.badge !== undefined"
          class="ml-0.5 rounded-full bg-primary/15 px-1.5 py-0 text-xs text-primary"
        >
          {{ tab.badge }}
        </span>
      </button>
    </div>
  </div>
</template>
