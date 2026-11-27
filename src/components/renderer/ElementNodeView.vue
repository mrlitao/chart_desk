<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import * as echarts from 'echarts'
import { ensureEchartsExtensions } from '@/core/option/echartsExtensions'
import { OptionMerger } from '@/core/option/OptionMerger'
import type { DataVElementConfig, EChartsOptionRecord } from '@/types/schema'
import { ChartElement } from '@/core/elements/ChartElement'
import { TextElement } from '@/core/elements/TextElement'
import { SvgElement } from '@/core/elements/SvgElement'
import DataVNodeRenderer from '@/components/datav/DataVNodeRenderer.vue'
import type { ElementNodeViewProps } from './types'

const props = withDefaults(defineProps<ElementNodeViewProps>(), {
  interactive: false,
  globalFontFamily: ''
})

const snapshotCloner = new OptionMerger()
const chartDomRef = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null
let activeRenderer: 'canvas' | 'svg' | null = null
let lastRenderedOption: EChartsOptionRecord | null = null

function hasDeletedKeysOrShrunkArrays(prev: unknown, next: unknown): boolean {
  if (prev === null || typeof prev !== 'object') return false
  if (Array.isArray(prev)) {
    if (!Array.isArray(next) || next.length < prev.length) return true
    for (let i = 0; i < prev.length; i++) {
      if (hasDeletedKeysOrShrunkArrays(prev[i], next[i])) return true
    }
    return false
  }
  if (next === null || typeof next !== 'object' || Array.isArray(next)) return true
  const prevObj = prev as Record<string, unknown>
  const nextObj = next as Record<string, unknown>
  for (const key of Object.keys(prevObj)) {
    if (typeof prevObj[key] === 'function') continue
    if (prevObj[key] !== undefined && nextObj[key] === undefined) return true
    if (hasDeletedKeysOrShrunkArrays(prevObj[key], nextObj[key])) return true
  }
  return false
}
let resizeObserver: ResizeObserver | null = null
let unsubscribeData: (() => void) | null = null
let clockTimer: ReturnType<typeof setInterval> | null = null

const runtimePayload = ref<unknown>(undefined)
const currentNow = ref<Date>(new Date())

const elementBorderDatavConfig = computed<DataVElementConfig | null>(() => {
  const bc = props.element.style.borderConfig
  if (!bc || !bc.variant) return null
  return {
    datavType: 'border',
    variant: bc.variant,
    primaryColor: bc.primaryColor || '#38bdf8',
    secondaryColor: bc.secondaryColor || '#1d4ed8',
    backgroundColor: bc.backgroundColor || 'transparent',
    title: bc.title,
    titleWidth: bc.titleWidth,
    fontSize: bc.fontSize,
    textColor: bc.textColor,
    duration: bc.duration ?? 3,
    reverse: bc.reverse
  }
})

const containerStyle = computed(() => {
  const s = props.element.style
  const bc = s.borderConfig
  const hasBorderBox = Boolean(bc && bc.variant)
  const layoutMap: Record<string, string> = {
    free: 'flex flex-col',
    'flex-center': 'flex items-center justify-center',
    'flex-between': 'flex flex-col justify-between',
    grid: 'grid place-items-center'
  }
  const padValue = hasBorderBox
    ? `${bc!.paddingTop ?? s.padding ?? 0}px ${bc!.paddingRight ?? s.padding ?? 0}px ${bc!.paddingBottom ?? s.padding ?? 0}px ${bc!.paddingLeft ?? s.padding ?? 0}px`
    : `${s.padding ?? 0}px`

  return {
    className: layoutMap[s.layoutMode] || 'flex flex-col',
    style: {
      backgroundColor: s.backgroundColor || 'transparent',
      backgroundImage: s.backgroundImage ? `url(${s.backgroundImage})` : undefined,
      backgroundSize: s.backgroundSize || 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      borderRadius: `${s.borderRadius ?? 0}px`,
      borderWidth: `${s.borderWidth ?? 0}px`,
      borderStyle: (s.borderWidth ?? 0) > 0 ? 'solid' : 'none',
      borderColor: s.borderColor || 'transparent',
      padding: padValue,
      opacity: s.opacity ?? 1
    }
  }
})

const textDisplayContent = computed(() => {
  if (props.element instanceof TextElement) {
    return props.element.resolveDisplayContent(runtimePayload.value, currentNow.value)
  }
  return ''
})

