<script setup lang="ts">
import { computed, ref } from 'vue'
import { onClickOutside, onKeyStroke } from '@vueuse/core'
import { ChevronDown } from 'lucide-vue-next'
import type { DropdownMenuProps } from './types'

const props = withDefaults(defineProps<DropdownMenuProps>(), { label: '', align: 'right' })
const emit = defineEmits<{ (e: 'select', key: string): void }>()

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)
onClickOutside(rootRef, () => (open.value = false))
onKeyStroke('Escape', () => {
  if (open.value) open.value = false
})

const visibleItems = computed(() => props.items.filter((i) => !i.hidden))

function pick(key: string) {
  open.value = false
  emit('select', key)
}
</script>

<template>
  <div ref="rootRef" class="relative inline-flex">
    <button
      type="button"
      aria-haspopup="menu"
      :aria-expanded="open"
      class="inline-flex h-8 w-8 items-center justify-center rounded-r-md border-l border-black/20 bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
      :title="props.label || '更多操作'"
      @click="open = !open"
    >
      <ChevronDown class="h-4 w-4" />
    </button>
    <div
      v-if="open"
      role="menu"
      class="absolute top-full z-50 mt-1.5 min-w-[190px] rounded-lg border border-[#22C55E]/30 bg-popover p-1.5 text-sm text-popover-foreground shadow-xl"
      :class="props.align === 'right' ? 'right-0' : 'left-0'"
    >
      <template v-for="item in visibleItems" :key="item.key">
        <div v-if="item.divider" class="my-1 border-t border-border" />
        <button
          type="button"
          role="menuitem"
          class="flex w-full items-center gap-2 rounded px-2.5 py-1.5 text-left transition-colors cursor-pointer"
          :class="
            item.danger
              ? 'text-destructive hover:bg-destructive/15'
              : 'hover:bg-accent hover:text-accent-foreground'
          "
          @click="pick(item.key)"
        >
          <component
            :is="item.icon"
            v-if="item.icon"
            class="h-4 w-4"
            :class="item.danger ? 'text-destructive' : 'text-[#22C55E]'"
          />
          <span>{{ item.label }}</span>
        </button>
      </template>
    </div>
  </div>
</template>
