<script setup lang="ts">
import { computed } from 'vue'
import type { ControlOptionValue, EChartsOptionRecord, ToggleGroupElementConfig } from '@/types/schema'
import { resolveControlTheme } from '@/core/elements/controlTheme'

const props = withDefaults(
  defineProps<{
    config: ToggleGroupElementConfig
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
  (e: 'update:value', value: ControlOptionValue[]): void
}>()

const theme = computed(() =>
  resolveControlTheme(props.config, props.globalOption, props.globalFontFamily)
)

const selectedSet = computed(() => new Set(Array.isArray(props.config.value) ? props.config.value : []))

function toggleValue(val: ControlOptionValue) {
  if (!props.interactive) return
  const next = new Set(selectedSet.value)
  if (next.has(val)) {
    next.delete(val)
  } else {
    next.add(val)
  }
  emit('update:value', Array.from(next))
}
</script>

<template>
  <div
    role="group"
    class="inline-flex h-full w-full items-center gap-1.5 overflow-x-auto p-1"
    :class="props.interactive ? '' : 'pointer-events-none select-none'"
    :style="{
      color: theme.textColor,
      fontFamily: theme.fontFamily,
      fontSize: `${props.config.fontSize ?? 13}px`
    }"
  >
    <span
      v-if="props.config.options.length === 0"
      class="mx-auto text-xs opacity-60"
    >
      暂无选项
    </span>
    <button
      v-for="(opt, idx) in props.config.options"
      :key="`${idx}:${typeof opt.value}:${String(opt.value)}`"
      type="button"
      :aria-pressed="selectedSet.has(opt.value)"
      :tabindex="props.interactive ? 0 : -1"
      class="inline-flex h-full flex-1 items-center justify-center whitespace-nowrap rounded-md px-2.5 font-medium transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      :class="props.interactive ? 'cursor-pointer' : ''"
      :style="
        selectedSet.has(opt.value)
          ? {
              backgroundColor: theme.accentSoftBg,
              color: theme.accentColor,
              border: `1px solid ${theme.accentColor}`,
              fontWeight: '600'
            }
          : {
              color: theme.mutedTextColor,
              border:
                props.config.variant === 'outline'
                  ? `1px solid ${theme.borderColor}`
                  : '1px solid transparent'
            }
      "
      @click.stop="toggleValue(opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>
