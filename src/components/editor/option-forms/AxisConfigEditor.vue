<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Plus, Trash2 } from 'lucide-vue-next'
import {
  X_AXIS_TYPE_OPTIONS,
  Y_AXIS_TYPE_OPTIONS,
  X_AXIS_POSITION_OPTIONS,
  Y_AXIS_POSITION_OPTIONS,
  LINE_TYPE_OPTIONS,
  PX_ONLY_UNIT_OPTIONS
} from '@/libs/options'
import { getNestedValue, setNestedValue } from '@/utils/objectPath'
import Input from '@/components/ui/Input.vue'
import UnitInput from '@/components/ui/UnitInput.vue'
import Select from '@/components/ui/Select.vue'
import Switch from '@/components/ui/Switch.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import type { AxisConfigEditorProps } from './types'

const props = withDefaults(defineProps<AxisConfigEditorProps>(), {
  inheritGlobal: true
})

const emit = defineEmits<{
  (e: 'change'): void
}>()

const activeAxisIndex = ref(0)

const axisArray = computed<Record<string, any>[] | null>(() => {
  const val = props.option[props.axisType]
  return Array.isArray(val) ? val : null
})

const axisCount = computed(() => (axisArray.value ? axisArray.value.length : 1))

function addAxis() {
  const cur = props.option[props.axisType]
  const firstItem =
    cur && typeof cur === 'object' && !Array.isArray(cur)
      ? { type: getNested(['type'], defaultAxisType.value), ...cur }
      : { type: defaultAxisType.value }
  const firstPos = Array.isArray(cur) ? cur[0]?.position : firstItem.position
  const oppositePos =
    props.axisType === 'yAxis'
      ? firstPos === 'right'
        ? 'left'
        : 'right'
      : firstPos === 'top'
        ? 'bottom'
        : 'top'
  const nextItem: Record<string, any> = {
    type: defaultAxisType.value,
    position: oppositePos,
    axisLine: { onZero: false }
  }
  if (Array.isArray(cur)) {
    cur.push(nextItem)
    activeAxisIndex.value = cur.length - 1
  } else {
    props.option[props.axisType] = [firstItem, nextItem]
    activeAxisIndex.value = 1
  }
  emit('change')
}

function removeAxis(idx: number) {
  const cur = props.option[props.axisType]
  if (!Array.isArray(cur) || cur.length <= 1) return
  cur.splice(idx, 1)
  if (cur.length === 1) {
    props.option[props.axisType] = cur[0]
    activeAxisIndex.value = 0
  } else if (activeAxisIndex.value >= cur.length) {
    activeAxisIndex.value = cur.length - 1
  }
  const indexField = props.axisType === 'xAxis' ? 'xAxisIndex' : 'yAxisIndex'
  if (Array.isArray(props.option.series)) {
    for (const s of props.option.series) {
      if (s && typeof s === 'object' && typeof s[indexField] === 'number') {
        if (s[indexField] === idx) {
          delete s[indexField]
        } else if (s[indexField] > idx) {
          s[indexField] -= 1
        }
      }
    }
  }
  emit('change')
}

watch(
  () => axisArray.value?.length ?? 0,
  (len) => {
    if (len > 0 && activeAxisIndex.value >= len) {
      activeAxisIndex.value = 0
    }
  }
)

const NON_INHERITED_SECONDARY_AXIS_KEYS = new Set([
  'name',
  'position',
  'offset',
  'gridIndex',
  'data',
  'min',
  'max'
])

function getNested<T>(path: string[], fallback: T): T {
  const arr = axisArray.value
  if (arr) {
    const item = arr[activeAxisIndex.value]
    const local = item ? getNestedValue<T | undefined>(item, path, undefined) : undefined
    if (local !== undefined) return local
  } else {
    const local = getNestedValue<T | undefined>(props.option, [props.axisType, ...path], undefined)
    if (local !== undefined) return local
  }
  if (props.inheritGlobal && props.globalOption) {
    if (activeAxisIndex.value > 0 && path[0] && NON_INHERITED_SECONDARY_AXIS_KEYS.has(path[0])) {
      return fallback
    }
    return getNestedValue(props.globalOption, [props.axisType, ...path], fallback)
  }
  return fallback
}

