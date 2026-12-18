<script setup lang="ts">
import { computed } from 'vue'
import { Plus, Trash2 } from 'lucide-vue-next'
import type { SeriesLabelConfig } from '@/types/schema'
import { LABEL_ROTATE_OPTIONS, PX_ONLY_UNIT_OPTIONS } from '@/libs/options'
import { clampNumber } from '@/utils/unit'
import {
  VISUAL_FONT_WEIGHT_OPTIONS,
  VISUAL_FONT_STYLE_OPTIONS
} from '@/libs/visualOptions'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import ComboInput from '@/components/ui/ComboInput.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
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

const SPATIAL_LABEL_POSITIONS: Array<{ value: string; label: string; title: string }> = [
  { value: 'insideLeft', label: '内左', title: '内部左侧 (insideLeft)' },
  { value: 'top', label: '顶部', title: '外部上方 (top)' },
  { value: 'insideTop', label: '内上', title: '内部上方 (insideTop)' },
  { value: 'left', label: '左侧', title: '外部左侧 (left)' },
  { value: 'inside', label: '内中', title: '内部居中 (inside)' },
  { value: 'right', label: '右侧', title: '外部右侧 (right)' },
  { value: 'insideBottom', label: '内下', title: '内部下方 (insideBottom)' },
  { value: 'bottom', label: '底部', title: '外部下方 (bottom)' },
  { value: 'insideRight', label: '内右', title: '内部右侧 (insideRight)' }
]

const EXTRA_LABEL_POSITIONS: Array<{ value: string; label: string; title: string }> = [
  { value: 'outside', label: '外侧 (饼图)', title: '扇区外侧 (outside)' },
  { value: 'center', label: '中心 (环图)', title: '圆心居中 (center)' }
]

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

