<script setup lang="ts">
import type { BaseBoundControlConfig, ElementStyle } from '@/types/schema'
import { clampIntegerValue, parseIntegerInput } from '@/utils/numericInput'
import Input from '@/components/ui/Input.vue'
import Switch from '@/components/ui/Switch.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'

const props = withDefaults(
  defineProps<{
    config: BaseBoundControlConfig
    elementStyle: ElementStyle
    liveValueCode?: string
    ensureBorderOnCustom?: boolean
    showLiveValue?: boolean
  }>(),
  {
    liveValueCode: '',
    ensureBorderOnCustom: true,
    showLiveValue: true
  }
)

const emit = defineEmits<{
  (e: 'change'): void
}>()

function handleInheritThemeToggle(inherit: boolean) {
  props.config.inheritGlobalTheme = inherit
  if (!inherit) {
    if (props.ensureBorderOnCustom && (props.elementStyle.borderWidth ?? 0) <= 0) {
      props.elementStyle.borderWidth = 1
    }
    if (!props.elementStyle.borderColor || props.elementStyle.borderColor === 'transparent') {
      props.elementStyle.borderColor = '#334155'
    }
  }
  emit('change')
}

function handleFontSizeInput(raw: string | number) {
  if (raw === '' || !Number.isFinite(Number(raw))) return
  const res = parseIntegerInput(raw, 10, 36)
  props.config.fontSize = res.value
  if (res.valid) emit('change')
}

function normalizeFontSize(event?: Event | string | number) {
  const next = clampIntegerValue(props.config.fontSize, 10, 36, 13, event)
  if (props.config.fontSize !== next) {
    props.config.fontSize = next
    emit('change')
  }
}

function handleStyleIntInput(
  field: 'borderWidth' | 'borderRadius',
  raw: string | number,
  min: number,
  max: number
) {
  if (raw === '' || !Number.isFinite(Number(raw))) return
  const res = parseIntegerInput(raw, min, max)
  props.elementStyle[field] = res.value
  if (res.valid) emit('change')
}

function normalizeStyleIntField(
  field: 'borderWidth' | 'borderRadius',
  min: number,
  max: number,
  fallback: number,
  event?: Event | string | number
) {
  const next = clampIntegerValue(props.elementStyle[field], min, max, fallback, event)
  if (props.elementStyle[field] !== next) {
    props.elementStyle[field] = next
    emit('change')
  }
}
</script>

<template>
  <!-- 继承全局主题：独立一行，位于字号上方 -->
  <div class="flex items-center justify-between border-t border-border/70 pt-2.5">
    <label class="text-sm font-medium inspector-label">继承全局主题</label>
    <Switch
      :model-value="props.config.inheritGlobalTheme !== false"
      @update:model-value="handleInheritThemeToggle"
    />
  </div>

  <!-- 字号 + 文字颜色同行（非继承全局主题时展示文字颜色） -->
  <div class="grid grid-cols-2 gap-2.5 items-center">
    <div class="space-y-1">
      <label class="text-sm font-medium inspector-label">字号 (px)</label>
      <Input
        type="number"
        min="10"
        max="36"
        :model-value="props.config.fontSize ?? 13"
        @update:model-value="handleFontSizeInput"
        @change="normalizeFontSize()"
        @blur="normalizeFontSize($event)"
      />
    </div>
    <div v-if="props.config.inheritGlobalTheme === false" class="space-y-1">
      <label class="block text-sm font-medium inspector-label">文字颜色</label>
      <ColorPicker
        :model-value="props.config.textColor || '#e2e8f0'"
        @update:model-value="props.config.textColor = $event; emit('change')"
      />
    </div>
  </div>

  <!-- 非继承全局主题时：边框设置 -->
  <div
    v-if="props.config.inheritGlobalTheme === false"
    class="grid grid-cols-3 gap-2 border-t border-border/70 pt-2.5"
  >
    <div class="space-y-1">
      <label class="block text-sm font-medium inspector-label">边框颜色</label>
      <ColorPicker
        :model-value="props.elementStyle.borderColor || '#334155'"
        @update:model-value="props.elementStyle.borderColor = $event; emit('change')"
      />
    </div>
    <div class="space-y-1">
      <label class="text-sm font-medium inspector-label">边框宽 (px)</label>
      <Input
        type="number"
        min="0"
        max="20"
        :model-value="props.elementStyle.borderWidth ?? 0"
        @update:model-value="handleStyleIntInput('borderWidth', $event, 0, 20)"
        @change="normalizeStyleIntField('borderWidth', 0, 20, 0)"
        @blur="normalizeStyleIntField('borderWidth', 0, 20, 0, $event)"
      />
    </div>
    <div class="space-y-1">
      <label class="text-sm font-medium inspector-label">圆角 (px)</label>
      <Input
        type="number"
        min="0"
        max="48"
        :model-value="props.elementStyle.borderRadius ?? 6"
        @update:model-value="handleStyleIntInput('borderRadius', $event, 0, 48)"
        @change="normalizeStyleIntField('borderRadius', 0, 48, 6)"
        @blur="normalizeStyleIntField('borderRadius', 0, 48, 6, $event)"
      />
    </div>
  </div>

  <!-- Live Bound Variable Output Preview -->
  <div v-if="props.showLiveValue" class="space-y-1 border-t border-border pt-2.5">
    <label class="text-sm font-medium inspector-label">全局变量实时值</label>
    <div class="rounded-md border border-border/70 bg-muted/40 px-2.5 py-2 font-mono text-xs text-foreground/90 overflow-x-auto select-text">
      {{ props.liveValueCode }}
    </div>
  </div>
</template>