const textInlineStyle = computed(() => {
  if (!(props.element instanceof TextElement)) return {}
  const t = props.element.textConfig
  const baseStyle: Record<string, string> = {
    fontFamily: t.fontFamily || props.globalFontFamily || 'inherit',
    fontSize: `${t.fontSize}px`,
    fontWeight: t.fontWeight,
    color: t.color,
    textAlign: t.textAlign,
    letterSpacing: `${t.letterSpacing}px`,
    lineHeight: String(t.lineHeight)
  }

  if (t.enableGradient) {
    const gradCss = props.element.buildGradientCss()
    if (gradCss) {
      baseStyle.backgroundImage = gradCss
      baseStyle.webkitBackgroundClip = 'text'
      baseStyle.backgroundClip = 'text'
      baseStyle.webkitTextFillColor = 'transparent'
      baseStyle.color = 'transparent'
    }
  }
  return baseStyle
})

const sanitizedElementSvg = computed(() => {
  if (!(props.element instanceof SvgElement)) return ''
  const raw = props.element.svgConfig.svgContent || ''
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
})

const svgInlineStyle = computed(() => {
  if (!(props.element instanceof SvgElement)) return {}
  const c = props.element.svgConfig
  return {
    color: c.strokeColor || '#3b82f6',
    backgroundColor: c.fillColor || 'transparent',
    ...(c.strokeWidth !== undefined ? { '--svg-el-stroke-width': String(c.strokeWidth) } : {})
  }
})

function setupClockTimer() {
  if (clockTimer) {
    clearInterval(clockTimer)
    clockTimer = null
  }
  if (props.element instanceof TextElement && props.element.textConfig.isDateTime) {
    currentNow.value = new Date()
    const interval = Math.max(200, Number(props.element.textConfig.refreshInterval || 1000))
    clockTimer = setInterval(() => {
      currentNow.value = new Date()
    }, interval)
  }
}

let disposed = false

function mergeTextStyleFallback(
  target: Record<string, any> | undefined,
  base: Record<string, any>,
  includeFontSize = true
): Record<string, any> {
  const next: Record<string, any> = target && typeof target === 'object' ? { ...target } : {}
  const keys = includeFontSize
    ? ['color', 'fontSize', 'fontFamily', 'fontWeight', 'fontStyle']
    : ['color', 'fontFamily', 'fontWeight', 'fontStyle']
  for (const k of keys) {
    if (base[k] !== undefined && next[k] === undefined) {
      next[k] = base[k]
    }
  }
  return next
}

