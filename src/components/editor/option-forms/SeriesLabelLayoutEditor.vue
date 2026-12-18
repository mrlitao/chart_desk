<script setup lang="ts">
import { computed } from 'vue'
import { Plus, Trash2 } from 'lucide-vue-next'
import type { SeriesLabelLayoutConfig } from '@/types/schema'
import {
  LABEL_LAYOUT_MOVE_OVERLAP_OPTIONS,
  PX_ONLY_UNIT_OPTIONS
} from '@/libs/options'
import { clampNumber } from '@/utils/unit'
import {
  VISUAL_TEXT_ALIGN_OPTIONS,
  VISUAL_VERTICAL_ALIGN_OPTIONS
} from '@/libs/visualOptions'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import Select from '@/components/ui/Select.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
import Switch from '@/components/ui/Switch.vue'
import Button from '@/components/ui/Button.vue'
import CollapseTransition from '@/components/ui/CollapseTransition.vue'
import SvgIcon from '@/components/ui/SvgIcon.vue'
import type { SeriesLabelLayoutEditorProps } from './types'

const props = defineProps<SeriesLabelLayoutEditorProps>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: SeriesLabelLayoutConfig | undefined): void
  (e: 'change'): void
}>()

const hasLabelLayout = computed(() => {
  return Boolean(props.modelValue && typeof props.modelValue === 'object')
})

function updateField<K extends keyof SeriesLabelLayoutConfig>(
  key: K,
  value: SeriesLabelLayoutConfig[K]
) {
  const next: SeriesLabelLayoutConfig = { ...(props.modelValue || {}) }
  if (value === undefined || value === '') {
    delete next[key]
  } else {
    next[key] = value
  }
  emit('update:modelValue', next)
  emit('change')
}

function parsePositionValue(raw: string): number | string | undefined {
  const trimmed = raw.trim()
  if (!trimmed) return undefined
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed)
  return trimmed
}

function addLabelLayout() {
  emit('update:modelValue', { hideOverlap: true })
  emit('change')
}

function clearLabelLayout() {
  emit('update:modelValue', undefined)
  emit('change')
}
</script>

