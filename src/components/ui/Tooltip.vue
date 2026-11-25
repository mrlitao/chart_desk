<script setup lang="ts">
import { ref, useSlots, onBeforeUnmount } from 'vue'

interface Props {
  content?: string
  placement?: 'top' | 'bottom' | 'left' | 'right'
  maxWidth?: string
}

const props = withDefaults(defineProps<Props>(), {
  content: '',
  placement: 'top',
  maxWidth: '240px'
})

const slots = useSlots()
const triggerRef = ref<HTMLElement | null>(null)
const visible = ref(false)
const coords = ref({ top: 0, left: 0 })

function showTooltip() {
  if (!props.content && !slots.content) return
  if (!triggerRef.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const gap = 8

  if (props.placement === 'right') {
    coords.value = {
      top: rect.top + rect.height / 2,
      left: Math.min(window.innerWidth - 250, rect.right + gap)
    }
  } else if (props.placement === 'left') {
    coords.value = {
      top: rect.top + rect.height / 2,
      left: Math.max(12, rect.left - gap)
    }
  } else if (props.placement === 'bottom') {
    coords.value = {
      top: rect.bottom + gap,
      left: Math.max(12, Math.min(window.innerWidth - 240, rect.left + rect.width / 2))
    }
  } else {
    coords.value = {
      top: Math.max(12, rect.top - gap),
      left: Math.max(12, Math.min(window.innerWidth - 240, rect.left + rect.width / 2))
    }
  }
  visible.value = true
}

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
    @mousedown="hideTooltip"
  >
    <slot />
    <Teleport to="body">
      <div
        v-if="visible"
        role="tooltip"
        class="pointer-events-none fixed z-[9999] rounded-md border border-[#22C55E]/40 bg-popover/95 px-2.5 py-1.5 text-xs text-popover-foreground shadow-[0_4px_20px_rgba(0,0,0,0.5)] backdrop-blur-sm"
        :class="{
          '-translate-x-1/2 -translate-y-full': props.placement === 'top',
          '-translate-x-1/2': props.placement === 'bottom',
          '-translate-y-1/2': props.placement === 'right',
          '-translate-x-full -translate-y-1/2': props.placement === 'left'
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
