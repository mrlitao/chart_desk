<script setup lang="ts">
import { computed } from 'vue'
import { X } from 'lucide-vue-next'
import type { EChartsOptionRecord, InputElementConfig } from '@/types/schema'
import { resolveControlTheme } from '@/core/elements/controlTheme'

const props = withDefaults(
  defineProps<{
    config: InputElementConfig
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
  (e: 'update:value', value: string | number): void
}>()

const theme = computed(() =>
  resolveControlTheme(props.config, props.globalOption, props.globalFontFamily)
)

function onInput(event: Event) {
  if (!props.interactive) return
  const raw = (event.target as HTMLInputElement).value
  if (props.config.inputType === 'number') {
    if (raw === '' || raw === '-' || raw === '.') {
      return
    }
    const n = Number(raw)
    if (Number.isFinite(n)) {
      emit('update:value', n)
    }
  } else {
    emit('update:value', raw)
  }
}

function onBlur(event: FocusEvent) {
  if (!props.interactive || props.config.inputType !== 'number') return
  const raw = (event.target as HTMLInputElement).value
  if (raw === '' || raw === '-' || raw === '.') {
    emit('update:value', 0)
  }
}

function clearValue() {
  if (!props.interactive) return
  emit('update:value', props.config.inputType === 'number' ? 0 : '')
}

const hasClearableText = computed(() => {
  if (!props.interactive || props.config.inputType === 'number') return false
  return String(props.config.value ?? '').length > 0
})
</script>

<template>
  <div class="group/ctrl relative flex h-full w-full items-center">
    <input
      :type="props.config.inputType === 'number' ? 'number' : 'text'"
      :value="props.config.value ?? ''"
      :placeholder="props.config.placeholder"
      :tabindex="props.interactive ? 0 : -1"
      class="h-full w-full border-0 bg-transparent px-3 py-1.5 outline-none transition-colors placeholder:opacity-55"
      :class="[
        props.interactive ? '' : 'pointer-events-none select-none',
        hasClearableText ? 'pr-7' : ''
      ]"
      :style="{
        color: theme.textColor,
        fontFamily: theme.fontFamily,
        fontSize: `${props.config.fontSize ?? 13}px`
      }"
      @input="onInput"
      @blur="onBlur"
      @mousedown.stop
      @click.stop
    />
    <button
      v-if="hasClearableText"
      type="button"
      tabindex="-1"
      title="清空"
      class="absolute right-2 inline-flex h-4 w-4 items-center justify-center rounded-full opacity-0 transition-opacity group-hover/ctrl:opacity-75 hover:!opacity-100 cursor-pointer"
      :style="{ color: theme.mutedTextColor }"
      @mousedown.stop
      @click.stop="clearValue"
    >
      <X class="h-3 w-3" />
    </button>
  </div>
</template>
