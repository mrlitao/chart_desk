<script setup lang="ts">
import { computed } from 'vue'
import { Plus, Trash2 } from 'lucide-vue-next'
import type { SeriesLabelLineConfig, SeriesLineStyleConfig } from '@/types/schema'
import { PX_ONLY_UNIT_OPTIONS } from '@/libs/options'
import { clampNumber } from '@/utils/unit'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
import Switch from '@/components/ui/Switch.vue'
import Button from '@/components/ui/Button.vue'
import CollapseTransition from '@/components/ui/CollapseTransition.vue'
import SvgIcon from '@/components/ui/SvgIcon.vue'
import SeriesLineStyleEditor from './SeriesLineStyleEditor.vue'
import type { SeriesLabelLineEditorProps } from './types'

const props = defineProps<SeriesLabelLineEditorProps>()
const emit = defineEmits<{
  (e: 'update:modelValue', value: SeriesLabelLineConfig | undefined): void
  (e: 'change'): void
}>()

const hasLabelLine = computed(() => {
  return Boolean(props.modelValue && typeof props.modelValue === 'object')
})

const smoothSelectValue = computed(() => {
  const s = props.modelValue?.smooth
  if (s === true) return 'true'
  if (s === false || s === undefined) return 'false'
  return String(s)
})

function updateField<K extends keyof SeriesLabelLineConfig>(
  key: K,
  value: SeriesLabelLineConfig[K]
) {
  const next: SeriesLabelLineConfig = { ...(props.modelValue || {}) }
  if (value === undefined) {
    delete next[key]
  } else {
    next[key] = value
  }
  emit('update:modelValue', next)
  emit('change')
}

function handleSmoothChange(val: string) {
  if (val === 'true') {
    updateField('smooth', true)
  } else if (val === 'false') {
    updateField('smooth', false)
  } else {
    updateField('smooth', clampNumber(val, 0, 1, 0))
  }
}

function handleInnerLineStyleUpdate(val: SeriesLineStyleConfig | undefined) {
  const next: SeriesLabelLineConfig = { ...(props.modelValue || {}) }
  if (val === undefined) {
    delete next.lineStyle
  } else {
    next.lineStyle = val
  }
  emit('update:modelValue', next)
  emit('change')
}

function addLabelLine() {
  emit('update:modelValue', { show: true, length2: 15 })
  emit('change')
}

function clearLabelLine() {
  emit('update:modelValue', undefined)
  emit('change')
}
</script>

<template>
  <div class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5">
    <div class="flex items-center justify-between gap-2">
      <span class="text-sm font-semibold text-sky-600 dark:text-sky-400">
        视觉引导线 (labelLine)
      </span>
      <div class="flex items-center gap-1.5">
        <Switch
          v-if="hasLabelLine"
          :model-value="Boolean(props.modelValue?.show)"
          @update:model-value="updateField('show', $event)"
        />
        <Button
          v-if="hasLabelLine"
          variant="outline"
          size="icon"
          class="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
          title="删除 labelLine 配置"
          @click="clearLabelLine"
        >
          <SvgIcon :icon="Trash2" class="text-sm" />
        </Button>
        <Button
          v-else
          variant="outline"
          size="xs"
          class="h-7 px-2.5 text-xs"
          title="添加 labelLine 配置"
          @click="addLabelLine"
        >
          <SvgIcon :icon="Plus" class="mr-1 text-xs" />
          <span>添加</span>
        </Button>
      </div>
    </div>

    <CollapseTransition>
      <div v-if="hasLabelLine && props.modelValue?.show !== false" class="space-y-2.5 pt-1">
        <!-- Row 1: 引导线平滑Segmented + 图形上方显示Switch -->
        <div class="grid grid-cols-3 gap-2 items-end">
          <div class="col-span-2 space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label">平滑度</label>
            <SegmentedControl
              :model-value="smoothSelectValue"
              :options="[
                { value: 'false', label: '折线' },
                { value: 'true', label: '平滑' },
                { value: '0.2', label: '0.2' },
                { value: '0.5', label: '0.5' }
              ]"
              @update:model-value="handleSmoothChange(String($event))"
            />
          </div>
          <div class="flex items-center justify-between rounded border border-border/70 bg-background/60 px-2 py-1.5">
            <label class="text-sm font-medium inspector-label" title="显示在图形上方 (showAbove)">置顶</label>
            <Switch
              :model-value="Boolean(props.modelValue?.showAbove)"
              @update:model-value="updateField('showAbove', $event)"
            />
          </div>
        </div>

        <!-- Row 2: 第一段长 + 第二段长 + 最小夹角 + 法线夹角 -->
        <div class="grid grid-cols-2 gap-2">
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="第一段引导线长度 (length)">
              一段长 (px)
            </label>
            <UnitInput
              :model-value="props.modelValue?.length ?? 15"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              @update:model-value="updateField('length', clampNumber($event, 0, 200, 15))"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="第二段引导线长度 (length2)">
              二段长 (px)
            </label>
            <UnitInput
              :model-value="props.modelValue?.length2 ?? 15"
              unit="px"
              :unit-options="PX_ONLY_UNIT_OPTIONS"
              :min="0"
              @update:model-value="updateField('length2', clampNumber($event, 0, 200, 15))"
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="引导线两端最小夹角 (minTurnAngle, 0~180°)">
              最小拐角 (°)
            </label>
            <Input
              type="number"
              min="0"
              max="180"
              placeholder="0~180"
              :model-value="props.modelValue?.minTurnAngle ?? ''"
              @update:model-value="
                updateField(
                  'minTurnAngle',
                  String($event).trim() === ''
                    ? undefined
                    : clampNumber($event, 0, 180, 0)
                )
              "
            />
          </div>
          <div class="space-y-1 min-w-0">
            <label class="block truncate text-sm font-medium inspector-label" title="与扇区法线最大夹角 (maxSurfaceAngle, 0~180°)">
              最大法角 (°)
            </label>
            <Input
              type="number"
              min="0"
              max="180"
              placeholder="0~180"
              :model-value="props.modelValue?.maxSurfaceAngle ?? ''"
              @update:model-value="
                updateField(
                  'maxSurfaceAngle',
                  String($event).trim() === ''
                    ? undefined
                    : clampNumber($event, 0, 180, 0)
                )
              "
            />
          </div>
        </div>

        <!-- 复用线条样式子组件配置 labelLine.lineStyle -->
        <SeriesLineStyleEditor
          :model-value="props.modelValue?.lineStyle"
          :series-index="props.seriesIndex"
          title="引导线样式 (lineStyle)"
          @update:model-value="handleInnerLineStyleUpdate"
          @change="emit('change')"
        />
      </div>
    </CollapseTransition>
  </div>
</template>
