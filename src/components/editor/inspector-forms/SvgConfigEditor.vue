<script setup lang="ts">
import { clampFloatValue, parseFloatInput } from '@/utils/numericInput'
import Input from '@/components/ui/Input.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'
import type { SvgConfigEditorProps } from './types'

const props = defineProps<SvgConfigEditorProps>()

const emit = defineEmits<{
  (e: 'change'): void
}>()

function handleStrokeWidthInput(raw: string | number) {
  if (raw === '') return
  const res = parseFloatInput(raw, 0.5, 8)
  if (!Number.isFinite(Number(raw))) return
  props.element.svgConfig.strokeWidth = res.value
  if (res.valid) emit('change')
}

function normalizeStrokeWidth(event?: Event | string | number) {
  const next = clampFloatValue(props.element.svgConfig.strokeWidth, 0.5, 8, 1.8, event)
  if (props.element.svgConfig.strokeWidth !== next) {
    props.element.svgConfig.strokeWidth = next
    emit('change')
  }
}
</script>

<template>
  <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs">
    <div class="font-semibold">SVG 矢量图标</div>
    <div class="grid grid-cols-3 gap-2">
      <div class="space-y-1">
        <label class="block text-sm font-medium inspector-label">线条色</label>
        <ColorPicker
          :model-value="props.element.svgConfig.strokeColor"
          @update:model-value="props.element.svgConfig.strokeColor = $event; emit('change')"
        />
      </div>
      <div class="space-y-1">
        <label class="block text-sm font-medium inspector-label">填充色</label>
        <ColorPicker
          :model-value="props.element.svgConfig.fillColor"
          @update:model-value="props.element.svgConfig.fillColor = $event; emit('change')"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">线粗</label>
        <Input
          type="number"
          step="0.2"
          min="0.5"
          max="8"
          :model-value="props.element.svgConfig.strokeWidth ?? 1.8"
          @update:model-value="handleStrokeWidthInput"
          @change="normalizeStrokeWidth"
          @blur="normalizeStrokeWidth"
        />
      </div>
    </div>
    <div class="space-y-1.5">
      <label class="text-sm font-medium inspector-label">SVG 源码</label>
      <MonacoCodeEditor
        :model-value="props.element.svgConfig.svgContent"
        language="html"
        height="150px"
        title="编辑 SVG 矢量图标源码"
        @update:model-value="props.element.svgConfig.svgContent = $event; emit('change')"
      />
    </div>
  </div>
</template>
