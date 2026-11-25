<script setup lang="ts">
import { computed } from 'vue'
import { Plus, Trash2 } from 'lucide-vue-next'
import type { SeriesLabelConfig } from '@/types/schema'
import {
  LABEL_POSITION_OPTIONS,
  LABEL_ROTATE_OPTIONS,
  FONT_WEIGHT_OPTIONS,
  FONT_STYLE_OPTIONS,
  PX_ONLY_UNIT_OPTIONS
} from '@/libs/options'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import ComboInput from '@/components/ui/ComboInput.vue'
import Select from '@/components/ui/Select.vue'
import Switch from '@/components/ui/Switch.vue'
import Button from '@/components/ui/Button.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import CollapseTransition from '@/components/ui/CollapseTransition.vue'
import SvgIcon from '@/components/ui/SvgIcon.vue'
import type { SeriesLabelEditorProps } from './types'

const props = defineProps<SeriesLabelEditorProps>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: SeriesLabelConfig | undefined): void
  (e: 'change'): void
}>()

const hasLabel = computed(() => {
  return Boolean(props.modelValue && typeof props.modelValue === 'object')
})

function updateField<K extends keyof SeriesLabelConfig>(
  key: K,
  value: SeriesLabelConfig[K]
) {
  const next: SeriesLabelConfig = { ...(props.modelValue || {}) }
  if (value === undefined || value === '') {
    delete next[key]
  } else {
    next[key] = value
  }
  emit('update:modelValue', next)
  emit('change')
}

function addLabel() {
  emit('update:modelValue', { show: true, position: 'top' })
  emit('change')
}

function clearLabel() {
  emit('update:modelValue', undefined)
  emit('change')
}

function updateOffset(idx: 0 | 1, val: number) {
  const cur = Array.isArray(props.modelValue?.offset)
    ? [...props.modelValue.offset]
    : [0, 0]
  cur[idx] = Number.isNaN(val) ? 0 : val
  updateField('offset', [Number(cur[0]) || 0, Number(cur[1]) || 0])
}
</script>

<template>
  <div class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5">
    <div class="flex items-center justify-between gap-2">
      <span class="text-sm font-semibold text-sky-600 dark:text-sky-400">
        数值标签 (label)
      </span>
      <div class="flex items-center gap-1.5">
        <Switch
          v-if="hasLabel"
          :model-value="Boolean(props.modelValue?.show)"
          @update:model-value="updateField('show', $event)"
        />
        <Button
          v-if="hasLabel"
          variant="outline"
          size="icon"
          class="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
          title="删除 label 配置"
          @click="clearLabel"
        >
          <SvgIcon :icon="Trash2" class="text-sm" />
        </Button>
        <Button
          v-else
          variant="outline"
          size="xs"
          class="h-7 px-2.5 text-xs"
          title="添加 label 配置"
          @click="addLabel"
        >
          <SvgIcon :icon="Plus" class="mr-1 text-xs" />
          <span>添加</span>
        </Button>
      </div>
    </div>

    <CollapseTransition>
      <div v-if="hasLabel && props.modelValue?.show !== false" class="space-y-2.5 pt-1">
        <!-- Row 1: 位置 + 格式器 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="位置 (label.position)">
              标签位置
            </label>
            <Select
              :model-value="String(props.modelValue?.position || 'top')"
              :options="LABEL_POSITION_OPTIONS"
              @update:model-value="updateField('position', $event)"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="内容格式 (label.formatter)">
              格式器
            </label>
            <Input
              :model-value="String(props.modelValue?.formatter ?? '')"
              placeholder="如 {c} 或 {b}: {c}"
              @update:model-value="updateField('formatter', String($event) || undefined)"
            />
          </div>
        </div>

        <!-- Row 2: 距离 + 旋转角度/模式 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="距离图形距离 (label.distance)">
              间距距离
            </label>
            <UnitInput
              :model-value="props.modelValue?.distance ?? 5"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              @update:model-value="updateField('distance', Math.max(0, Number($event) || 0))"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="旋转角度/模式 (label.rotate: -90~90 / radial / tangential)">
              旋转角度
            </label>
            <ComboInput
              :model-value="props.modelValue?.rotate ?? 0"
              :options="LABEL_ROTATE_OPTIONS"
              value-type="auto"
              :min="-90"
              :max="90"
              placeholder="-90~90 或 radial"
              @update:model-value="updateField('rotate', $event as SeriesLabelConfig['rotate'])"
            />
          </div>
        </div>

        <!-- Row 3: 水平偏移 + 垂直偏移 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="水平偏移 (label.offset[0])">
              水平偏移 X
            </label>
            <UnitInput
              :model-value="Array.isArray(props.modelValue?.offset) ? props.modelValue.offset[0] ?? 0 : 0"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              @update:model-value="updateOffset(0, Number($event))"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="垂直偏移 (label.offset[1])">
              垂直偏移 Y
            </label>
            <UnitInput
              :model-value="Array.isArray(props.modelValue?.offset) ? props.modelValue.offset[1] ?? 0 : 0"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              @update:model-value="updateOffset(1, Number($event))"
            />
          </div>
        </div>

        <!-- Row 4: 文字颜色 + 字号 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="文字颜色 (label.color)">
              文字颜色
            </label>
            <ColorPicker
              :model-value="props.modelValue?.color || '#e4e4e7'"
              @update:model-value="updateField('color', $event)"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="字号 (label.fontSize)">
              字号大小
            </label>
            <UnitInput
              :model-value="props.modelValue?.fontSize ?? 12"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="8"
              @update:model-value="updateField('fontSize', Math.max(8, Number($event) || 12))"
            />
          </div>
        </div>

        <!-- Row 5: 字重 + 字体风格 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="字体粗细 (label.fontWeight)">
              字体粗细
            </label>
            <Select
              :model-value="String(props.modelValue?.fontWeight || 'normal')"
              :options="FONT_WEIGHT_OPTIONS"
              @update:model-value="updateField('fontWeight', $event)"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="字体风格 (label.fontStyle)">
              字体风格
            </label>
            <Select
              :model-value="String(props.modelValue?.fontStyle || 'normal')"
              :options="FONT_STYLE_OPTIONS"
              @update:model-value="updateField('fontStyle', $event as SeriesLabelConfig['fontStyle'])"
            />
          </div>
        </div>

        <!-- Row 6: 文字块背景色 + 边框色 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="文字块背景色 (label.backgroundColor)">
              背景色
            </label>
            <ColorPicker
              :model-value="props.modelValue?.backgroundColor || 'transparent'"
              @update:model-value="updateField('backgroundColor', $event)"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="文字块边框色 (label.borderColor)">
              边框色
            </label>
            <ColorPicker
              :model-value="props.modelValue?.borderColor || 'transparent'"
              @update:model-value="updateField('borderColor', $event)"
            />
          </div>
        </div>

        <!-- Row 7: 边框宽 + 圆角 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="文字块边框宽 (label.borderWidth)">
              边框宽度
            </label>
            <UnitInput
              :model-value="props.modelValue?.borderWidth ?? 0"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              @update:model-value="updateField('borderWidth', Math.max(0, Number($event) || 0))"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-xs font-medium text-foreground/85" title="文字块圆角 (label.borderRadius)">
              边框圆角
            </label>
            <UnitInput
              :model-value="props.modelValue?.borderRadius ?? 0"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              @update:model-value="updateField('borderRadius', Math.max(0, Number($event) || 0))"
            />
          </div>
        </div>
      </div>
    </CollapseTransition>
  </div>
</template>