function updateOffset(idx: 0 | 1, val: unknown) {
  const cur = Array.isArray(props.modelValue?.offset)
    ? [...props.modelValue.offset]
    : [0, 0]
  cur[idx] = clampNumber(val, -500, 500, 0)
  updateField('offset', [clampNumber(cur[0], -500, 500, 0), clampNumber(cur[1], -500, 500, 0)])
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
        <!-- Spatial 3x3 Label Position Compass + Formatter & Extra Positions -->
        <div class="flex items-stretch gap-2 rounded-lg border border-border/80 bg-background/50 p-2">
          <!-- Left: 3x3 Spatial Compass -->
          <div class="grid w-[116px] shrink-0 grid-cols-3 gap-1" title="空间标签方位选择器">
            <button
              v-for="pos in SPATIAL_LABEL_POSITIONS"
              :key="pos.value"
              type="button"
              :title="pos.title"
              class="rounded px-1 py-1 text-[11px] font-medium transition-all cursor-pointer"
              :class="
                (props.modelValue?.position || 'top') === pos.value
                  ? 'bg-[#22C55E] text-white font-semibold shadow-2xs'
                  : 'bg-muted/70 text-muted-foreground hover:bg-accent hover:text-foreground'
              "
              @click="updateField('position', pos.value)"
            >
              {{ pos.label }}
            </button>
          </div>

          <!-- Right: Pie/Ring Extra Positions + Formatter Template -->
          <div class="flex flex-1 flex-col justify-between gap-1.5 min-w-0">
            <div class="grid grid-cols-2 gap-1">
              <button
                v-for="ep in EXTRA_LABEL_POSITIONS"
                :key="ep.value"
                type="button"
                :title="ep.title"
                class="rounded border px-1.5 py-1 text-[11px] font-medium transition-all cursor-pointer"
                :class="
                  props.modelValue?.position === ep.value
                    ? 'border-[#22C55E] bg-[#22C55E]/15 text-[#22C55E] font-semibold'
                    : 'border-border bg-muted/40 text-muted-foreground hover:text-foreground'
                "
                @click="updateField('position', ep.value)"
              >
                {{ ep.label }}
              </button>
            </div>
            <Input
              :model-value="String(props.modelValue?.formatter ?? '')"
              placeholder="格式: {c} 或 {b}:{c}"
              @update:model-value="updateField('formatter', String($event) || undefined)"
            />
          </div>
        </div>

        <!-- Row 2: 间距距离 + 旋转角度 + 字号 -->
        <div class="grid grid-cols-3 gap-2">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="距离图形间距 (label.distance)">
              间距
            </label>
            <UnitInput
              :model-value="props.modelValue?.distance ?? 5"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              @update:model-value="updateField('distance', clampNumber($event, 0, 200, 5))"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="字号 (label.fontSize)">
              字号
            </label>
            <UnitInput
              :model-value="props.modelValue?.fontSize ?? 12"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="8"
              @update:model-value="updateField('fontSize', clampNumber($event, 8, 72, 12))"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="旋转角度 (-90~90 / radial / tangential)">
              旋转
            </label>
            <ComboInput
              :model-value="props.modelValue?.rotate ?? 0"
              :options="LABEL_ROTATE_OPTIONS"
              value-type="auto"
              :min="-90"
              :max="90"
              placeholder="0"
              @update:model-value="updateField('rotate', $event as SeriesLabelConfig['rotate'])"
            />
          </div>
        </div>

        <!-- Row 3: 字重 (4fr) + 字形 (3fr) -->
        <div class="grid grid-cols-[4fr_3fr] gap-2">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label">字重</label>
            <SegmentedControl
              :model-value="String(props.modelValue?.fontWeight || 'normal')"
              :options="VISUAL_FONT_WEIGHT_OPTIONS"
              @update:model-value="updateField('fontWeight', $event)"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label">字形</label>
            <SegmentedControl
              :model-value="String(props.modelValue?.fontStyle || 'normal')"
              :options="VISUAL_FONT_STYLE_OPTIONS"
              @update:model-value="updateField('fontStyle', $event as SeriesLabelConfig['fontStyle'])"
            />
          </div>
        </div>

        <!-- Row 4: 3-Column Color Swatch Strip (文字色 / 背景色 / 边框色) -->
        <div class="grid grid-cols-3 gap-2">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label">文字色</label>
            <ColorPicker
              :model-value="props.modelValue?.color || '#e4e4e7'"
              @update:model-value="updateField('color', $event)"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label">背景色</label>
            <ColorPicker
              :model-value="props.modelValue?.backgroundColor || 'transparent'"
              @update:model-value="updateField('backgroundColor', $event)"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label">边框色</label>
            <ColorPicker
              :model-value="props.modelValue?.borderColor || 'transparent'"
              @update:model-value="updateField('borderColor', $event)"
            />
          </div>
        </div>

        <!-- Row 5: 偏移 X/Y + 边框宽/圆角 -->
        <div class="grid grid-cols-4 gap-1.5">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="水平偏移 (offset[0])">偏移 X</label>
            <Input
              type="number"
              min="-500"
              max="500"
              placeholder="0"
              :model-value="Array.isArray(props.modelValue?.offset) ? props.modelValue.offset[0] ?? 0 : 0"
              @update:model-value="updateOffset(0, $event)"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="垂直偏移 (offset[1])">偏移 Y</label>
            <Input
              type="number"
              min="-500"
              max="500"
              placeholder="0"
              :model-value="Array.isArray(props.modelValue?.offset) ? props.modelValue.offset[1] ?? 0 : 0"
              @update:model-value="updateOffset(1, $event)"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label">框线宽</label>
            <Input
              type="number"
              min="0"
              max="50"
              :model-value="props.modelValue?.borderWidth ?? 0"
              @update:model-value="updateField('borderWidth', clampNumber($event, 0, 50, 0))"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label">圆角</label>
            <Input
              type="number"
              min="0"
              :model-value="props.modelValue?.borderRadius ?? 0"
              @update:model-value="updateField('borderRadius', clampNumber($event, 0, 200, 0))"
            />
          </div>
        </div>
      </div>
    </CollapseTransition>
  </div>
</template>