<template>
  <div class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5">
    <div class="flex items-center justify-between gap-2">
      <span class="text-sm font-semibold text-sky-600 dark:text-sky-400">
        标签布局 (labelLayout)
      </span>
      <Button
        v-if="hasLabelLayout"
        variant="outline"
        size="icon"
        class="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
        title="删除 labelLayout 配置"
        @click="clearLabelLayout"
      >
        <SvgIcon :icon="Trash2" class="text-sm" />
      </Button>
      <Button
        v-else
        variant="outline"
        size="xs"
        class="h-7 px-2.5 text-xs"
        title="添加 labelLayout 配置"
        @click="addLabelLayout"
      >
        <SvgIcon :icon="Plus" class="mr-1 text-xs" />
        <span>添加</span>
      </Button>
    </div>

    <CollapseTransition>
      <div v-if="hasLabelLayout" class="space-y-2.5 pt-1">
        <!-- Row 1: 隐藏重叠 + 允许拖拽 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="flex items-center justify-between rounded border border-border/70 bg-background/60 px-2.5 py-1.5">
            <label class="text-sm font-medium inspector-label" title="隐藏重叠标签 (labelLayout.hideOverlap)">
              隐藏重叠
            </label>
            <Switch
              :model-value="Boolean(props.modelValue?.hideOverlap)"
              @update:model-value="updateField('hideOverlap', $event)"
            />
          </div>
          <div class="flex items-center justify-between rounded border border-border/70 bg-background/60 px-2.5 py-1.5">
            <label class="text-sm font-medium inspector-label" title="允许用户拖拽标签二次调整位置 (labelLayout.draggable)">
              允许拖拽
            </label>
            <Switch
              :model-value="Boolean(props.modelValue?.draggable)"
              @update:model-value="updateField('draggable', $event)"
            />
          </div>
        </div>

        <!-- Row 2: 防重叠挪动 + 旋转角度 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="标签重叠时自动挪动方向 (labelLayout.moveOverlap)">
              重叠偏移策略
            </label>
            <Select
              :model-value="String(props.modelValue?.moveOverlap || '')"
              :options="LABEL_LAYOUT_MOVE_OVERLAP_OPTIONS"
              @update:model-value="updateField('moveOverlap', ($event || undefined) as SeriesLabelLayoutConfig['moveOverlap'])"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="标签旋转角度 (labelLayout.rotate)">
              旋转角度 (°)
            </label>
            <Input
              type="number"
              min="-360"
              max="360"
              :model-value="props.modelValue?.rotate ?? ''"
              placeholder="默认不旋转"
              @update:model-value="
                updateField(
                  'rotate',
                  String($event).trim() === '' ? undefined : clampNumber($event, -360, 360, 0)
                )
              "
            />
          </div>
        </div>

        <!-- Row 3: X / Y 位置 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="固定 X 坐标 (px 或百分比，如 20%)">
              位置 X
            </label>
            <Input
              :model-value="props.modelValue?.x !== undefined ? String(props.modelValue.x) : ''"
              placeholder="如 100 或 20%"
              @update:model-value="updateField('x', parsePositionValue(String($event)))"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="固定 Y 坐标 (px 或百分比，如 20%)">
              位置 Y
            </label>
            <Input
              :model-value="props.modelValue?.y !== undefined ? String(props.modelValue.y) : ''"
              placeholder="如 100 或 20%"
              @update:model-value="updateField('y', parsePositionValue(String($event)))"
            />
          </div>
        </div>

        <!-- Row 4: dx / dy 偏移 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="X 方向偏移 (labelLayout.dx)">
              水平偏移 (dx)
            </label>
            <Input
              type="number"
              placeholder="0"
              :model-value="props.modelValue?.dx ?? 0"
              @update:model-value="
                updateField('dx', String($event).trim() === '' ? undefined : Number($event) || 0)
              "
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="Y 方向偏移 (labelLayout.dy)">
              垂直偏移 (dy)
            </label>
            <Input
              type="number"
              placeholder="0"
              :model-value="props.modelValue?.dy ?? 0"
              @update:model-value="
                updateField('dy', String($event).trim() === '' ? undefined : Number($event) || 0)
              "
            />
          </div>
        </div>

        <!-- Row 5: 水平对齐 + 垂直对齐 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="水平对齐 (labelLayout.align)">
              水平对齐
            </label>
            <SegmentedControl
              :model-value="String(props.modelValue?.align || 'left')"
              :options="VISUAL_TEXT_ALIGN_OPTIONS"
              @update:model-value="updateField('align', $event as SeriesLabelLayoutConfig['align'])"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="垂直对齐 (labelLayout.verticalAlign)">
              垂直对齐
            </label>
            <SegmentedControl
              :model-value="String(props.modelValue?.verticalAlign || 'middle')"
              :options="VISUAL_VERTICAL_ALIGN_OPTIONS"
              @update:model-value="updateField('verticalAlign', $event as SeriesLabelLayoutConfig['verticalAlign'])"
            />
          </div>
        </div>

        <!-- Row 6: 显示宽度 / 高度 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="标签宽度 (labelLayout.width)">
              标签宽度 (px)
            </label>
            <Input
              type="number"
              min="0"
              max="2000"
              :model-value="props.modelValue?.width ?? ''"
              placeholder="自动"
              @update:model-value="updateField('width', $event === '' ? undefined : clampNumber($event, 0, 2000, 0))"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="标签高度 (labelLayout.height)">
              标签高度 (px)
            </label>
            <Input
              type="number"
              min="0"
              max="2000"
              :model-value="props.modelValue?.height ?? ''"
              placeholder="自动"
              @update:model-value="updateField('height', $event === '' ? undefined : clampNumber($event, 0, 2000, 0))"
            />
          </div>
        </div>

        <!-- Row 7: 字体大小 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="标签字号 (labelLayout.fontSize)">
              字体大小
            </label>
            <UnitInput
              :model-value="props.modelValue?.fontSize ?? 12"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="8"
              @update:model-value="updateField('fontSize', clampNumber($event, 8, 72, 12))"
            />
          </div>
        </div>
      </div>
    </CollapseTransition>
  </div>
</template>
