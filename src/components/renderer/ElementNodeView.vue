<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import * as echarts from 'echarts'
import { ensureEchartsExtensions } from '@/core/option/echartsExtensions'
import { OptionMerger } from '@/core/option/OptionMerger'
import { propagateBaseTextStyle } from '@/core/option/textStylePropagation'
import { buildGlobalVariableMap } from '@/core/engine/GlobalVariableRuntime'
import type { EChartsOptionRecord } from '@/types/schema'
import { toBorderDataVConfig } from '@/core/elements/DataVElement'
import { ChartElement } from '@/core/elements/ChartElement'
import { TextElement } from '@/core/elements/TextElement'
import { SvgElement } from '@/core/elements/SvgElement'
import { DatePickerElement, resolveDatePickerTheme } from '@/core/elements/DatePickerElement'
import DataVNodeRenderer from '@/components/datav/DataVNodeRenderer.vue'
import DatePickerView from '@/components/ui/DatePickerView.vue'
import type { ElementNodeViewProps } from './types'

const props = withDefaults(defineProps<ElementNodeViewProps>(), {
  interactive: false,
  globalFontFamily: ''
})

const emit = defineEmits<{
  (e: 'date-change', element: DatePickerElement, value: string | [string, string] | null): void
}>()

function handleDatePickerUpdate(val: string | [string, string] | null) {
  if (props.element instanceof DatePickerElement) {
    props.element.datePickerConfig.value = val
    emit('date-change', props.element, val)
  }
}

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
const resolvedGlobalVars = computed(() => buildGlobalVariableMap(props.globalVariables))

const elementBorderDatavConfig = computed(() =>
  toBorderDataVConfig(props.element.style.borderConfig)
)

const datePickerInheritedTheme = computed(() => {
  if (!(props.element instanceof DatePickerElement)) return null
  if (props.element.datePickerConfig.inheritGlobalTheme === false) return null
  return resolveDatePickerTheme(
    props.element.datePickerConfig,
    props.globalOption,
    props.globalFontFamily
  )
})

const containerStyle = computed(() => {
  const s = props.element.style
  const bc = s.borderConfig
  const hasBorderBox = Boolean(bc && bc.variant)
  const dpTheme = datePickerInheritedTheme.value
  const layoutMap: Record<string, string> = {
    free: 'flex flex-col',
    'flex-center': 'flex items-center justify-center',
    'flex-between': 'flex flex-col justify-between',
    grid: 'grid place-items-center'
  }
  const padValue = hasBorderBox
    ? `${bc!.paddingTop ?? s.padding ?? 0}px ${bc!.paddingRight ?? s.padding ?? 0}px ${bc!.paddingBottom ?? s.padding ?? 0}px ${bc!.paddingLeft ?? s.padding ?? 0}px`
    : `${s.padding ?? 0}px`

  const effectiveBorderWidth = dpTheme
    ? (s.borderWidth ?? 0) > 0
      ? s.borderWidth
      : 1
    : (s.borderWidth ?? 0)

  return {
    className: layoutMap[s.layoutMode] || 'flex flex-col',
    style: {
      backgroundColor: dpTheme ? dpTheme.surfaceBg : s.backgroundColor || 'transparent',
      backgroundImage: s.backgroundImage ? `url(${s.backgroundImage})` : undefined,
      backgroundSize: s.backgroundSize || 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      borderRadius: `${s.borderRadius ?? 0}px`,
      borderWidth: `${effectiveBorderWidth}px`,
      borderStyle: effectiveBorderWidth > 0 ? 'solid' : 'none',
      borderColor: dpTheme ? dpTheme.borderColor : s.borderColor || 'transparent',
      padding: padValue,
      opacity: s.opacity ?? 1
    }
  }
})

const textDisplayContent = computed(() => {
  if (props.element instanceof TextElement) {
    return props.element.resolveDisplayContent(
      runtimePayload.value,
      currentNow.value,
      resolvedGlobalVars.value
    )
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

async function renderChart() {
  if (!(props.element instanceof ChartElement)) return
  if (!chartDomRef.value) return

  const finalOption = props.element.resolveOption(
    props.globalOption,
    runtimePayload.value,
    undefined,
    resolvedGlobalVars.value
  )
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
    props.globalVariables,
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

    <!-- Shadcn-UI Date Picker Element -->
    <template v-else-if="props.element.type === 'date-picker'">
      <div class="relative z-10 h-full w-full">
        <DatePickerView
          :config="props.element.datePickerConfig"
          :global-option="props.globalOption"
          :global-font-family="props.globalFontFamily"
          :interactive="props.interactive"
          @update:value="handleDatePickerUpdate"
        />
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
