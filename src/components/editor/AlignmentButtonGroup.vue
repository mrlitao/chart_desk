<script setup lang="ts">
import { computed } from 'vue'
import {
  AlignLeft,
  AlignCenterVertical,
  AlignRight,
  AlignStartVertical,
  AlignCenterHorizontal,
  AlignEndVertical,
  AlignHorizontalSpaceAround,
  AlignVerticalSpaceAround,
  StretchHorizontal,
  StretchVertical
} from 'lucide-vue-next'
import type {
  AlignDirection,
  DistributeDirection,
  MatchSizeDirection
} from '@/types/schema'
import Tooltip from '@/components/ui/Tooltip.vue'
import type { AlignmentButtonGroupProps } from './types'

const props = withDefaults(defineProps<AlignmentButtonGroupProps>(), {
  showDistribute: false,
  showMatchSize: false,
  canDistribute: true,
  tooltipPlacement: 'top'
})

const emit = defineEmits<{
  (e: 'align', direction: AlignDirection): void
  (e: 'distribute', direction: DistributeDirection): void
  (e: 'matchSize', direction: MatchSizeDirection): void
}>()

const prefix = computed(() => (props.mode === 'canvas' ? '相对图纸' : ''))

const alignButtons = computed<
  Array<{
    direction: AlignDirection
    title: string
    icon: any
  }>
>(() => [
  { direction: 'left', title: `${prefix.value}左对齐`, icon: AlignLeft },
  { direction: 'center-horizontal', title: `${prefix.value}水平居中`, icon: AlignCenterVertical },
  { direction: 'right', title: `${prefix.value}右对齐`, icon: AlignRight },
  { direction: 'top', title: `${prefix.value}顶对齐`, icon: AlignStartVertical },
  { direction: 'center-vertical', title: `${prefix.value}垂直居中`, icon: AlignCenterHorizontal },
  { direction: 'bottom', title: `${prefix.value}底对齐`, icon: AlignEndVertical }
])
</script>

<template>
  <div class="inline-flex flex-wrap items-center gap-2">
    <!-- 6-button alignment group -->
    <div
      class="inline-flex items-center rounded-md border border-border bg-background divide-x divide-border overflow-hidden"
    >
      <Tooltip
        v-for="btn in alignButtons"
        :key="btn.direction"
        :content="btn.title"
        :placement="props.tooltipPlacement"
      >
        <button
          type="button"
          class="inline-flex h-7 w-7 items-center justify-center text-foreground/85 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors cursor-pointer"
          :aria-label="btn.title"
          @click="emit('align', btn.direction)"
        >
          <component :is="btn.icon" class="h-3.5 w-3.5" />
        </button>
      </Tooltip>
    </div>

    <!-- 2-button distribute group -->
    <div
      v-if="props.showDistribute"
      class="inline-flex items-center rounded-md border border-border bg-background divide-x divide-border overflow-hidden"
    >
      <Tooltip content="水平等间距分布" :placement="props.tooltipPlacement">
        <button
          type="button"
          :disabled="!props.canDistribute"
          class="inline-flex h-7 w-7 items-center justify-center text-foreground/85 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
          aria-label="水平等间距分布"
          @click="emit('distribute', 'horizontal')"
        >
          <AlignHorizontalSpaceAround class="h-3.5 w-3.5" />
        </button>
      </Tooltip>
      <Tooltip content="垂直等间距分布" :placement="props.tooltipPlacement">
        <button
          type="button"
          :disabled="!props.canDistribute"
          class="inline-flex h-7 w-7 items-center justify-center text-foreground/85 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
          aria-label="垂直等间距分布"
          @click="emit('distribute', 'vertical')"
        >
          <AlignVerticalSpaceAround class="h-3.5 w-3.5" />
        </button>
      </Tooltip>
    </div>

    <!-- 2-button match size group -->
    <div
      v-if="props.showMatchSize"
      class="inline-flex items-center rounded-md border border-border bg-background divide-x divide-border overflow-hidden"
    >
      <Tooltip content="等宽同步" :placement="props.tooltipPlacement">
        <button
          type="button"
          class="inline-flex h-7 w-7 items-center justify-center text-foreground/85 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors cursor-pointer"
          aria-label="等宽同步"
          @click="emit('matchSize', 'width')"
        >
          <StretchHorizontal class="h-3.5 w-3.5" />
        </button>
      </Tooltip>
      <Tooltip content="等高同步" :placement="props.tooltipPlacement">
        <button
          type="button"
          class="inline-flex h-7 w-7 items-center justify-center text-foreground/85 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring transition-colors cursor-pointer"
          aria-label="等高同步"
          @click="emit('matchSize', 'height')"
        >
          <StretchVertical class="h-3.5 w-3.5" />
        </button>
      </Tooltip>
    </div>
  </div>
</template>
