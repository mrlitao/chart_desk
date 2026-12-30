<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import * as echarts from 'echarts'
import { ensureEchartsExtensions } from '@/core/option/echartsExtensions'
import { OptionMerger } from '@/core/option/OptionMerger'
import { propagateBaseTextStyle } from '@/core/option/textStylePropagation'
import { buildGlobalVariableMap, buildScopeEntries } from '@/core/engine/GlobalVariableRuntime'
import { dispatchIframeBridgeMessage } from '@/core/bridge/iframeBridge'
import type { ControlOptionValue, EChartsOptionRecord } from '@/types/schema'
import { DataVElement, toBorderDataVConfig } from '@/core/elements/DataVElement'
import { ChartElement } from '@/core/elements/ChartElement'
import { TextElement } from '@/core/elements/TextElement'
import { SvgElement } from '@/core/elements/SvgElement'
import { DatePickerElement } from '@/core/elements/DatePickerElement'
import { InputElement } from '@/core/elements/InputElement'
import { PaginationElement } from '@/core/elements/PaginationElement'
import { RadioGroupElement } from '@/core/elements/RadioGroupElement'
import { TabsElement } from '@/core/elements/TabsElement'
import { ToggleGroupElement } from '@/core/elements/ToggleGroupElement'
import { TableElement } from '@/core/elements/TableElement'
import { ImageElement } from '@/core/elements/ImageElement'
import { VideoElement } from '@/core/elements/VideoElement'
import { IframeElement } from '@/core/elements/IframeElement'
import { resolveControlTheme } from '@/core/elements/controlTheme'
import type { BoundControlElementInstance } from '@/core/engine/CanvasModel'
import DataVNodeRenderer from '@/components/datav/DataVNodeRenderer.vue'
import { sanitizeSvgMarkup } from '@/utils/svg'
import { clampNumber } from '@/utils/unit'
import DatePickerView from '@/components/ui/DatePickerView.vue'
import InputControlView from '@/components/ui/InputControlView.vue'
import PaginationControlView from '@/components/ui/PaginationControlView.vue'
import RadioGroupControlView from '@/components/ui/RadioGroupControlView.vue'
import TabsControlView from '@/components/ui/TabsControlView.vue'
import ToggleGroupControlView from '@/components/ui/ToggleGroupControlView.vue'
import TableControlView from '@/components/ui/TableControlView.vue'
import ImageControlView from '@/components/ui/ImageControlView.vue'
import VideoControlView from '@/components/ui/VideoControlView.vue'
import IframeControlView from '@/components/ui/IframeControlView.vue'
import type { ElementNodeViewProps } from './types'

const props = withDefaults(defineProps<ElementNodeViewProps>(), {
  interactive: false,
  globalFontFamily: ''
})

const emit = defineEmits<{
  (e: 'date-change', element: DatePickerElement, value: string | [string, string] | null): void
  (e: 'control-change', element: BoundControlElementInstance): void
  (e: 'set-variable', name: string, value: unknown): void
}>()

function handleDatePickerUpdate(val: string | [string, string] | null) {
  if (props.element instanceof DatePickerElement) {
    props.element.datePickerConfig.value = val
    emit('date-change', props.element, val)
    emit('control-change', props.element)
  }
}

function handleInputUpdate(val: string | number) {
  if (props.element instanceof InputElement) {
    props.element.inputConfig.value = val
    emit('control-change', props.element)
  }
}

function handlePaginationUpdate(page: number) {
  if (props.element instanceof PaginationElement) {
    props.element.paginationConfig.currentPage = page
    emit('control-change', props.element)
  }
}

function handleRadioGroupUpdate(val: ControlOptionValue) {
  if (props.element instanceof RadioGroupElement) {
    props.element.radioGroupConfig.value = val
    emit('control-change', props.element)
  }
}

function handleTabsUpdate(val: ControlOptionValue) {
  if (props.element instanceof TabsElement) {
    props.element.tabsConfig.value = val
    emit('control-change', props.element)
  }
}