function parseAxisBoundValue(raw: string | number): number | string | undefined {
  const trimmed = String(raw).trim()
  if (trimmed === '') return undefined
  if (trimmed === 'dataMin' || trimmed === 'dataMax') return trimmed
  const num = Number(trimmed)
  return Number.isFinite(num) ? num : undefined
}

function setNested(path: string[], value: unknown) {
  const arr = axisArray.value
  if (arr) {
    if (!arr[activeAxisIndex.value] || typeof arr[activeAxisIndex.value] !== 'object') {
      arr[activeAxisIndex.value] = {}
    }
    setNestedValue(arr[activeAxisIndex.value], path, value)
  } else {
    setNestedValue(props.option, [props.axisType, ...path], value)
  }
  emit('change')
}

const axisTypeOptions = computed(() =>
  props.axisType === 'xAxis' ? X_AXIS_TYPE_OPTIONS : Y_AXIS_TYPE_OPTIONS
)

const defaultAxisType = computed<string>(() => (props.axisType === 'xAxis' ? 'category' : 'value'))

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
    <div class="flex items-center justify-between gap-1.5 flex-wrap">
      <div class="flex items-center gap-1.5 flex-wrap">
        <button
          v-for="idx in axisCount"
          :key="idx"
          type="button"
          class="rounded border px-2 py-0.5 text-xs font-medium transition-colors cursor-pointer"
          :class="
            activeAxisIndex === idx - 1
              ? 'border-primary bg-primary/15 text-primary'
              : 'border-border bg-background text-muted-foreground hover:text-foreground'
          "
          @click="activeAxisIndex = idx - 1"
        >
          {{ props.axisType === 'xAxis' ? 'X轴' : 'Y轴' }} #{{ idx }}
        </button>
      </div>
      <div class="flex items-center gap-1">
        <button
          type="button"
          class="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-0.5 text-sm font-medium inspector-label hover:bg-accent cursor-pointer"
          :title="`新增${props.axisType === 'xAxis' ? 'X' : 'Y'}轴`"
          @click="addAxis"
        >
          <Plus class="h-3 w-3" />
          <span>新增</span>
        </button>
        <button
          v-if="axisCount > 1"
          type="button"
          class="inline-flex h-6 w-6 items-center justify-center rounded border border-border bg-background text-destructive hover:bg-destructive/10 cursor-pointer"
          title="删除当前坐标轴"
          @click="removeAxis(activeAxisIndex)"
        >
          <Trash2 class="h-3 w-3" />
        </button>
      </div>
    </div>

    <div class="flex items-center justify-between">
      <span class="text-sm font-medium inspector-label">
        显示 {{ props.axisType === 'xAxis' ? 'X' : 'Y' }} 轴 (show)
      </span>
      <Switch
        :model-value="getNested(['show'], true)"
        @update:model-value="setNested(['show'], $event)"
      />
    </div>

    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">坐标轴类型 (type)</label>
        <Select
          :model-value="getNested(['type'], defaultAxisType)"
          :options="axisTypeOptions"
          @update:model-value="setNested(['type'], $event)"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">坐标轴名称 (name)</label>
        <Input
          :model-value="getNested(['name'], '')"
          :placeholder="props.axisType === 'xAxis' ? '如：月份 / 时间' : '如：单位(万元)'"
          @update:model-value="setNested(['name'], String($event))"
        />
      </div>

      <template v-if="props.axisType === 'xAxis'">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">轴位置 (position)</label>
          <Select
            :model-value="getNested(['position'], activeAxisIndex === 0 ? 'bottom' : 'top')"
            :options="X_AXIS_POSITION_OPTIONS"
            @update:model-value="setNested(['position'], $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">标签旋转角 (rotate)</label>
          <Input
            type="number"
            min="-90"
            max="90"
            :model-value="getNested(['axisLabel', 'rotate'], 0)"
            @update:model-value="setNested(['axisLabel', 'rotate'], Number($event) || 0)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">标签字号</label>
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
          <label class="text-sm font-medium inspector-label">轴位置 (position)</label>
          <Select
            :model-value="getNested(['position'], activeAxisIndex === 0 ? 'left' : 'right')"
            :options="Y_AXIS_POSITION_OPTIONS"
            @update:model-value="setNested(['position'], $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">分割线样式</label>
          <Select
            :model-value="getNested(['splitLine', 'lineStyle', 'type'], 'dashed')"
            :options="LINE_TYPE_OPTIONS"
            @update:model-value="setNested(['splitLine', 'lineStyle', 'type'], $event)"
          />
        </div>
      </template>
    </div>

    <div v-if="getNested(['type'], defaultAxisType) === 'category'" class="space-y-1">
      <label class="text-sm font-medium inspector-label">类目数据 (逗号分隔)</label>
      <Input v-model="categoryDataText" placeholder="1月, 2月, 3月, 4月, 5月, 6月" />
    </div>

    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">所属网格索引 (gridIndex)</label>
        <Input
          type="number"
          min="0"
          step="1"
          placeholder="0"
          :model-value="getNested(['gridIndex'], 0)"
          @update:model-value="
            setNested(
              ['gridIndex'],
              String($event).trim() === ''
                ? undefined
                : Math.max(0, Math.floor(Number($event) || 0))
            )
          "
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">位置偏移 (offset)</label>
        <Input
          type="number"
          placeholder="0"
          :model-value="getNested(['offset'], 0)"
          @update:model-value="
            setNested(
              ['offset'],
              String($event).trim() === '' ? undefined : Number($event) || 0
            )
          "
        />
      </div>
    </div>

    <div class="flex items-center justify-between pt-0.5">
      <span
        class="text-sm font-medium inspector-label"
        title="若未关闭 onZero，position 在存在 0 刻度时可能无法生效"
      >
        轴线在 0 刻度上 (axisLine.onZero)
      </span>
      <Switch
        :model-value="getNested(['axisLine', 'onZero'], true)"
        @update:model-value="setNested(['axisLine', 'onZero'], $event)"
      />
    </div>

    <template
      v-if="
        props.axisType === 'yAxis' ||
        getNested(['type'], defaultAxisType) === 'value' ||
        getNested(['type'], defaultAxisType) === 'log'
      "
    >
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">刻度最小值 (min)</label>
          <Input
            :model-value="getNested(['min'], '')"
            placeholder="auto / dataMin"
            @update:model-value="setNested(['min'], parseAxisBoundValue($event))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">刻度最大值 (max)</label>
          <Input
            :model-value="getNested(['max'], '')"
            placeholder="auto / dataMax"
            @update:model-value="setNested(['max'], parseAxisBoundValue($event))"
          />
        </div>
      </div>
    </template>

    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1">
        <label class="block truncate text-sm font-medium inspector-label">轴线颜色</label>
        <ColorPicker
          :model-value="getNested(['axisLine', 'lineStyle', 'color'], '#52525b')"
          @update:model-value="setNested(['axisLine', 'lineStyle', 'color'], $event)"
        />
      </div>
      <div class="space-y-1">
        <label class="block truncate text-sm font-medium inspector-label">刻度文字颜色</label>
        <ColorPicker
          :model-value="getNested(['axisLabel', 'color'], '#a1a1aa')"
          @update:model-value="setNested(['axisLabel', 'color'], $event)"
        />
      </div>
    </div>

    <div v-if="props.axisType === 'xAxis'" class="flex items-center justify-between pt-1">
      <span class="text-sm font-medium inspector-label">两侧留白 (boundaryGap)</span>
      <Switch
        :model-value="getNested(['boundaryGap'], true)"
        @update:model-value="setNested(['boundaryGap'], $event)"
      />
    </div>
    <div v-if="props.axisType === 'xAxis'" class="flex items-center justify-between">
      <span class="text-sm font-medium inspector-label">显示坐标轴刻度 (axisTick.show)</span>
      <Switch
        :model-value="getNested(['axisTick', 'show'], true)"
        @update:model-value="setNested(['axisTick', 'show'], $event)"
      />
    </div>
    <div class="flex items-center justify-between">
      <span class="text-sm font-medium inspector-label">
        显示{{ props.axisType === 'xAxis' ? '垂直' : '水平' }}网格分割线 (splitLine.show)
      </span>
      <Switch
        :model-value="Boolean(getNested(['splitLine', 'show'], props.axisType === 'yAxis'))"
        @update:model-value="setNested(['splitLine', 'show'], $event)"
      />
    </div>
    <div v-if="props.axisType === 'yAxis'" class="space-y-1">
      <label class="block truncate text-sm font-medium inspector-label">分割线颜色</label>
      <ColorPicker
        :model-value="getNested(['splitLine', 'lineStyle', 'color'], '#27272a')"
        @update:model-value="setNested(['splitLine', 'lineStyle', 'color'], $event)"
      />
    </div>
  </div>
</template>
