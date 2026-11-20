<script setup lang="ts">
import { computed } from 'vue'
import {
  SERIES_TYPE_OPTIONS,
  SYMBOL_OPTIONS,
  LABEL_POSITION_OPTIONS
} from '@/libs/options'
import { getNestedValue, setNestedValue } from '@/utils/objectPath'
import Input from '@/components/ui/Input.vue'
import Select from '@/components/ui/Select.vue'
import Switch from '@/components/ui/Switch.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import CollapseTransition from '@/components/ui/CollapseTransition.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'
import SeriesItemStyleEditor from './SeriesItemStyleEditor.vue'
import type { SeriesItemStyleConfig } from '@/types/schema'
import type { SeriesItemEditorProps } from './types'

const props = defineProps<SeriesItemEditorProps>()
const emit = defineEmits<{
  (e: 'change'): void
}>()

const seriesTypeOptions = SERIES_TYPE_OPTIONS
const symbolOptions = SYMBOL_OPTIONS
const labelPositionOptions = LABEL_POSITION_OPTIONS

function getNested(path: string[], fallback: any = undefined) {
  return getNestedValue(props.seriesItem, path, fallback)
}

function setNested(path: string[], value: any) {
  setNestedValue(props.seriesItem, path, value)
  emit('change')
}

const hasAreaStyle = computed(() => {
  return Boolean(props.seriesItem.areaStyle && typeof props.seriesItem.areaStyle === 'object')
})

function toggleAreaStyle(enabled: boolean) {
  if (enabled) {
    props.seriesItem.areaStyle = { opacity: 0.25 }
  } else {
    delete props.seriesItem.areaStyle
  }
  emit('change')
}

function handleItemStyleUpdate(val: SeriesItemStyleConfig | undefined) {
  if (val === undefined) {
    delete props.seriesItem.itemStyle
  } else {
    props.seriesItem.itemStyle = val
  }
}

const pieInnerRadius = computed({
  get() {
    const r = props.seriesItem.radius
    if (Array.isArray(r)) return String(r[0] ?? '0%')
    return '0%'
  },
  set(val: string) {
    const r = Array.isArray(props.seriesItem.radius)
      ? [...props.seriesItem.radius]
      : ['0%', props.seriesItem.radius || '70%']
    r[0] = val
    props.seriesItem.radius = r
    emit('change')
  }
})

const pieOuterRadius = computed({
  get() {
    const r = props.seriesItem.radius
    if (Array.isArray(r)) return String(r[1] ?? '70%')
    return String(r ?? '70%')
  },
  set(val: string) {
    const r = Array.isArray(props.seriesItem.radius)
      ? [...props.seriesItem.radius]
      : ['0%', '70%']
    r[1] = val
    props.seriesItem.radius = r
    emit('change')
  }
})

const seriesDataJson = computed({
  get() {
    return JSON.stringify(props.seriesItem.data ?? [], null, 2)
  },
  set(val: string) {
    try {
      const parsed = JSON.parse(val)
      if (Array.isArray(parsed)) {
        props.seriesItem.data = parsed
        emit('change')
      }
    } catch {
      // ignore invalid json
    }
  }
})
</script>