function handleToggleGroupUpdate(val: ControlOptionValue[]) {
  if (props.element instanceof ToggleGroupElement) {
    props.element.toggleGroupConfig.value = val
    emit('control-change', props.element)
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
let resizeRafId: number | null = null
let unsubscribeData: (() => void) | null = null
let clockTimer: ReturnType<typeof setInterval> | null = null
let renderSeq = 0

const runtimePayload = ref<unknown>(undefined)
const currentNow = ref<Date>(new Date())
const resolvedGlobalVars = computed(() => buildGlobalVariableMap(props.globalVariables))

const elementBorderDatavConfig = computed(() =>
  toBorderDataVConfig(props.element.style.borderConfig)
)

const controlInheritedContainerTheme = computed(() => {
  const el = props.element
  if (el instanceof DatePickerElement && el.datePickerConfig.inheritGlobalTheme !== false) {
    return resolveControlTheme(el.datePickerConfig, props.globalOption, props.globalFontFamily)
  }
  if (el instanceof InputElement && el.inputConfig.inheritGlobalTheme !== false) {
    return resolveControlTheme(el.inputConfig, props.globalOption, props.globalFontFamily)
  }
  if (el instanceof TabsElement && el.tabsConfig.inheritGlobalTheme !== false) {
    return resolveControlTheme(el.tabsConfig, props.globalOption, props.globalFontFamily)
  }
  if (el instanceof TableElement && el.tableConfig.inheritGlobalTheme !== false) {
    return resolveControlTheme(el.tableConfig, props.globalOption, props.globalFontFamily)
  }
  return null
})

const containerStyle = computed(() => {
  const s = props.element.style
  const bc = s.borderConfig
  const hasBorderBox = Boolean(bc && bc.variant)
  const dpTheme = controlInheritedContainerTheme.value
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
      backgroundImage: s.backgroundImage ? `url(${JSON.stringify(s.backgroundImage)})` : undefined,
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

const resolvedDataVConfig = computed(() => {
  if (!(props.element instanceof DataVElement)) return null
  return props.element.resolveRuntimeConfig(runtimePayload.value, resolvedGlobalVars.value)
})

const resolvedPaginationConfig = computed(() => {
  if (!(props.element instanceof PaginationElement)) return null
  return props.element.resolveRuntimeConfig(runtimePayload.value, resolvedGlobalVars.value)
})

const resolvedRadioGroupConfig = computed(() => {
  if (!(props.element instanceof RadioGroupElement)) return null
  return props.element.resolveRuntimeConfig(runtimePayload.value, resolvedGlobalVars.value)
})

const resolvedTabsConfig = computed(() => {
  if (!(props.element instanceof TabsElement)) return null
  return props.element.resolveRuntimeConfig(runtimePayload.value, resolvedGlobalVars.value)
})

const resolvedToggleGroupConfig = computed(() => {
  if (!(props.element instanceof ToggleGroupElement)) return null
  return props.element.resolveRuntimeConfig(runtimePayload.value, resolvedGlobalVars.value)
})

const resolvedTableConfig = computed(() => {
  if (!(props.element instanceof TableElement)) return null
  return props.element.resolveRuntimeConfig(runtimePayload.value, resolvedGlobalVars.value)
})

const resolvedImageConfig = computed(() => {
  if (!(props.element instanceof ImageElement)) return null
  return props.element.resolveRuntimeConfig(runtimePayload.value, resolvedGlobalVars.value)
})

const resolvedVideoConfig = computed(() => {
  if (!(props.element instanceof VideoElement)) return null
  return props.element.resolveRuntimeConfig(runtimePayload.value, resolvedGlobalVars.value)
})

const resolvedIframeConfig = computed(() => {
  if (!(props.element instanceof IframeElement)) return null
  return props.element.resolveRuntimeConfig(runtimePayload.value, resolvedGlobalVars.value)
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
  return sanitizeSvgMarkup(props.element.svgConfig.svgContent)
})

const svgInlineStyle = computed(() => {
  if (!(props.element instanceof SvgElement)) return {}
  const c = props.element.svgConfig
  return {
    color: c.strokeColor || '#3b82f6',
    backgroundColor: c.fillColor && c.fillColor !== 'none' ? c.fillColor : 'transparent',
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
    const interval = Math.floor(
      clampNumber(props.element.textConfig.refreshInterval, 200, 3_600_000, 1000)
    )
    clockTimer = setInterval(() => {
      currentNow.value = new Date()
    }, interval)
  }
}

let disposed = false

function scheduleChartResize() {
  if (disposed || resizeRafId !== null) return
  resizeRafId = requestAnimationFrame(() => {
    resizeRafId = null
    if (!disposed) {
      chartInstance?.resize()
    }
  })
}

let boundChartEvents: Array<{ eventName: string; handler: (...args: unknown[]) => void }> = []

function clearChartEvents() {
  if (chartInstance) {
    for (const item of boundChartEvents) {
      chartInstance.off(item.eventName, item.handler)
    }
  }
  boundChartEvents = []
}

function bindChartEvents() {
  clearChartEvents()
  if (!chartInstance || !props.interactive || !(props.element instanceof ChartElement)) return
  const events = props.element.events || []
  for (const evt of events) {
    if (!evt.enabled || !evt.eventName || !evt.handlerCode?.trim()) continue
    const code = evt.handlerCode.trim()
    const handler = (...args: unknown[]) => {
      const params = args[0]
      try {
        const varsObj = resolvedGlobalVars.value ?? {}
        const context = {
          chart: chartInstance,
          element: props.element,
          vars: varsObj,
          setVariable: (name: string, value: unknown) => emit('set-variable', name, value),
          postToIframe: (targetElementId: string, payload: unknown, type = 'CHART_EVENT') =>
            dispatchIframeBridgeMessage(targetElementId, payload, type),
          openUrl: (url: string, target = '_blank') => {
            if (typeof window !== 'undefined' && typeof url === 'string' && url.trim()) {
              window.open(url.trim(), target, 'noopener,noreferrer')
            }
          }
        }
        const scope = buildScopeEntries(varsObj, ['params', 'context', 'vars'])
        const fn = new Function('params', 'context', 'vars', ...scope.names, code)
        fn(params, context, varsObj, ...scope.values)
      } catch (err) {
        console.warn(`[ChartDesk] Chart event "${evt.eventName}" error:`, err)
      }
    }
    const query = evt.query?.trim()
    if (query) {
      chartInstance.on(evt.eventName, query, handler)
    } else {
      chartInstance.on(evt.eventName, handler)
    }
    boundChartEvents.push({ eventName: evt.eventName, handler })
  }
}

async function renderChart() {
  if (!(props.element instanceof ChartElement)) return
  if (!chartDomRef.value) return
  const seq = ++renderSeq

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
  try {
    await ensureEchartsExtensions(finalOption)
  } catch (err) {
    console.warn('[ChartDesk] Failed to load ECharts extension:', err)
    return
  }
  if (disposed || seq !== renderSeq || !chartDomRef.value) return
  const targetRenderer = props.element.renderer || 'canvas'
  if (chartInstance && activeRenderer !== targetRenderer) {
    chartInstance.dispose()
    chartInstance = null
    lastRenderedOption = null
  }
  try {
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
    chartInstance.setOption(finalOption, setOptionOpts)
    lastRenderedOption = snapshotCloner.clone(finalOption)
    bindChartEvents()
  } catch (err) {
    console.warn(`[ChartDesk] ECharts render error:`, err)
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
    if (disposed) return
    runtimePayload.value = payload
    renderChart()
  })
}

onMounted(() => {
  setupDataSubscription()
  setupClockTimer()

  if (props.element instanceof ChartElement && chartDomRef.value) {
    resizeObserver = new ResizeObserver(() => {
      scheduleChartResize()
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
    props.element instanceof ChartElement ? props.element.setOptionOpts : null,
    props.element instanceof ChartElement ? props.element.events : null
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
      scheduleChartResize()
    }
  },
  { deep: true }
)

onBeforeUnmount(() => {
  disposed = true
  if (resizeRafId !== null) {
    cancelAnimationFrame(resizeRafId)
    resizeRafId = null
  }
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
    clearChartEvents()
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
    <!-- Optional Element Container Background Video -->
    <video
      v-if="props.element.style.backgroundVideo"
      :src="props.element.style.backgroundVideo"
      autoplay
      loop
      muted
      playsinline
      class="pointer-events-none absolute inset-0 z-0 h-full w-full"
      :style="{
        objectFit: props.element.style.backgroundVideoFit || 'cover',
        opacity: props.element.style.backgroundVideoOpacity ?? 1
      }"
    />

    <!-- Optional Component DataV Border Layer -->
    <div
      v-if="elementBorderDatavConfig"
      class="pointer-events-none absolute inset-0 z-[1]"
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
    <template v-else-if="props.element.type === 'datav' && resolvedDataVConfig">
      <div class="relative z-10 h-full w-full">
        <DataVNodeRenderer :config="resolvedDataVConfig" />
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

    <!-- Shadcn-UI Input Element -->
    <template v-else-if="props.element.type === 'input'">
      <div class="relative z-10 h-full w-full">
        <InputControlView
          :config="props.element.inputConfig"
          :global-option="props.globalOption"
          :global-font-family="props.globalFontFamily"
          :interactive="props.interactive"
          @update:value="handleInputUpdate"
        />
      </div>
    </template>

    <!-- Shadcn-UI Pagination Element -->
    <template v-else-if="props.element.type === 'pagination' && resolvedPaginationConfig">
      <div class="relative z-10 h-full w-full">
        <PaginationControlView
          :config="resolvedPaginationConfig"
          :global-option="props.globalOption"
          :global-font-family="props.globalFontFamily"
          :interactive="props.interactive"
          @update:value="handlePaginationUpdate"
        />
      </div>
    </template>

    <!-- Shadcn-UI RadioGroup Element -->
    <template v-else-if="props.element.type === 'radio-group' && resolvedRadioGroupConfig">
      <div class="relative z-10 h-full w-full">
        <RadioGroupControlView
          :config="resolvedRadioGroupConfig"
          :global-option="props.globalOption"
          :global-font-family="props.globalFontFamily"
          :interactive="props.interactive"
          @update:value="handleRadioGroupUpdate"
        />
      </div>
    </template>

    <!-- Shadcn-UI Tabs Element (TabsTrigger only) -->
    <template v-else-if="props.element.type === 'tabs' && resolvedTabsConfig">
      <div class="relative z-10 h-full w-full">
        <TabsControlView
          :config="resolvedTabsConfig"
          :global-option="props.globalOption"
          :global-font-family="props.globalFontFamily"
          :interactive="props.interactive"
          @update:value="handleTabsUpdate"
        />
      </div>
    </template>

    <!-- Shadcn-UI ToggleGroup Element -->
    <template v-else-if="props.element.type === 'toggle-group' && resolvedToggleGroupConfig">
      <div class="relative z-10 h-full w-full">
        <ToggleGroupControlView
          :config="resolvedToggleGroupConfig"
          :global-option="props.globalOption"
          :global-font-family="props.globalFontFamily"
          :interactive="props.interactive"
          @update:value="handleToggleGroupUpdate"
        />
      </div>
    </template>

    <!-- Shadcn-UI Data Table Element -->
    <template v-else-if="props.element.type === 'table' && resolvedTableConfig">
      <div class="relative z-10 h-full w-full overflow-hidden">
        <TableControlView
          :config="resolvedTableConfig"
          :global-option="props.globalOption"
          :global-font-family="props.globalFontFamily"
          :interactive="props.interactive"
        />
      </div>
    </template>

    <!-- Image Display Element -->
    <template v-else-if="props.element.type === 'image' && resolvedImageConfig">
      <div class="relative z-10 h-full w-full overflow-hidden">
        <ImageControlView
          :config="resolvedImageConfig"
          :interactive="props.interactive"
        />
      </div>
    </template>

    <!-- Video Player Element -->
    <template v-else-if="props.element.type === 'video' && resolvedVideoConfig">
      <div class="relative z-10 h-full w-full overflow-hidden">
        <VideoControlView
          :config="resolvedVideoConfig"
          :interactive="props.interactive"
        />
      </div>
    </template>

    <!-- External Iframe + Bridge Element -->
    <template v-else-if="props.element.type === 'iframe' && resolvedIframeConfig">
      <div class="relative z-10 h-full w-full overflow-hidden">
        <IframeControlView
          :element-id="props.element.id"
          :config="resolvedIframeConfig"
          :global-vars="resolvedGlobalVars"
          :interactive="props.interactive"
          @set-variable="(name, val) => emit('set-variable', name, val)"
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