function propagateBaseTextStyle(opt: EChartsOptionRecord): void {
  const ts = opt.textStyle
  if (!ts || typeof ts !== 'object') return

  if (opt.title) {
    const titles = Array.isArray(opt.title) ? opt.title : [opt.title]
    for (const t of titles) {
      if (t && typeof t === 'object') {
        t.textStyle = mergeTextStyleFallback(t.textStyle, ts, false)
        t.subtextStyle = mergeTextStyleFallback(t.subtextStyle, ts, false)
      }
    }
  }
  if (opt.legend) {
    const legends = Array.isArray(opt.legend) ? opt.legend : [opt.legend]
    for (const l of legends) {
      if (l && typeof l === 'object') {
        l.textStyle = mergeTextStyleFallback(l.textStyle, ts, true)
      }
    }
  }
  for (const axisKey of ['xAxis', 'yAxis', 'singleAxis', 'angleAxis', 'radiusAxis', 'xAxis3D', 'yAxis3D', 'zAxis3D'] as const) {
    const axis = opt[axisKey]
    if (!axis) continue
    const list = Array.isArray(axis) ? axis : [axis]
    for (const item of list) {
      if (!item || typeof item !== 'object') continue
      item.axisLabel = mergeTextStyleFallback(item.axisLabel, ts, true)
      item.nameTextStyle = mergeTextStyleFallback(item.nameTextStyle, ts, true)
    }
  }
  if (opt.grid3D && typeof opt.grid3D === 'object' && !Array.isArray(opt.grid3D)) {
    opt.grid3D.axisLabel = mergeTextStyleFallback(opt.grid3D.axisLabel, ts, true)
    opt.grid3D.nameTextStyle = mergeTextStyleFallback(opt.grid3D.nameTextStyle, ts, true)
  }
  if (opt.radar) {
    const radars = Array.isArray(opt.radar) ? opt.radar : [opt.radar]
    for (const r of radars) {
      if (r && typeof r === 'object') {
        r.axisName = mergeTextStyleFallback(r.axisName, ts, true)
      }
    }
  }
  if (opt.visualMap) {
    const vms = Array.isArray(opt.visualMap) ? opt.visualMap : [opt.visualMap]
    for (const vm of vms) {
      if (vm && typeof vm === 'object') {
        vm.textStyle = mergeTextStyleFallback(vm.textStyle, ts, true)
      }
    }
  }
  if (opt.calendar) {
    const cals = Array.isArray(opt.calendar) ? opt.calendar : [opt.calendar]
    for (const cal of cals) {
      if (cal && typeof cal === 'object') {
        cal.dayLabel = mergeTextStyleFallback(cal.dayLabel, ts, true)
        cal.monthLabel = mergeTextStyleFallback(cal.monthLabel, ts, true)
      }
    }
  }
  if (opt.parallel) {
    const pars = Array.isArray(opt.parallel) ? opt.parallel : [opt.parallel]
    for (const p of pars) {
      if (p && typeof p === 'object') {
        const pad = p.parallelAxisDefault && typeof p.parallelAxisDefault === 'object' ? p.parallelAxisDefault : {}
        pad.axisLabel = mergeTextStyleFallback(pad.axisLabel, ts, true)
        pad.nameTextStyle = mergeTextStyleFallback(pad.nameTextStyle, ts, true)
        p.parallelAxisDefault = pad
      }
    }
  }
  if (Array.isArray(opt.series)) {
    const defaultLabeledTypes = new Set([
      'pie',
      'funnel',
      'radar',
      'sankey',
      'tree',
      'treemap',
      'sunburst',
      'graph',
      'chord'
    ])
    for (const s of opt.series) {
      if (!s || typeof s !== 'object') continue
      if (s.label || defaultLabeledTypes.has(s.type)) {
        s.label = mergeTextStyleFallback(s.label, ts, true)
      }
      if (s.type === 'tree' && s.leaves && typeof s.leaves === 'object') {
        s.leaves.label = mergeTextStyleFallback(s.leaves.label, ts, true)
      }
      if (s.type === 'gauge') {
        s.detail = mergeTextStyleFallback(s.detail, ts, false)
        s.title = mergeTextStyleFallback(s.title, ts, false)
        s.axisLabel = mergeTextStyleFallback(s.axisLabel, ts, false)
      }
    }
  }
}

async function renderChart() {
  if (!(props.element instanceof ChartElement)) return
  if (!chartDomRef.value) return

  const finalOption = props.element.resolveOption(props.globalOption, runtimePayload.value)
  if (props.globalFontFamily && (!finalOption.textStyle || !finalOption.textStyle.fontFamily)) {
    finalOption.textStyle = {
      ...(finalOption.textStyle || {}),
      fontFamily: props.globalFontFamily
    }
  }
  propagateBaseTextStyle(finalOption)
  await ensureEchartsExtensions(finalOption)
  if (disposed || !chartDomRef.value) return
  const targetRenderer = props.element.renderer || 'canvas'
  if (chartInstance && activeRenderer !== targetRenderer) {
    chartInstance.dispose()
    chartInstance = null
    lastRenderedOption = null
  }
  if (!chartInstance) {
    chartInstance = echarts.init(chartDomRef.value, undefined, { renderer: targetRenderer })
    activeRenderer = targetRenderer
    lastRenderedOption = null
  }
  const rawOpts = props.element.setOptionOpts
  const needsFullReplace =
    Boolean(rawOpts?.notMerge) ||
    (lastRenderedOption !== null && hasDeletedKeysOrShrunkArrays(lastRenderedOption, finalOption))
  const setOptionOpts: echarts.SetOptionOpts = {
    notMerge: needsFullReplace,
    lazyUpdate: Boolean(rawOpts?.lazyUpdate),
    ...(!needsFullReplace && rawOpts?.replaceMerge !== undefined
      ? { replaceMerge: rawOpts.replaceMerge }
      : {})
  }
  try {
    chartInstance.setOption(finalOption, setOptionOpts)
    lastRenderedOption = snapshotCloner.clone(finalOption)
  } catch (err) {
    console.warn(`[ChartDesk] ECharts setOption error:`, err)
  }
}

