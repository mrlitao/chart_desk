<script setup lang="ts">
import { DATAV_VARIANT_OPTIONS } from '@/libs/options'
import { clampFloatValue, clampIntegerValue, parseFloatInput, parseIntegerInput } from '@/utils/numericInput'
import Input from '@/components/ui/Input.vue'
import Select from '@/components/ui/Select.vue'
import Switch from '@/components/ui/Switch.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import type { DataVConfigEditorProps } from './types'

const props = defineProps<DataVConfigEditorProps>()

const emit = defineEmits<{
  (e: 'change'): void
}>()

function handleVariantChange(variant: string) {
  props.element.datavConfig.variant = variant
  props.element.datavConfig.datavType = variant.startsWith('button-')
    ? 'button'
    : variant.startsWith('decoration-')
      ? 'decoration'
      : 'border'
  emit('change')
}

function handleIntInput(field: 'fontSize' | 'titleWidth', raw: string | number, min: number, max: number) {
  if (raw === '') return
  const res = parseIntegerInput(raw, min, max)
  if (!Number.isFinite(Number(raw))) return
  props.element.datavConfig[field] = res.value
  if (res.valid) emit('change')
}

function normalizeIntField(
  field: 'fontSize' | 'titleWidth',
  min: number,
  max: number,
  fallback: number,
  event?: Event | string | number
) {
  const next = clampIntegerValue(props.element.datavConfig[field], min, max, fallback, event)
  if (props.element.datavConfig[field] !== next) {
    props.element.datavConfig[field] = next
    emit('change')
  }
}

function handleDurationInput(raw: string | number) {
  if (raw === '') return
  const res = parseFloatInput(raw, 0.5, 60)
  if (!Number.isFinite(Number(raw))) return
  props.element.datavConfig.duration = res.value
  if (res.valid) emit('change')
}

function normalizeDuration(event?: Event | string | number) {
  const next = clampFloatValue(props.element.datavConfig.duration, 0.5, 60, 3, event)
  if (props.element.datavConfig.duration !== next) {
    props.element.datavConfig.duration = next
    emit('change')
  }
}
</script>

<template>
  <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs">
    <div class="font-semibold">组件样式 ({{ props.element.datavConfig.datavType }})</div>

    <div class="space-y-1">
      <label class="text-sm font-medium inspector-label">预设变体</label>
      <Select
        :model-value="props.element.datavConfig.variant"
        :options="DATAV_VARIANT_OPTIONS"
        @update:model-value="handleVariantChange(String($event))"
      />
    </div>

    <!-- 3-Column Visual Color Strip -->
    <div class="grid grid-cols-3 gap-2">
      <div class="space-y-1">
        <label class="block text-sm font-medium inspector-label">主色</label>
        <ColorPicker
          :model-value="props.element.datavConfig.primaryColor"
          @update:model-value="props.element.datavConfig.primaryColor = $event; emit('change')"
        />
      </div>
      <div class="space-y-1">
        <label class="block text-sm font-medium inspector-label">流光</label>
        <ColorPicker
          :model-value="props.element.datavConfig.secondaryColor"
          @update:model-value="props.element.datavConfig.secondaryColor = $event; emit('change')"
        />
      </div>
      <div class="space-y-1">
        <label class="block text-sm font-medium inspector-label">底色</label>
        <ColorPicker
          :model-value="props.element.datavConfig.backgroundColor"
          @update:model-value="props.element.datavConfig.backgroundColor = $event; emit('change')"
        />
      </div>
    </div>

    <!-- Title / Button Text Settings -->
    <div
      v-if="
        props.element.datavConfig.variant === 'border-box-11' ||
        props.element.datavConfig.variant === 'decoration-7' ||
        props.element.datavConfig.variant === 'decoration-9' ||
        props.element.datavConfig.variant.startsWith('button-')
      "
      class="space-y-2 border-t border-border pt-2.5"
    >
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">显示文字</label>
        <div class="flex items-center gap-1.5">
          <Input
            class="flex-1"
            :model-value="props.element.datavConfig.title || ''"
            @update:model-value="props.element.datavConfig.title = String($event); emit('change')"
          />
          <ColorPicker
            :model-value="props.element.datavConfig.textColor || '#f8fafc'"
            @update:model-value="props.element.datavConfig.textColor = $event; emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">字号 (px)</label>
          <Input
            type="number"
            min="10"
            max="72"
            :model-value="props.element.datavConfig.fontSize ?? 15"
            @update:model-value="handleIntInput('fontSize', $event, 10, 72)"
            @change="normalizeIntField('fontSize', 10, 72, 15)"
            @blur="normalizeIntField('fontSize', 10, 72, 15, $event)"
          />
        </div>
        <div
          v-if="props.element.datavConfig.variant === 'border-box-11'"
          class="space-y-1"
        >
          <label class="text-sm font-medium inspector-label">标题宽 (px)</label>
          <Input
            type="number"
            min="60"
            max="800"
            :model-value="props.element.datavConfig.titleWidth ?? 210"
            @update:model-value="handleIntInput('titleWidth', $event, 60, 800)"
            @change="normalizeIntField('titleWidth', 60, 800, 210)"
            @blur="normalizeIntField('titleWidth', 60, 800, 210, $event)"
          />
        </div>
      </div>
    </div>

    <!-- Animation Duration & Reverse -->
    <div class="grid grid-cols-2 gap-2.5 border-t border-border pt-2.5 items-center">
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">动效周期 (s)</label>
        <Input
          type="number"
          step="0.5"
          min="0.5"
          max="60"
          :model-value="props.element.datavConfig.duration ?? 3"
          @update:model-value="handleDurationInput"
          @change="normalizeDuration"
          @blur="normalizeDuration"
        />
      </div>
      <div
        v-if="
          props.element.datavConfig.variant === 'border-box-4' ||
          props.element.datavConfig.variant === 'border-box-8' ||
          props.element.datavConfig.variant === 'decoration-4' ||
          props.element.datavConfig.variant === 'decoration-8'
        "
        class="flex items-center justify-between pt-4"
      >
        <span class="text-sm font-medium inspector-label">反向</span>
        <Switch
          :model-value="Boolean(props.element.datavConfig.reverse)"
          @update:model-value="props.element.datavConfig.reverse = $event; emit('change')"
        />
      </div>
    </div>
  </div>
</template>
