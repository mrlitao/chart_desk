<script setup lang="ts">
import { computed } from 'vue'
import type { ControlOptionValue, EChartsOptionRecord, TabsElementConfig } from '@/types/schema'
import { resolveControlTheme } from '@/core/elements/controlTheme'

const props = withDefaults(
  defineProps<{
    config: TabsElementConfig
    globalOption?: EChartsOptionRecord
    globalFontFamily?: string
    interactive?: boolean
  }>(),
  {
    interactive: true,
    globalFontFamily: ''
  }
)

const emit = defineEmits<{
  (e: 'update:value', value: ControlOptionValue): void
}>()

const theme = computed(() =>
  resolveControlTheme(props.config, props.globalOption, props.globalFontFamily)
)

function selectTab(val: ControlOptionValue) {
  if (!props.interactive || props.config.value === val) return
  emit('update:value', val)
}
</script>

<template>
  <div
    role="tablist"
    class="inline-flex h-full w-full items-center gap-1 overflow-x-auto p-1"
    :class="props.interactive ? '' : 'pointer-events-none select-none'"
    :style="{
      color: theme.mutedTextColor,
      fontFamily: theme.fontFamily,
      fontSize: `${props.config.fontSize ?? 13}px`
    }"
  >
    <button
      v-for="opt in props.config.options"
      :key="`${typeof opt.value}:${String(opt.value)}`"
      type="button"
      role="tab"
      :aria-selected="props.config.value === opt.value"
      class="inline-flex h-full flex-1 items-center justify-center whitespace-nowrap rounded px-2.5 font-medium transition-all"
      :class="props.interactive ? 'cursor-pointer' : ''"
      :style="
        props.config.value === opt.value
          ? {
              backgroundColor: theme.accentColor,
              color: theme.accentForeground,
              fontWeight: '600',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.18)'
            }
          : {
              color: theme.mutedTextColor
            }
      "
      @click.stop="selectTab(opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>
