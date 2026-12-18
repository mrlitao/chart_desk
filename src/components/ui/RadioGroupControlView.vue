<script setup lang="ts">
import { computed } from 'vue'
import type { ControlOptionValue, EChartsOptionRecord, RadioGroupElementConfig } from '@/types/schema'
import { resolveControlTheme } from '@/core/elements/controlTheme'

const props = withDefaults(
  defineProps<{
    config: RadioGroupElementConfig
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

function selectOption(val: ControlOptionValue) {
  if (!props.interactive || props.config.value === val) return
  emit('update:value', val)
}
</script>

<template>
  <div
    role="radiogroup"
    class="flex h-full w-full gap-3 px-3 py-1.5"
    :class="[
      props.config.direction === 'vertical'
        ? 'flex-col items-start justify-center gap-2 overflow-y-auto'
        : 'flex-row flex-wrap items-center',
      props.interactive ? '' : 'pointer-events-none select-none'
    ]"
    :style="{
      color: theme.textColor,
      fontFamily: theme.fontFamily,
      fontSize: `${props.config.fontSize ?? 13}px`
    }"
  >
    <span
      v-if="props.config.options.length === 0"
      class="text-xs opacity-60"
    >
      暂无选项
    </span>
    <button
      v-for="(opt, idx) in props.config.options"
      :key="`${idx}:${typeof opt.value}:${String(opt.value)}`"
      type="button"
      role="radio"
      :aria-checked="props.config.value === opt.value"
      :tabindex="props.interactive ? 0 : -1"
      class="inline-flex items-center gap-2 rounded px-1 py-0.5 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      :class="props.interactive ? 'cursor-pointer' : ''"
      @click.stop="selectOption(opt.value)"
    >
      <span
        class="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors"
        :style="{
          borderColor: props.config.value === opt.value ? theme.accentColor : theme.mutedTextColor
        }"
      >
        <span
          v-if="props.config.value === opt.value"
          class="h-2 w-2 rounded-full"
          :style="{ backgroundColor: theme.accentColor }"
        />
      </span>
      <span class="whitespace-nowrap">{{ opt.label }}</span>
    </button>
  </div>
</template>
