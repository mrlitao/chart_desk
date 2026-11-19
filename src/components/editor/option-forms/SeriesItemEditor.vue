<script setup lang="ts">
import { computed } from 'vue'
import Input from '@/components/ui/Input.vue'
import Select from '@/components/ui/Select.vue'
import Switch from '@/components/ui/Switch.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'

interface Props {
  seriesItem: Record<string, any>
  index: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'change'): void
}>()

const seriesTypeOptions = [
  { label: '柱状图 (bar)', value: 'bar' },
  { label: '折线/面积图 (line)', value: 'line' },
  { label: '饼图/环形/玫瑰图 (pie)', value: 'pie' },
  { label: '散点图 (scatter)', value: 'scatter' },
  { label: '涟漪特效散点 (effectScatter)', value: 'effectScatter' },
  { label: '雷达图 (radar)', value: 'radar' },
  { label: '仪表盘 (gauge)', value: 'gauge' },
  { label: '漏斗图 (funnel)', value: 'funnel' },
  { label: 'K线图 (candlestick)', value: 'candlestick' }
]

const symbolOptions = [
  { label: '实心圆 (circle)', value: 'circle' },
  { label: '空心圆 (emptyCircle)', value: 'emptyCircle' },
  { label: '矩形 (rect)', value: 'rect' },
  { label: '圆角矩形 (roundRect)', value: 'roundRect' },
  { label: '三角形 (triangle)', value: 'triangle' },
  { label: '菱形 (diamond)', value: 'diamond' },
  { label: '大头针 (pin)', value: 'pin' },
  { label: '箭头 (arrow)', value: 'arrow' },
  { label: '无标记 (none)', value: 'none' }
]

const labelPositionOptions = [
  { label: '顶部 (top)', value: 'top' },
  { label: '内部居中 (inside)', value: 'inside' },
  { label: '外部 (outside)', value: 'outside' },
  { label: '右侧 (right)', value: 'right' },
  { label: '左侧 (left)', value: 'left' },
  { label: '底部 (bottom)', value: 'bottom' },
  { label: '中心 (center)', value: 'center' }
]

function getNested(path: string[], fallback: any = undefined) {
  let cur: any = props.seriesItem
  for (const k of path) {
    if (cur == null || typeof cur !== 'object') return fallback
    cur = cur[k]
  }
  return cur !== undefined ? cur : fallback
}

function setNested(path: string[], value: any) {
  let cur: any = props.seriesItem
  for (let i = 0; i < path.length - 1; i++) {
    const k = path[i]
    if (cur[k] == null || typeof cur[k] !== 'object') {
      cur[k] = {}
    }
    cur = cur[k]
  }
  cur[path[path.length - 1]] = value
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
    <!-- 3. COMMON LABEL & ITEM STYLE SETTINGS                     -->
    <!-- ========================================================= -->
    <div class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5">
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold text-foreground">数值标签 (series.label)</span>
        <Switch
          :model-value="Boolean(getNested(['label', 'show'], false))"
          @update:model-value="setNested(['label', 'show'], $event)"
        />
      </div>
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
    </div>

    <div class="rounded-md border border-border bg-muted/20 p-2.5 space-y-2.5">
      <div class="text-xs font-semibold text-foreground">图形样式 (series.itemStyle)</div>
      <div class="space-y-1">
        <label class="text-xs text-muted-foreground">主图形颜色 (itemStyle.color)</label>
        <ColorPicker
          :model-value="getNested(['itemStyle', 'color'], '#3b82f6')"
          @update:model-value="setNested(['itemStyle', 'color'], $event)"
        />
      </div>
      <div class="grid grid-cols-3 gap-2">
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">圆角(Radius)</label>
          <Input
            type="number"
            :model-value="
              typeof getNested(['itemStyle', 'borderRadius'], 0) === 'number'
                ? getNested(['itemStyle', 'borderRadius'], 0)
                : 4
            "
            @update:model-value="setNested(['itemStyle', 'borderRadius'], Number($event))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">描边宽(px)</label>
          <Input
            type="number"
            :model-value="getNested(['itemStyle', 'borderWidth'], 0)"
            @update:model-value="setNested(['itemStyle', 'borderWidth'], Number($event))"
          />
        </div>
        <div class="space-y-1">
          <label class="text-xs text-muted-foreground">不透明度</label>
          <Input
            type="number"
            step="0.1"
            min="0"
            max="1"
            :model-value="getNested(['itemStyle', 'opacity'], 1)"
            @update:model-value="setNested(['itemStyle', 'opacity'], Number($event))"
          />
        </div>
      </div>
    </div>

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
