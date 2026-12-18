<script setup lang="ts">
import { computed } from 'vue'
import { Plus, Trash2 } from 'lucide-vue-next'
import type { SeriesLineStyleConfig } from '@/types/schema'
import { PX_ONLY_UNIT_OPTIONS } from '@/libs/options'
import { clampNumber } from '@/utils/unit'
import {
  VISUAL_LINE_TYPE_OPTIONS,
  VISUAL_LINE_CAP_OPTIONS,
  VISUAL_LINE_JOIN_OPTIONS
} from '@/libs/visualOptions'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
import Button from '@/components/ui/Button.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import CollapseTransition from '@/components/ui/CollapseTransition.vue'
import SvgIcon from '@/components/ui/SvgIcon.vue'
import type { SeriesLineStyleEditorProps } from './types'

const props = withDefaults(defineProps<SeriesLineStyleEditorProps>(), {
  showCurveness: false
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: SeriesLineStyleConfig | undefined): void
  (e: 'change'): void
}>()

const hasLineStyle = computed(() => {
  return Boolean(props.modelValue && typeof props.modelValue === 'object')
})

function updateField<K extends keyof SeriesLineStyleConfig>(
  key: K,
  value: SeriesLineStyleConfig[K]
) {
  const next: SeriesLineStyleConfig = { ...(props.modelValue || {}) }
  if (value === undefined || value === '') {
    delete next[key]
  } else {
    next[key] = value
  }
  emit('update:modelValue', next)
  emit('change')
}

function addLineStyle() {
  emit('update:modelValue', { width: 2, type: 'solid' })
  emit('change')
}

function clearLineStyle() {
  emit('update:modelValue', undefined)
  emit('change')
}
</script>

<template>
  <div class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5">
    <div class="flex items-center justify-between gap-2">
      <span class="text-sm font-semibold text-sky-600 dark:text-sky-400">
        {{ props.title || '线条样式 (lineStyle)' }}
      </span>
      <Button
        v-if="hasLineStyle"
        variant="outline"
        size="icon"
        class="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
        title="删除 lineStyle 配置"
        @click="clearLineStyle"
      >
        <SvgIcon :icon="Trash2" class="text-sm" />
      </Button>
      <Button
        v-else
        variant="outline"
        size="xs"
        class="h-7 px-2.5 text-xs"
        title="添加 lineStyle 配置"
        @click="addLineStyle"
      >
        <SvgIcon :icon="Plus" class="mr-1 text-xs" />
        <span>添加</span>
      </Button>
    </div>

    <CollapseTransition>
      <div v-if="hasLineStyle" class="space-y-2.5 pt-1">
        <!-- Row 1: 线条颜色 + 线宽 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="线条颜色 (lineStyle.color)">
              线条颜色
            </label>
            <ColorPicker
              :model-value="props.modelValue?.color || ''"
              placeholder="默认跟随系列色"
              @update:model-value="updateField('color', $event)"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="线宽 (lineStyle.width)">
              线条宽度
            </label>
            <UnitInput
              :model-value="props.modelValue?.width ?? 2"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              :step="0.5"
              @update:model-value="updateField('width', clampNumber($event, 0, 50, 2))"
            />
          </div>
        </div>

        <!-- Row 2: 线型 + 透明度 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="线型 (lineStyle.type)">
              线型
            </label>
            <SegmentedControl
              :model-value="String(props.modelValue?.type || 'solid')"
              :options="VISUAL_LINE_TYPE_OPTIONS"
              @update:model-value="updateField('type', $event as SeriesLineStyleConfig['type'])"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="不透明度 (lineStyle.opacity 0~1)">
              不透明度
            </label>
            <Input
              type="number"
              step="0.05"
              min="0"
              max="1"
              :model-value="props.modelValue?.opacity ?? 1"
              @update:model-value="updateField('opacity', clampNumber($event, 0, 1, 1))"
            />
          </div>
        </div>

        <!-- Row 3: 端点形状 + 拐点形状 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="线段末端形状 (lineStyle.cap)">
              端点
            </label>
            <SegmentedControl
              :model-value="String(props.modelValue?.cap || 'butt')"
              :options="VISUAL_LINE_CAP_OPTIONS"
              @update:model-value="updateField('cap', $event as SeriesLineStyleConfig['cap'])"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="线段拐点连接 (lineStyle.join)">
              拐点
            </label>
            <SegmentedControl
              :model-value="String(props.modelValue?.join || 'bevel')"
              :options="VISUAL_LINE_JOIN_OPTIONS"
              @update:model-value="updateField('join', $event as SeriesLineStyleConfig['join'])"
            />
          </div>
        </div>

        <!-- Row 3.5: 虚线偏移 + 斜接限制 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="虚线偏移量 (lineStyle.dashOffset)">
              虚线偏移
            </label>
            <UnitInput
              :model-value="props.modelValue?.dashOffset ?? 0"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="-200"
              :max="200"
              @update:model-value="updateField('dashOffset', clampNumber($event, -200, 200, 0))"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="斜接面限制比例 (lineStyle.miterLimit，join=miter时生效)">
              斜接限制
            </label>
            <Input
              type="number"
              min="1"
              max="100"
              step="1"
              :model-value="props.modelValue?.miterLimit ?? 10"
              @update:model-value="updateField('miterLimit', clampNumber($event, 1, 100, 10))"
            />
          </div>
        </div>

        <!-- Row 4: 阴影颜色 + 阴影模糊 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="阴影颜色 (lineStyle.shadowColor)">
              阴影颜色
            </label>
            <ColorPicker
              :model-value="props.modelValue?.shadowColor || 'rgba(0,0,0,0)'"
              @update:model-value="updateField('shadowColor', $event)"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="阴影模糊 (lineStyle.shadowBlur)">
              阴影模糊
            </label>
            <Input
              type="number"
              min="0"
              max="100"
              :model-value="props.modelValue?.shadowBlur ?? 0"
              @update:model-value="updateField('shadowBlur', clampNumber($event, 0, 100, 0))"
            />
          </div>
        </div>

        <!-- Row 5: 阴影 X/Y 偏移 -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="阴影 X 偏移 (lineStyle.shadowOffsetX)">
              阴影 X 偏移
            </label>
            <UnitInput
              :model-value="props.modelValue?.shadowOffsetX ?? 0"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="-200"
              :max="200"
              @update:model-value="updateField('shadowOffsetX', clampNumber($event, -200, 200, 0))"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="阴影 Y 偏移 (lineStyle.shadowOffsetY)">
              阴影 Y 偏移
            </label>
            <UnitInput
              :model-value="props.modelValue?.shadowOffsetY ?? 0"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="-200"
              :max="200"
              @update:model-value="updateField('shadowOffsetY', clampNumber($event, -200, 200, 0))"
            />
          </div>
        </div>

        <!-- Optional Curveness for edge/path/chord/sankey -->
        <div v-if="props.showCurveness" class="space-y-1 min-w-0">
          <label class="block truncate text-sm font-medium inspector-label" title="边曲度 (lineStyle.curveness 0~1)">
            曲度 (curveness)
          </label>
          <Input
            type="number"
            min="0"
            max="1"
            step="0.05"
            :model-value="props.modelValue?.curveness ?? 0"
            @update:model-value="updateField('curveness', clampNumber($event, 0, 1, 0))"
          />
        </div>
      </div>
    </CollapseTransition>
  </div>
</template>
