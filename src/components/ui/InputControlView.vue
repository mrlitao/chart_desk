<script setup lang="ts">
import { computed, ref, watch } from 'vue'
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

const draftValue = ref<string>(String(props.config.value ?? ''))

watch(
  () => props.config.value,
  (val) => {
    const next = val === undefined || val === null ? '' : String(val)
    if (draftValue.value !== next) {
      draftValue.value = next
    }
  }
)

function onInput(event: Event) {
  if (!props.interactive) return
  draftValue.value = (event.target as HTMLInputElement).value
}

function commitValue() {
  if (!props.interactive) return
  const raw = draftValue.value
  if (props.config.inputType === 'number') {
    if (raw.trim() === '' || raw === '-' || raw === '.') {
      draftValue.value = '0'
      if (props.config.value !== 0) {
        emit('update:value', 0)
      }
      return
    }
    const n = Number(raw)
    if (Number.isFinite(n)) {
      if (props.config.value !== n) {
        emit('update:value', n)
      }
    } else {
      draftValue.value = String(props.config.value ?? 0)
    }
    return
  }

  if (props.config.value !== raw) {
    emit('update:value', raw)
  }
}

function onKeydownEnter(event: KeyboardEvent) {
  if (!props.interactive || event.isComposing) return
  commitValue()
}

function clearValue() {
  if (!props.interactive) return
  const fallback = props.config.inputType === 'number' ? 0 : ''
  draftValue.value = String(fallback)
  if (props.config.value !== fallback) {
    emit('update:value', fallback)
  }
}

const hasClearableText = computed(() => {
  if (!props.interactive || props.config.inputType === 'number') return false
  return draftValue.value.length > 0
})
</script>

<template>
  <div class="group/ctrl relative flex h-full w-full items-center">
    <input
      :type="props.config.inputType === 'number' ? 'number' : 'text'"
      :value="draftValue"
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
      @change="commitValue"
      @blur="commitValue"
      @keydown.enter="onKeydownEnter"
      @mousedown.stop
      @click.stop
    />
    <button
      v-if="hasClearableText"
      type="button"
      tabindex="-1"
      title="清空"
      aria-label="清空"
      class="absolute right-2 inline-flex h-4 w-4 items-center justify-center rounded-full opacity-0 transition-opacity group-hover/ctrl:opacity-75 hover:!opacity-100 cursor-pointer"
      :style="{ color: theme.mutedTextColor }"
      @mousedown.prevent.stop
      @click.stop="clearValue"
    >
      <X class="h-3 w-3" />
    </button>
  </div>
</template>
