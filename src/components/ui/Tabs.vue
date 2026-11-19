<script setup lang="ts">
import { cn } from '@/lib/utils'

export interface TabItem {
  key: string
  label: string
  badge?: string | number
}

interface Props {
  modelValue: string
  tabs: TabItem[]
  class?: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'update:modelValue', key: string): void
}>()
</script>

<template>
  <div :class="cn('flex flex-col', props.class)">
    <div class="inline-flex h-9 items-center justify-start rounded-md bg-muted p-1 text-muted-foreground">
      <button
        v-for="tab in props.tabs"
        :key="tab.key"
        type="button"
        :class="
          cn(
            'inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-sm px-2.5 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none',
            props.modelValue === tab.key
              ? 'bg-background text-foreground shadow-sm'
              : 'hover:text-foreground/80'
          )
        "
        @click="emit('update:modelValue', tab.key)"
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