<template>
  <div class="space-y-3 text-sm">
    <!-- 1. Basic Series Metadata -->
    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1.5">
        <label class="text-xs text-muted-foreground">系列名称 (series.name)</label>
        <Input
          :model-value="props.seriesItem.name || ''"
          placeholder="如：营收额"
          @update:model-value="props.seriesItem.name = String($event); emit('change')"
        />
      </div>
      <div class="space-y-1.5">
        <label class="text-xs text-muted-foreground">图表类型 (series.type)</label>
        <Select
          :model-value="props.seriesItem.type || 'bar'"
          :options="seriesTypeOptions"
          @update:model-value="props.seriesItem.type = $event; emit('change')"
        />
      </div>
    </div>

    <div class="grid grid-cols-2 gap-2.5">
      <div class="space-y-1.5">
        <label class="text-xs text-muted-foreground">取色策略 (colorBy)</label>
        <Select
          :model-value="props.seriesItem.colorBy || 'series'"
          :options="[
            { label: '按系列取色 (series)', value: 'series' },
            { label: '按数据项取色 (data)', value: 'data' }
          ]"
          @update:model-value="props.seriesItem.colorBy = $event; emit('change')"
        />
      </div>
      <div class="space-y-1.5">
        <label class="text-xs text-muted-foreground">高亮聚焦 (emphasis.focus)</label>
        <Select
          :model-value="getNested(['emphasis', 'focus'], 'none')"
          :options="[
            { label: '不淡出其他 (none)', value: 'none' },
            { label: '聚焦当前系列 (series)', value: 'series' },
            { label: '聚焦当前图形 (self)', value: 'self' }
          ]"
          @update:model-value="setNested(['emphasis', 'focus'], $event)"
        />
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2A. BAR CHART SPECIFIC OPTIONS (type === 'bar')            -->
    <!-- ========================================================= -->
    <div
      v-if="props.seriesItem.type === 'bar'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">柱状图专属参数 (series-bar)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">柱条宽度 (barWidth)</label>
          <Input
            :model-value="props.seriesItem.barWidth ?? '42%'"
            placeholder="42% 或 24"
            @update:model-value="props.seriesItem.barWidth = String($event); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">堆叠分组 (stack)</label>
          <Input
            :model-value="props.seriesItem.stack ?? ''"
            placeholder="留空不堆叠，如 total"
            @update:model-value="props.seriesItem.stack = String($event) || undefined; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">柱间距离 (barGap)</label>
          <Input
            :model-value="props.seriesItem.barGap ?? '20%'"
            placeholder="20% 或 -100%"
            @update:model-value="props.seriesItem.barGap = String($event); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">最大柱宽 (barMaxWidth)</label>
          <Input
            type="number"
            :model-value="props.seriesItem.barMaxWidth ?? 60"
            @update:model-value="props.seriesItem.barMaxWidth = Number($event); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">最小柱高 (barMinHeight)</label>
          <Input
            type="number"
            min="0"
            :model-value="props.seriesItem.barMinHeight ?? 0"
            @update:model-value="props.seriesItem.barMinHeight = Number($event); emit('change')"
          />
        </div>
        <div class="flex items-center justify-between pt-4">
          <span class="text-xs text-muted-foreground">动态排序 (realtimeSort)</span>
          <Switch
            :model-value="Boolean(props.seriesItem.realtimeSort)"
            @update:model-value="props.seriesItem.realtimeSort = $event; emit('change')"
          />
        </div>
      </div>

      <div class="flex items-center justify-between pt-1">
        <span class="text-xs text-muted-foreground">显示柱条背景槽 (showBackground)</span>
        <Switch
          :model-value="Boolean(props.seriesItem.showBackground)"
          @update:model-value="props.seriesItem.showBackground = $event; emit('change')"
        />
      </div>
      <div v-if="props.seriesItem.showBackground" class="space-y-1">
        <label class="text-xs text-muted-foreground">背景槽颜色 (backgroundStyle.color)</label>
        <ColorPicker
          :model-value="getNested(['backgroundStyle', 'color'], 'rgba(161, 161, 170, 0.1)')"
          @update:model-value="setNested(['backgroundStyle', 'color'], $event)"
        />
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2B. LINE CHART SPECIFIC OPTIONS (type === 'line')          -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'line'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">折线图专属参数 (series-line)</div>
      <div class="flex items-center justify-between">
        <span class="text-xs text-muted-foreground">平滑曲线 (smooth)</span>
        <Switch
          :model-value="Boolean(props.seriesItem.smooth)"
          @update:model-value="props.seriesItem.smooth = $event; emit('change')"
        />
      </div>
      <div class="flex items-center justify-between">
        <span class="text-xs text-muted-foreground">显示数据拐点标记 (showSymbol)</span>
        <Switch
          :model-value="props.seriesItem.showSymbol !== false"
          @update:model-value="props.seriesItem.showSymbol = $event; emit('change')"
        />
      </div>
      <div class="flex items-center justify-between">
        <span class="text-xs text-muted-foreground">连接空数据点 (connectNulls)</span>
        <Switch
          :model-value="Boolean(props.seriesItem.connectNulls)"
          @update:model-value="props.seriesItem.connectNulls = $event; emit('change')"
        />
      </div>
      <div class="space-y-1">
        <label class="text-xs text-muted-foreground">堆叠分组 (stack，留空不堆叠)</label>
        <Input
          :model-value="props.seriesItem.stack ?? ''"
          placeholder="如：total"
          @update:model-value="props.seriesItem.stack = String($event) || undefined; emit('change')"
        />
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">拐点形状 (symbol)</label>
          <Select
            :model-value="props.seriesItem.symbol || 'circle'"
            :options="symbolOptions"
            @update:model-value="props.seriesItem.symbol = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">拐点大小 (symbolSize)</label>
          <Input
            type="number"
            :model-value="props.seriesItem.symbolSize ?? 6"
            @update:model-value="props.seriesItem.symbolSize = Number($event); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">线条宽度 (lineStyle.width)</label>
          <Input
            type="number"
            step="0.5"
            :model-value="getNested(['lineStyle', 'width'], 2.5)"
            @update:model-value="setNested(['lineStyle', 'width'], Number($event))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">线条类型 (lineStyle.type)</label>
          <Select
            :model-value="getNested(['lineStyle', 'type'], 'solid')"
            :options="[
              { label: '实线 (solid)', value: 'solid' },
              { label: '虚线 (dashed)', value: 'dashed' },
              { label: '点线 (dotted)', value: 'dotted' }
            ]"
            @update:model-value="setNested(['lineStyle', 'type'], $event)"
          />
        </div>
      </div>

      <div class="space-y-1">
        <label class="text-xs text-muted-foreground">阶梯线模式 (step)</label>
        <Select
          :model-value="String(props.seriesItem.step || 'false')"
          :options="[
            { label: '普通连线 (false)', value: 'false' },
            { label: '当前点拐弯 (start)', value: 'start' },
            { label: '中间点拐弯 (middle)', value: 'middle' },
            { label: '下一点拐弯 (end)', value: 'end' }
          ]"
          @update:model-value="
            props.seriesItem.step = $event === 'false' ? false : $event;
            emit('change')
          "
        />
      </div>

      <!-- Area Style Toggle -->
      <div class="flex items-center justify-between pt-1">
        <span class="text-xs text-muted-foreground">启用面积填充 (areaStyle)</span>
        <Switch :model-value="hasAreaStyle" @update:model-value="toggleAreaStyle" />
      </div>
      <div v-if="hasAreaStyle" class="space-y-2 pt-1">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">面积填充色 (areaStyle.color)</label>
          <ColorPicker
            :model-value="getNested(['areaStyle', 'color'], 'rgba(59, 130, 246, 0.25)')"
            @update:model-value="setNested(['areaStyle', 'color'], $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">面积透明度 (areaStyle.opacity 0~1)</label>
          <Input
            type="number"
            step="0.05"
            min="0"
            max="1"
            :model-value="getNested(['areaStyle', 'opacity'], 0.3)"
            @update:model-value="setNested(['areaStyle', 'opacity'], Number($event))"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2C. PIE CHART SPECIFIC OPTIONS (type === 'pie')            -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'pie'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">饼图/环形/玫瑰图专属参数 (series-pie)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">内半径 (radius[0])</label>
          <Input v-model="pieInnerRadius" placeholder="0% 或 42%" />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">外半径 (radius[1])</label>
          <Input v-model="pieOuterRadius" placeholder="70%" />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">玫瑰图模式 (roseType)</label>
          <Select
            :model-value="String(props.seriesItem.roseType || 'false')"
            :options="[
              { label: '常规饼图/环图 (false)', value: 'false' },
              { label: '圆心角+半径玫瑰 (radius)', value: 'radius' },
              { label: '等角半径玫瑰 (area)', value: 'area' }
            ]"
            @update:model-value="
              props.seriesItem.roseType = $event === 'false' ? false : $event;
              emit('change')
            "
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">扇区间隙角 (padAngle)</label>
          <Input
            type="number"
            min="0"
            max="20"
            :model-value="props.seriesItem.padAngle ?? 0"
            @update:model-value="props.seriesItem.padAngle = Number($event); emit('change')"
          />
        </div>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-xs text-muted-foreground">显示视觉引导线 (labelLine.show)</span>
        <Switch
          :model-value="getNested(['labelLine', 'show'], true)"
          @update:model-value="setNested(['labelLine', 'show'], $event)"
        />
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">起始角度 (startAngle)</label>
          <Input
            type="number"
            :model-value="props.seriesItem.startAngle ?? 90"
            @update:model-value="props.seriesItem.startAngle = Number($event); emit('change')"
          />
        </div>
        <div class="flex items-center justify-between pt-4">
          <span class="text-xs text-muted-foreground">顺时针排布</span>
          <Switch
            :model-value="props.seriesItem.clockwise ?? true"
            @update:model-value="props.seriesItem.clockwise = $event; emit('change')"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2C-2. SCATTER / EFFECT SCATTER (scatter / effectScatter)  -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'scatter' || props.seriesItem.type === 'effectScatter'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">散点图专属参数 (series-{{ props.seriesItem.type }})</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">点形状 (symbol)</label>
          <Select
            :model-value="props.seriesItem.symbol || 'circle'"
            :options="symbolOptions"
            @update:model-value="props.seriesItem.symbol = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">点大小 (symbolSize)</label>
          <Input
            type="number"
            min="2"
            :model-value="typeof props.seriesItem.symbolSize === 'number' ? props.seriesItem.symbolSize : 10"
            @update:model-value="props.seriesItem.symbolSize = Number($event); emit('change')"
          />
        </div>
      </div>
      <div v-if="props.seriesItem.type === 'effectScatter'" class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">波纹缩放 (rippleEffect.scale)</label>
          <Input
            type="number"
            step="0.5"
            min="1"
            :model-value="getNested(['rippleEffect', 'scale'], 2.5)"
            @update:model-value="setNested(['rippleEffect', 'scale'], Number($event))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">波纹绘制 (brushType)</label>
          <Select
            :model-value="getNested(['rippleEffect', 'brushType'], 'stroke')"
            :options="[
              { label: '空心波纹 (stroke)', value: 'stroke' },
              { label: '实心填充 (fill)', value: 'fill' }
            ]"
            @update:model-value="setNested(['rippleEffect', 'brushType'], $event)"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2C-3. FUNNEL CHART SPECIFIC OPTIONS (type === 'funnel')   -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'funnel'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">漏斗图专属参数 (series-funnel)</div>
      <div class="grid grid-cols-3 gap-2">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">排序 (sort)</label>
          <Select
            :model-value="props.seriesItem.sort || 'descending'"
            :options="[
              { label: '降序 (descending)', value: 'descending' },
              { label: '升序 (ascending)', value: 'ascending' },
              { label: '按数据 (none)', value: 'none' }
            ]"
            @update:model-value="props.seriesItem.sort = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">对齐 (funnelAlign)</label>
          <Select
            :model-value="props.seriesItem.funnelAlign || 'center'"
            :options="[
              { label: '居中 (center)', value: 'center' },
              { label: '居左 (left)', value: 'left' },
              { label: '居右 (right)', value: 'right' }
            ]"
            @update:model-value="props.seriesItem.funnelAlign = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">间距 (gap)</label>
          <Input
            type="number"
            min="0"
            :model-value="props.seriesItem.gap ?? 2"
            @update:model-value="props.seriesItem.gap = Number($event); emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">最小宽度 (minSize)</label>
          <Input
            :model-value="props.seriesItem.minSize ?? '0%'"
            @update:model-value="props.seriesItem.minSize = String($event); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">最大宽度 (maxSize)</label>
          <Input
            :model-value="props.seriesItem.maxSize ?? '100%'"
            @update:model-value="props.seriesItem.maxSize = String($event); emit('change')"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2C-4. GRAPH / SANKEY / TREE / TREEMAP / SUNBURST          -->
    <!-- ========================================================= -->
    <div
      v-else-if="['graph', 'sankey', 'tree', 'treemap', 'sunburst'].includes(props.seriesItem.type)"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">关系/层级图参数 (series-{{ props.seriesItem.type }})</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div v-if="props.seriesItem.type === 'graph' || props.seriesItem.type === 'tree'" class="space-y-1">
          <label class="text-xs text-muted-foreground">布局方式 (layout)</label>
          <Select
            :model-value="props.seriesItem.layout || (props.seriesItem.type === 'tree' ? 'orthogonal' : 'none')"
            :options="
              props.seriesItem.type === 'tree'
                ? [
                    { label: '正交树 (orthogonal)', value: 'orthogonal' },
                    { label: '径向树 (radial)', value: 'radial' }
                  ]
                : [
                    { label: '自定义坐标 (none)', value: 'none' },
                    { label: '环形布局 (circular)', value: 'circular' },
                    { label: '力引导布局 (force)', value: 'force' }
                  ]
            "
            @update:model-value="props.seriesItem.layout = $event; emit('change')"
          />
        </div>
        <div v-if="props.seriesItem.type === 'sankey' || props.seriesItem.type === 'tree'" class="space-y-1">
          <label class="text-xs text-muted-foreground">方向 (orient)</label>
          <Select
            :model-value="props.seriesItem.orient || (props.seriesItem.type === 'sankey' ? 'horizontal' : 'LR')"
            :options="
              props.seriesItem.type === 'sankey'
                ? [
                    { label: '水平 (horizontal)', value: 'horizontal' },
                    { label: '垂直 (vertical)', value: 'vertical' }
                  ]
                : [
                    { label: '从左到右 (LR)', value: 'LR' },
                    { label: '从右到左 (RL)', value: 'RL' },
                    { label: '从上到下 (TB)', value: 'TB' },
                    { label: '从下到上 (BT)', value: 'BT' }
                  ]
            "
            @update:model-value="props.seriesItem.orient = $event; emit('change')"
          />
        </div>
        <div class="flex items-center justify-between pt-4">
          <span class="text-xs text-muted-foreground">允许缩放拖拽 (roam)</span>
          <Switch
            :model-value="Boolean(props.seriesItem.roam)"
            @update:model-value="props.seriesItem.roam = $event; emit('change')"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2C-5. RADAR & PICTORIAL BAR SPECIFIC OPTIONS              -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'radar'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">雷达图专属参数 (series-radar)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">拐点形状 (symbol)</label>
          <Select
            :model-value="props.seriesItem.symbol || 'circle'"
            :options="symbolOptions"
            @update:model-value="props.seriesItem.symbol = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">线条宽度 (lineStyle.width)</label>
          <Input
            type="number"
            step="0.5"
            :model-value="getNested(['lineStyle', 'width'], 2)"
            @update:model-value="setNested(['lineStyle', 'width'], Number($event))"
          />
        </div>
      </div>
      <div class="flex items-center justify-between pt-1">
        <span class="text-xs text-muted-foreground">启用雷达区域填充 (areaStyle)</span>
        <Switch :model-value="hasAreaStyle" @update:model-value="toggleAreaStyle" />
      </div>
    </div>

    <div
      v-else-if="props.seriesItem.type === 'pictorialBar'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">象形柱图专属参数 (series-pictorialBar)</div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">图形 (symbol)</label>
          <Select
            :model-value="props.seriesItem.symbol || 'roundRect'"
            :options="symbolOptions"
            @update:model-value="props.seriesItem.symbol = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">图形间隔 (symbolMargin)</label>
          <Input
            :model-value="props.seriesItem.symbolMargin ?? 2"
            @update:model-value="props.seriesItem.symbolMargin = Number($event); emit('change')"
          />
        </div>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-xs text-muted-foreground">重复平铺图形 (symbolRepeat)</span>
        <Switch
          :model-value="Boolean(props.seriesItem.symbolRepeat)"
          @update:model-value="props.seriesItem.symbolRepeat = $event; emit('change')"
        />
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 2D. GAUGE CHART SPECIFIC OPTIONS (type === 'gauge')        -->
    <!-- ========================================================= -->
    <div
      v-else-if="props.seriesItem.type === 'gauge'"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5"
    >
      <div class="text-xs font-semibold text-primary">仪表盘专属参数 (series-gauge)</div>
      <div class="grid grid-cols-3 gap-2">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">最小值 (min)</label>
          <Input
            type="number"
            :model-value="props.seriesItem.min ?? 0"
            @update:model-value="props.seriesItem.min = Number($event); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">最大值 (max)</label>
          <Input
            type="number"
            :model-value="props.seriesItem.max ?? 100"
            @update:model-value="props.seriesItem.max = Number($event); emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">刻度段数</label>
          <Input
            type="number"
            :model-value="props.seriesItem.splitNumber ?? 10"
            @update:model-value="props.seriesItem.splitNumber = Number($event); emit('change')"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">环宽 (progress.width)</label>
          <Input
            type="number"
            :model-value="getNested(['progress', 'width'], 10)"
            @update:model-value="
              setNested(['progress', 'width'], Number($event));
              setNested(['axisLine', 'lineStyle', 'width'], Number($event))
            "
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">详情格式 (detail.formatter)</label>
          <Input
            :model-value="getNested(['detail', 'formatter'], '{value}%')"
            @update:model-value="setNested(['detail', 'formatter'], String($event))"
          />
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- 3. COMMON LABEL, MARKERS & ITEM STYLE SETTINGS            -->
    <!-- ========================================================= -->
    <div
      v-if="['bar', 'line', 'scatter', 'effectScatter', 'candlestick'].includes(props.seriesItem.type)"
      class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2"
    >
      <div class="text-xs font-semibold text-foreground">标注点与标线 (markPoint & markLine)</div>
      <div class="flex items-center justify-between">
        <span class="text-xs text-muted-foreground">显示最大/最小值标注点 (markPoint)</span>
        <Switch
          :model-value="Boolean(props.seriesItem.markPoint)"
          @update:model-value="
            if ($event) {
              props.seriesItem.markPoint = { data: [{ type: 'max', name: '最大值' }, { type: 'min', name: '最小值' }] };
            } else {
              delete props.seriesItem.markPoint;
            }
            emit('change')
          "
        />
      </div>
      <div class="flex items-center justify-between">
        <span class="text-xs text-muted-foreground">显示平均值标线 (markLine)</span>
        <Switch
          :model-value="Boolean(props.seriesItem.markLine)"
          @update:model-value="
            if ($event) {
              props.seriesItem.markLine = { data: [{ type: 'average', name: '平均值' }] };
            } else {
              delete props.seriesItem.markLine;
            }
            emit('change')
          "
        />
      </div>
    </div>

    <div class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5">
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold text-foreground">数值标签 (series.label)</span>
        <Switch
          :model-value="Boolean(getNested(['label', 'show'], false))"
          @update:model-value="setNested(['label', 'show'], $event)"
        />
      </div>
      <CollapseTransition>
        <div v-if="getNested(['label', 'show'], false)" class="space-y-2 pt-1">
          <div class="grid grid-cols-2 gap-2">
            <div class="space-y-1">
              <label class="text-xs text-muted-foreground">位置 (position)</label>
              <Select
                :model-value="getNested(['label', 'position'], 'top')"
                :options="labelPositionOptions"
                @update:model-value="setNested(['label', 'position'], $event)"
              />
            </div>
            <div class="space-y-1">
              <label class="text-xs text-muted-foreground">字号 (fontSize)</label>
              <Input
                type="number"
                :model-value="getNested(['label', 'fontSize'], 12)"
                @update:model-value="setNested(['label', 'fontSize'], Number($event))"
              />
            </div>
          </div>
          <div class="space-y-1">
            <label class="text-xs text-muted-foreground">标签颜色 (label.color)</label>
            <ColorPicker
              :model-value="getNested(['label', 'color'], '#e4e4e7')"
              @update:model-value="setNested(['label', 'color'], $event)"
            />
          </div>
        </div>
      </CollapseTransition>
    </div>

    <SeriesItemStyleEditor
      :model-value="props.seriesItem.itemStyle"
      :series-index="props.index"
      @update:model-value="handleItemStyleUpdate"
      @change="emit('change')"
    />

    <!-- ========================================================= -->
    <!-- 4. SERIES DATA ARRAY (Hover Mask -> Click Modal Monaco)   -->
    <!-- ========================================================= -->
    <div class="space-y-1.5">
      <label class="text-xs font-medium text-muted-foreground">
        系列数据数组 (series[{{ props.index }}].data)
      </label>
      <MonacoCodeEditor
        v-model="seriesDataJson"
        language="json"
        height="110px"
        :title="`编辑系列 #${props.index + 1} (${props.seriesItem.name || props.seriesItem.type}) 的 data 数组`"
      />
    </div>
  </div>
</template>