function setupDataSubscription() {
  if (unsubscribeData) {
    unsubscribeData()
    unsubscribeData = null
  }
  runtimePayload.value = undefined

  const binding = props.element.dataBinding
  if (binding.mode === 'none') {
    renderChart()
    return
  }

  unsubscribeData = props.dataSources.bindElement(props.element.id, binding, (payload) => {
    runtimePayload.value = payload
    renderChart()
  })
}

onMounted(() => {
  setupDataSubscription()
  setupClockTimer()

  if (props.element instanceof ChartElement && chartDomRef.value) {
    resizeObserver = new ResizeObserver(() => {
      requestAnimationFrame(() => {
        if (!disposed) {
          chartInstance?.resize()
        }
      })
    })
    resizeObserver.observe(chartDomRef.value)
  }
})

watch(
  () => [
    props.globalOption,
    props.globalFontFamily,
    props.element instanceof ChartElement ? props.element.option : null,
    props.element instanceof ChartElement ? props.element.inheritGlobalOption : null,
    props.element instanceof ChartElement ? props.element.renderer : null,
    props.element instanceof ChartElement ? props.element.setOptionOpts : null
  ],
  () => {
    renderChart()
  },
  { deep: true }
)

watch(
  () =>
    props.element instanceof TextElement
      ? [props.element.textConfig.isDateTime, props.element.textConfig.refreshInterval]
      : null,
  () => {
    setupClockTimer()
  }
)

watch(
  () => props.element.dataBinding,
  () => {
    setupDataSubscription()
    renderChart()
  },
  { deep: true }
)

watch(
  () => [props.element.style.padding, props.element.style.borderConfig],
  () => {
    if (props.element instanceof ChartElement) {
      requestAnimationFrame(() => {
        if (!disposed) {
          chartInstance?.resize()
        }
      })
    }
  },
  { deep: true }
)

onBeforeUnmount(() => {
  disposed = true
  if (clockTimer) {
    clearInterval(clockTimer)
    clockTimer = null
  }
  if (unsubscribeData) {
    unsubscribeData()
    unsubscribeData = null
  }
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
    activeRenderer = null
  }
})
</script>

<template>
  <div
    class="relative h-full w-full overflow-hidden transition-colors"
    :class="containerStyle.className"
    :style="containerStyle.style"
  >
    <!-- Optional Component DataV Border Layer -->
    <div
      v-if="elementBorderDatavConfig"
      class="pointer-events-none absolute inset-0 z-0"
    >
      <DataVNodeRenderer :config="elementBorderDatavConfig" />
    </div>

    <!-- ECharts Element -->
    <template v-if="props.element.type === 'echarts'">
      <div
        ref="chartDomRef"
        class="relative z-10 h-full w-full min-h-0 min-w-0 flex-1"
        :class="props.interactive ? '' : 'pointer-events-none'"
      />
    </template>

    <!-- Text / DateTime Element (with Gradient Background-Clip Support) -->
    <template v-else-if="props.element.type === 'text'">
      <div
        class="relative z-10 flex h-full w-full items-center"
        :style="{
          justifyContent:
            props.element.textConfig.textAlign === 'center'
              ? 'center'
              : props.element.textConfig.textAlign === 'right'
                ? 'flex-end'
                : 'flex-start'
        }"
      >
        <div class="w-full break-words" :style="textInlineStyle">
          {{ textDisplayContent }}
        </div>
      </div>
    </template>

    <!-- SVG Icon Element -->
    <template v-else-if="props.element.type === 'svg'">
      <div
        class="relative z-10 flex h-full w-full items-center justify-center rounded-md p-2 svg-wrapper"
        :style="svgInlineStyle"
        v-html="sanitizedElementSvg"
      />
    </template>

    <!-- DataV Element (Border / Decoration / Button) -->
    <template v-else-if="props.element.type === 'datav'">
      <div class="relative z-10 h-full w-full">
        <DataVNodeRenderer :config="props.element.datavConfig" />
      </div>
    </template>
  </div>
</template>

<style scoped>
.svg-wrapper :deep(svg) {
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  stroke-width: var(--svg-el-stroke-width, 1.8);
}
</style>
