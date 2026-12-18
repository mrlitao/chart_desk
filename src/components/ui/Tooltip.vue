<script setup lang="ts">
import { ref, useSlots, watch, onBeforeUnmount } from 'vue'
import type { TooltipProps } from './types'

const props = withDefaults(defineProps<TooltipProps>(), {
  content: '',
  placement: 'top',
  maxWidth: '240px',
  disabled: false
})

const slots = useSlots()
const triggerRef = ref<HTMLElement | null>(null)
const visible = ref(false)
const coords = ref({ top: 0, left: 0 })
const effectivePlacement = ref<'top' | 'bottom' | 'left' | 'right'>(props.placement)

function showTooltip() {
  if (props.disabled) return
  if (!props.content && !slots.content) return
  if (!triggerRef.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const gap = 8

  let nextPlacement = props.placement
  if (nextPlacement === 'top' && rect.top < 56) {
    nextPlacement = 'bottom'
  } else if (nextPlacement === 'bottom' && window.innerHeight - rect.bottom < 56) {
    nextPlacement = 'top'
  }
  effectivePlacement.value = nextPlacement

  if (nextPlacement === 'right') {
    coords.value = {
      top: Math.max(16, Math.min(window.innerHeight - 16, rect.top + rect.height / 2)),
      left: Math.max(12, Math.min(window.innerWidth - 250, rect.right + gap))
    }
  } else if (nextPlacement === 'left') {
    coords.value = {
      top: Math.max(16, Math.min(window.innerHeight - 16, rect.top + rect.height / 2)),
      left: Math.max(12, rect.left - gap)
    }
  } else if (nextPlacement === 'bottom') {
    coords.value = {
      top: rect.bottom + gap,
      left: Math.max(80, Math.min(window.innerWidth - 80, rect.left + rect.width / 2))
    }
  } else {
    coords.value = {
      top: Math.max(12, rect.top - gap),
      left: Math.max(80, Math.min(window.innerWidth - 80, rect.left + rect.width / 2))
    }
  }
  visible.value = true
}

watch(
  () => props.disabled,
  (isDisabled) => {
    if (isDisabled && visible.value) visible.value = false
  }
)

function hideTooltip() {
  visible.value = false
}

onBeforeUnmount(() => {
  visible.value = false
})
</script>

<template>
  <div
    ref="triggerRef"
    class="inline-flex"
    @mouseenter="showTooltip"
    @mouseleave="hideTooltip"
    @focusin="showTooltip"
    @focusout="hideTooltip"
    @mousedown="hideTooltip"
    @dragstart="hideTooltip"
  >
    <slot />
    <Teleport to="body">
      <div
        v-if="visible"
        role="tooltip"
        class="pointer-events-none fixed z-[9999] rounded-md border border-[#22C55E]/40 bg-popover/95 px-2.5 py-1.5 text-xs text-popover-foreground shadow-lg dark:shadow-[0_4px_20px_rgba(0,0,0,0.55)] backdrop-blur-sm"
        :class="{
          '-translate-x-1/2 -translate-y-full': effectivePlacement === 'top',
          '-translate-x-1/2': effectivePlacement === 'bottom',
          '-translate-y-1/2': effectivePlacement === 'right',
          '-translate-x-full -translate-y-1/2': effectivePlacement === 'left'
        }"
        :style="{
          top: `${coords.top}px`,
          left: `${coords.left}px`,
          maxWidth: props.maxWidth
        }"
      >
        <slot name="content">{{ props.content }}</slot>
      </div>
    </Teleport>
  </div>
</template>
