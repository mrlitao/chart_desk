<script setup lang="ts">
import { computed } from 'vue'
import {
  X_AXIS_TYPE_OPTIONS,
  Y_AXIS_TYPE_OPTIONS,
  LINE_TYPE_OPTIONS,
  PX_ONLY_UNIT_OPTIONS
} from '@/libs/options'
import { getNestedValue, setNestedValue } from '@/utils/objectPath'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import Select from '@/components/ui/Select.vue'
import Switch from '@/components/ui/Switch.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'

export interface AxisConfigEditorProps {
  axisType: 'xAxis' | 'yAxis'
  option: Record<string, any>
  globalOption?: Record<string, any>
  inheritGlobal?: boolean
}

const props = withDefaults(defineProps<AxisConfigEditorProps>(), {
  inheritGlobal: true
})

const emit = defineEmits<{
  (e: 'change'): void
}>()

function getNested<T>(path: string[], fallback: T): T {
  const fullPath = [props.axisType, ...path]
  const local = getNestedValue<T | undefined>(props.option, fullPath, undefined)
  if (local !== undefined) return local
  if (props.inheritGlobal && props.globalOption) {
    return getNestedValue(props.globalOption, fullPath, fallback)
  }
  return fallback
}

function setNested(path: string[], value: unknown) {
  setNestedValue(props.option, [props.axisType, ...path], value)
  emit('change')
}

const axisTypeOptions = computed(() =>
  props.axisType === 'xAxis' ? X_AXIS_TYPE_OPTIONS : Y_AXIS_TYPE_OPTIONS
)

const defaultAxisType = computed(() => (props.axisType === 'xAxis' ? 'category' : 'value'))

const categoryDataText = computed({
  get() {
    const data = getNested<unknown[] | null>(['data'], null)
    return Array.isArray(data) ? data.join(', ') : ''
  },
  set(val: string) {
    const arr = val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    setNested(['data'], arr)
  }
})
</script>

<template>
  <div class="space-y-2.5">
    <div class="flex items-center justify-between">
      <span class="text-muted-foreground">
        显示 {{ props.axisType === 'xAxis' ? 'X' : 'Y' }} 轴 ({{ props.axisType }}.show)
      </span>
      <Switch
        :model-value="getNested(['show'], true)"
        @update:model-value="setNested(['show'], $event)"
      />
    </div>

    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1">
        <label class="text-xs text-muted-foreground">坐标轴类型 (type)</label>
        <Select
          :model-value="getNested(['type'], defaultAxisType)"
          :options="axisTypeOptions"
          @update:model-value="setNested(['type'], $event)"
        />
      </div>
      <div class="space-y-1">
        <label class="text-xs text-muted-foreground">坐标轴名称 (name)</label>
        <Input
          :model-value="getNested(['name'], '')"
          :placeholder="props.axisType === 'xAxis' ? '如：月份 / 时间' : '如：单位(万元)'"
          @update:model-value="setNested(['name'], String($event))"
        />
      </div>

      <template v-if="props.axisType === 'xAxis'">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">标签旋转角 (rotate)</label>
          <Input
            type="number"
            min="-90"
            max="90"
            :model-value="getNested(['axisLabel', 'rotate'], 0)"
            @update:model-value="setNested(['axisLabel', 'rotate'], Number($event) || 0)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">标签字号</label>
          <UnitInput
            :model-value="getNested(['axisLabel', 'fontSize'], 12)"
            unit="px"
            :unit-options="PX_ONLY_UNIT_OPTIONS"
            :min="8"
            @update:model-value="setNested(['axisLabel', 'fontSize'], Number($event) || 12)"
          />
        </div>
      </template>

      <template v-else>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">轴位置 (position)</label>
          <Select
            :model-value="getNested(['position'], 'left')"
            :options="[
              { label: '左侧 (left)', value: 'left' },
              { label: '右侧 (right)', value: 'right' }
            ]"
            @update:model-value="setNested(['position'], $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">分割线样式</label>
          <Select
            :model-value="getNested(['splitLine', 'lineStyle', 'type'], 'dashed')"
            :options="LINE_TYPE_OPTIONS"
            @update:model-value="setNested(['splitLine', 'lineStyle', 'type'], $event)"
          />
        </div>
      </template>
    </div>

    <div v-if="getNested(['type'], defaultAxisType) === 'category'" class="space-y-1">
      <label class="text-xs text-muted-foreground">类目数据 (逗号分隔)</label>
      <Input v-model="categoryDataText" placeholder="1月, 2月, 3月, 4月, 5月, 6月" />
    </div>

    <template v-if="props.axisType === 'yAxis'">
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">刻度最小值 (min)</label>
          <Input
            :model-value="getNested(['min'], '')"
            placeholder="auto"
            @update:model-value="
              setNested(['min'], String($event).trim() === '' ? undefined : Number($event))
            "
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">刻度最大值 (max)</label>
          <Input
            :model-value="getNested(['max'], '')"
            placeholder="auto"
            @update:model-value="
              setNested(['max'], String($event).trim() === '' ? undefined : Number($event))
            "
          />
        </div>
      </div>
    </template>

    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1">
        <label class="block truncate text-xs text-muted-foreground">轴线颜色</label>
        <ColorPicker
          :model-value="getNested(['axisLine', 'lineStyle', 'color'], '#52525b')"
          @update:model-value="setNested(['axisLine', 'lineStyle', 'color'], $event)"
        />
      </div>
      <div class="space-y-1">
        <label class="block truncate text-xs text-muted-foreground">刻度文字颜色</label>
        <ColorPicker
          :model-value="getNested(['axisLabel', 'color'], '#a1a1aa')"
          @update:model-value="setNested(['axisLabel', 'color'], $event)"
        />
      </div>
    </div>

    <div v-if="props.axisType === 'xAxis'" class="flex items-center justify-between pt-1">
      <span class="text-xs text-muted-foreground">两侧留白 (boundaryGap)</span>
      <Switch
        :model-value="getNested(['boundaryGap'], true)"
        @update:model-value="setNested(['boundaryGap'], $event)"
      />
    </div>
    <div v-if="props.axisType === 'xAxis'" class="flex items-center justify-between">
      <span class="text-xs text-muted-foreground">显示坐标轴刻度 (axisTick.show)</span>
      <Switch
        :model-value="getNested(['axisTick', 'show'], true)"
        @update:model-value="setNested(['axisTick', 'show'], $event)"
      />
    </div>
    <div class="flex items-center justify-between">
      <span class="text-xs text-muted-foreground">
        显示{{ props.axisType === 'xAxis' ? '垂直' : '水平' }}网格分割线 (splitLine.show)
      </span>
      <Switch
        :model-value="Boolean(getNested(['splitLine', 'show'], props.axisType === 'yAxis'))"
        @update:model-value="setNested(['splitLine', 'show'], $event)"
      />
    </div>
    <div v-if="props.axisType === 'yAxis'" class="space-y-1">
      <label class="block truncate text-xs text-muted-foreground">分割线颜色</label>
      <ColorPicker
        :model-value="getNested(['splitLine', 'lineStyle', 'color'], '#27272a')"
        @update:model-value="setNested(['splitLine', 'lineStyle', 'color'], $event)"
      />
    </div>
  </div>
</template>
