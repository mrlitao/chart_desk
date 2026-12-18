<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'
import Badge from '@/components/ui/Badge.vue'
import CollapseTransition from '@/components/ui/CollapseTransition.vue'
import SvgIcon from '@/components/ui/SvgIcon.vue'
import type { OptionSectionProps } from './types'

const props = withDefaults(defineProps<OptionSectionProps>(), {
  badgeVariant: 'secondary',
  bodyClass: 'border-t border-border p-3 space-y-2.5 bg-card/50'
})

const emit = defineEmits<{
  (e: 'toggle'): void
}>()
</script>

<template>
  <div
    :data-option-group="props.groupKey"
    class="rounded-lg border border-border/80 bg-background shadow-xs overflow-hidden"
  >
    <button
      type="button"
      :aria-expanded="props.open"
      class="flex w-full items-center justify-between bg-muted/25 px-3 py-2.5 text-left text-sm font-semibold transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer"
      @click="emit('toggle')"
    >
      <div class="flex items-center gap-1.5 min-w-0">
        <span
          class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-muted/70 text-muted-foreground transition-transform duration-200"
          :class="props.open ? 'rotate-90 bg-[#22C55E]/15 text-[#22C55E]' : ''"
        >
          <SvgIcon :icon="ChevronRight" class="text-sm" />
        </span>
        <slot name="icon" />
        <span
          class="truncate transition-colors"
          :class="props.open ? 'text-emerald-600 dark:text-emerald-400' : 'text-foreground'"
        >
          {{ props.title }}
        </span>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <slot name="header-extra" />
        <Badge v-if="props.badge" :variant="props.badgeVariant">{{ props.badge }}</Badge>
      </div>
    </button>

    <CollapseTransition>
      <div v-if="props.open" :class="props.bodyClass">
        <slot />
      </div>
    </CollapseTransition>
  </div>
</template>
