<script setup lang="ts">
import { DATAV_VARIANT_OPTIONS } from '@/libs/options'
import { clampNumber } from '@/utils/unit'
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
            @update:model-value="props.element.datavConfig.fontSize = clampNumber($event, 10, 72, 15); emit('change')"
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
            @update:model-value="props.element.datavConfig.titleWidth = clampNumber($event, 60, 800, 210); emit('change')"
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
          @update:model-value="
            props.element.datavConfig.duration = clampNumber($event, 0.5, 60, 3);
            emit('change')
          "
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
