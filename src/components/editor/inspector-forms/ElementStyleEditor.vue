<script setup lang="ts">
import { Upload } from 'lucide-vue-next'
import type { ElementStyle } from '@/core/types/schema'
import { ELEMENT_LAYOUT_OPTIONS, BG_SIZE_OPTIONS, PX_ONLY_UNIT_OPTIONS } from '@/libs/options'
import { clampNumber } from '@/utils/unit'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import Select from '@/components/ui/Select.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import BorderBoxConfigEditor from './BorderBoxConfigEditor.vue'
import type { ElementStyleEditorProps } from './types'

const props = defineProps<ElementStyleEditorProps>()
const emit = defineEmits<{
  (e: 'change'): void
}>()

function updateStyle<K extends keyof ElementStyle>(key: K, value: ElementStyle[K]) {
  props.modelValue[key] = value
  emit('change')
}

function handleBgUpload(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    updateStyle('backgroundImage', String(reader.result || ''))
  }
  reader.readAsDataURL(file)
  input.value = ''
}
</script>

<template>
  <div class="rounded-md border border-border bg-background p-3 space-y-2.5">
    <div class="font-semibold">容器布局与背景外观</div>

    <div class="space-y-1.5">
      <label class="text-sm font-medium inspector-label">内部布局方式</label>
      <Select
        :model-value="props.modelValue.layoutMode"
        :options="ELEMENT_LAYOUT_OPTIONS"
        @update:model-value="updateStyle('layoutMode', $event as ElementStyle['layoutMode'])"
      />
    </div>

    <div class="space-y-1.5">
      <label class="block text-sm font-medium inspector-label">容器背景色</label>
      <ColorPicker
        :model-value="props.modelValue.backgroundColor"
        @update:model-value="updateStyle('backgroundColor', $event)"
      />
    </div>

    <div class="space-y-1.5">
      <div class="flex items-center justify-between">
        <label class="text-sm font-medium inspector-label">容器背景图</label>
        <label class="inline-flex cursor-pointer items-center gap-1 text-xs text-primary hover:underline">
          <Upload class="h-3.5 w-3.5" />
          <span>上传</span>
          <input type="file" accept="image/*" class="sr-only" @change="handleBgUpload" />
        </label>
      </div>
      <Input
        :model-value="props.modelValue.backgroundImage"
        placeholder="https://... 或上传图片"
        @update:model-value="updateStyle('backgroundImage', String($event))"
      />
    </div>

    <div v-if="props.modelValue.backgroundImage" class="space-y-1.5">
      <label class="text-sm font-medium inspector-label">背景填充模式</label>
      <Select
        :model-value="props.modelValue.backgroundSize"
        :options="BG_SIZE_OPTIONS"
        @update:model-value="updateStyle('backgroundSize', $event as ElementStyle['backgroundSize'])"
      />
    </div>

    <div class="grid grid-cols-3 gap-2">
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">内边距</label>
        <UnitInput
          :model-value="props.modelValue.padding"
          unit="px"
          :unit-options="PX_ONLY_UNIT_OPTIONS"
          :min="0"
          @update:model-value="updateStyle('padding', clampNumber($event, 0, 200, 0))"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">圆角</label>
        <UnitInput
          :model-value="props.modelValue.borderRadius"
          unit="px"
          :unit-options="PX_ONLY_UNIT_OPTIONS"
          :min="0"
          @update:model-value="updateStyle('borderRadius', clampNumber($event, 0, 200, 0))"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">边框</label>
        <UnitInput
          :model-value="props.modelValue.borderWidth"
          unit="px"
          :unit-options="PX_ONLY_UNIT_OPTIONS"
          :min="0"
          @update:model-value="updateStyle('borderWidth', clampNumber($event, 0, 50, 0))"
        />
      </div>
    </div>

    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1">
        <label class="block text-sm font-medium inspector-label">容器边框颜色</label>
        <ColorPicker
          :model-value="props.modelValue.borderColor"
          @update:model-value="updateStyle('borderColor', $event)"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">透明度 (0~1)</label>
        <Input
          type="number"
          step="0.05"
          min="0"
          max="1"
          :model-value="props.modelValue.opacity ?? 1"
          @update:model-value="updateStyle('opacity', clampNumber($event, 0, 1, 1))"
        />
      </div>
    </div>

    <!-- Element Border Configurator at the bottom of 容器布局与背景外观 -->
    <div class="border-t border-border pt-3">
      <BorderBoxConfigEditor
        :model-value="props.modelValue.borderConfig"
        title="组件边框配置"
        :default-padding="props.modelValue.padding ?? 16"
        @update:model-value="updateStyle('borderConfig', $event)"
        @change="emit('change')"
      />
    </div>
  </div>
</template>
