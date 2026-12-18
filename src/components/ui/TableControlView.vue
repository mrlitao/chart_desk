<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import type { EChartsOptionRecord, TableElementConfig } from '@/types/schema'
import { resolveControlTheme } from '@/core/elements/controlTheme'
import { clampNumber } from '@/utils/unit'

const props = withDefaults(
  defineProps<{
    config: TableElementConfig
    globalOption?: EChartsOptionRecord
    globalFontFamily?: string
    interactive?: boolean
  }>(),
  {
    interactive: true,
    globalFontFamily: ''
  }
)

const theme = computed(() =>
  resolveControlTheme(props.config, props.globalOption, props.globalFontFamily)
)

const viewportRef = ref<HTMLElement | null>(null)
const primaryGroupRef = ref<HTMLElement | null>(null)
const isHovered = ref(false)
const overflows = ref(false)
const halfHeight = ref(0)

let rafId: number | null = null
let stepTimer: ReturnType<typeof setInterval> | null = null
let stepAnimId: number | null = null
let resizeObserver: ResizeObserver | null = null
let lastFrameTime = 0
let virtualScrollTop = 0
let isUnmounted = false

const rowHeight = computed(() => clampNumber(props.config.rowHeight, 24, 240, 36))

const resolvedBorderColor = computed(() => {
  return props.config.cellBorderColor || theme.value.borderColor
})

const resolvedHeadBg = computed(() => {
  if (props.config.headBgColor) return props.config.headBgColor
  return theme.value.mode === 'light' ? 'rgba(241, 245, 249, 0.92)' : 'rgba(30, 41, 59, 0.78)'
})

const resolvedHeadText = computed(() => {
  return props.config.headTextColor || theme.value.textColor
})

const resolvedStripeBg = computed(() => {
  if (props.config.stripeColor) return props.config.stripeColor
  return theme.value.mode === 'light' ? 'rgba(15, 23, 42, 0.035)' : 'rgba(255, 255, 255, 0.045)'
})

const isLooping = computed(() => {
  return (
    props.config.scrollMode !== 'none' &&
    props.config.rows.length > 0 &&
    overflows.value
  )
})

function cellBorderStyleObj(isLastCol: boolean, isHeader = false): Record<string, string> {
  const mode = props.config.cellBorderMode || 'horizontal'
  if (mode === 'none' && !isHeader) return {}
  const line = `1px ${props.config.cellBorderStyle || 'solid'} ${resolvedBorderColor.value}`
  if (mode === 'none') {
    return { borderBottom: line }
  }
  if (mode === 'horizontal') {
    return { borderBottom: line }
  }
  return {
    borderBottom: line,
    ...(isLastCol ? {} : { borderRight: line })
  }
}

function measureOverflow() {
  const vp = viewportRef.value
  const primary = primaryGroupRef.value
  if (!vp || !primary) {
    overflows.value = false
    halfHeight.value = 0
    return
  }
  const contentH = primary.offsetHeight
  const vpH = vp.clientHeight
  halfHeight.value = contentH
  overflows.value = contentH > vpH + 1 && vpH > 0
}

function stopScrolling() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  if (stepTimer !== null) {
    clearInterval(stepTimer)
    stepTimer = null
  }
  if (stepAnimId !== null) {
    cancelAnimationFrame(stepAnimId)
    stepAnimId = null
  }
  lastFrameTime = 0
}

function animateStepBy(deltaPx: number) {
  const vp = viewportRef.value
  if (!vp || halfHeight.value <= 0) return
  if (stepAnimId !== null) cancelAnimationFrame(stepAnimId)

  const startTop = vp.scrollTop
  const targetTop = startTop + deltaPx
  const duration = 360
  const startTime = performance.now()

  const tick = (now: number) => {
    if (isUnmounted || !viewportRef.value || halfHeight.value <= 0) {
      stepAnimId = null
      return
    }
    const progress = Math.min(1, (now - startTime) / duration)
    const eased = 1 - Math.pow(1 - progress, 3)
    const rawTop = startTop + (targetTop - startTop) * eased
    const nextTop = ((rawTop % halfHeight.value) + halfHeight.value) % halfHeight.value
    viewportRef.value.scrollTop = nextTop
    virtualScrollTop = nextTop
    if (progress < 1) {
      stepAnimId = requestAnimationFrame(tick)
    } else {
      stepAnimId = null
    }
  }
  stepAnimId = requestAnimationFrame(tick)
}

function startScrolling() {
  stopScrolling()
  if (!isLooping.value) return

  const vp = viewportRef.value
  if (!vp) return
  virtualScrollTop = vp.scrollTop

  if (props.config.scrollMode === 'smooth') {
    const tick = (now: number) => {
      if (isUnmounted) {
        rafId = null
        return
      }
      if (!lastFrameTime) lastFrameTime = now
      const dt = Math.min(0.1, (now - lastFrameTime) / 1000)
      lastFrameTime = now

      if (props.config.pauseOnHover && isHovered.value && props.interactive) {
        if (viewportRef.value) {
          virtualScrollTop = viewportRef.value.scrollTop
        }
      } else if (halfHeight.value > 0) {
        const speed = clampNumber(props.config.scrollSpeed, 10, 200, 28)
        virtualScrollTop = (virtualScrollTop + speed * dt) % halfHeight.value
        if (viewportRef.value) {
          viewportRef.value.scrollTop = virtualScrollTop
        }
      }
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return
  }

  if (props.config.scrollMode === 'step') {
    const intervalMs = clampNumber(props.config.scrollIntervalMs, 500, 60000, 2000)
    stepTimer = setInterval(() => {
      if (props.config.pauseOnHover && isHovered.value && props.interactive) return
      animateStepBy(rowHeight.value)
    }, intervalMs)
  }
}

function observeViewport(el: HTMLElement | null) {
  resizeObserver?.disconnect()
  resizeObserver = null
  if (!el || isUnmounted) return
  resizeObserver = new ResizeObserver(() => {
    refreshAndRestart()
  })
  resizeObserver.observe(el)
}

function refreshAndRestart() {
  nextTick(() => {
    if (isUnmounted) return
    measureOverflow()
    if (!isLooping.value && viewportRef.value) {
      viewportRef.value.scrollTop = 0
      virtualScrollTop = 0
    }
    startScrolling()
  })
}

watch(viewportRef, (el) => {
  observeViewport(el)
})

onMounted(() => {
  observeViewport(viewportRef.value)
  refreshAndRestart()
})

onBeforeUnmount(() => {
  isUnmounted = true
  stopScrolling()
  resizeObserver?.disconnect()
  resizeObserver = null
})

watch(
  () => props.config.rows,
  () => {
    if (viewportRef.value) {
      viewportRef.value.scrollTop = 0
    }
    virtualScrollTop = 0
    refreshAndRestart()
  },
  { deep: true }
)

watch(
  () => [
    props.config.columns,
    props.config.fixedHeader,
    props.config.rowHeight,
    props.config.scrollMode,
    props.config.scrollSpeed,
    props.config.scrollIntervalMs
  ],
  () => {
    refreshAndRestart()
  },
  { deep: true }
)

function formatCell(val: unknown): string {
  if (val === null || val === undefined) return '—'
  if (typeof val === 'object') {
    try {
      return JSON.stringify(val)
    } catch {
      return String(val)
    }
  }
  return String(val)
}

function formatColWidth(width?: string): string | undefined {
  if (!width) return undefined
  const trimmed = width.trim()
  if (!trimmed) return undefined
  return /^\d+(\.\d+)?$/.test(trimmed) ? `${trimmed}px` : trimmed
}
</script>

<template>
  <div
    class="flex h-full w-full flex-col overflow-hidden"
    :class="props.interactive ? '' : 'pointer-events-none select-none'"
    :style="{
      color: theme.textColor,
      fontFamily: theme.fontFamily,
      fontSize: `${props.config.fontSize ?? 13}px`
    }"
    @mouseenter="isHovered = true"
    @mouseleave="isHovered = false"
  >
    <!-- Fixed Header Mode: Pinned Table Head + Independent Scrollable Body -->
    <template v-if="props.config.fixedHeader">
      <div class="shrink-0 overflow-hidden">
        <table class="w-full table-fixed border-collapse">
          <colgroup>
            <col
              v-for="(col, cIdx) in props.config.columns"
              :key="`hcol-${cIdx}-${col.key}`"
              :style="formatColWidth(col.width) ? { width: formatColWidth(col.width) } : undefined"
            />
          </colgroup>
          <thead>
            <tr
              :style="{
                backgroundColor: resolvedHeadBg,
                color: resolvedHeadText,
                fontSize: `${props.config.headFontSize ?? 12}px`,
                fontWeight: props.config.headBold !== false ? '600' : '500'
              }"
            >
              <th
                v-for="(col, cIdx) in props.config.columns"
                :key="`th-${cIdx}-${col.key}`"
                scope="col"
                class="truncate px-3 py-2.5 tracking-wide"
                :style="{
                  textAlign: col.align || 'left',
                  ...cellBorderStyleObj(cIdx === props.config.columns.length - 1, true)
                }"
              >
                {{ col.title }}
              </th>
            </tr>
          </thead>
        </table>
      </div>

      <div
        ref="viewportRef"
        class="flex-1 min-h-0"
        :class="isLooping ? 'overflow-hidden' : 'overflow-y-auto'"
      >
        <div v-if="props.config.rows.length === 0" class="flex h-full items-center justify-center py-8 text-xs opacity-60">
          暂无表格数据
        </div>
        <template v-else>
          <div ref="primaryGroupRef">
            <table class="w-full table-fixed border-collapse">
              <colgroup>
                <col
                  v-for="(col, cIdx) in props.config.columns"
                  :key="`bcol1-${cIdx}-${col.key}`"
                  :style="formatColWidth(col.width) ? { width: formatColWidth(col.width) } : undefined"
                />
              </colgroup>
              <tbody>
                <tr
                  v-for="(row, rIdx) in props.config.rows"
                  :key="`r1-${rIdx}`"
                  class="transition-colors"
                  :class="props.interactive ? (theme.mode === 'light' ? 'hover:bg-black/5' : 'hover:bg-white/5') : ''"
                  :style="{
                    height: `${rowHeight}px`,
                    backgroundColor:
                      props.config.striped && rIdx % 2 === 1 ? resolvedStripeBg : 'transparent'
                  }"
                >
                  <td
                    v-for="(col, cIdx) in props.config.columns"
                    :key="`c1-${rIdx}-${cIdx}-${col.key}`"
                    class="truncate px-3 tabular-nums"
                    :style="{
                      textAlign: col.align || 'left',
                      ...cellBorderStyleObj(cIdx === props.config.columns.length - 1)
                    }"
                  >
                    {{ formatCell(row[col.key]) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Seamless Duplicate Block for Loop Scrolling -->
          <div v-if="isLooping" aria-hidden="true">
            <table class="w-full table-fixed border-collapse">
              <colgroup>
                <col
                  v-for="(col, cIdx) in props.config.columns"
                  :key="`bcol2-${cIdx}-${col.key}`"
                  :style="formatColWidth(col.width) ? { width: formatColWidth(col.width) } : undefined"
                />
              </colgroup>
              <tbody>
                <tr
                  v-for="(row, rIdx) in props.config.rows"
                  :key="`r2-${rIdx}`"
                  :style="{
                    height: `${rowHeight}px`,
                    backgroundColor:
                      props.config.striped && (props.config.rows.length + rIdx) % 2 === 1
                        ? resolvedStripeBg
                        : 'transparent'
                  }"
                >
                  <td
                    v-for="(col, cIdx) in props.config.columns"
                    :key="`c2-${rIdx}-${cIdx}-${col.key}`"
                    class="truncate px-3 tabular-nums"
                    :style="{
                      textAlign: col.align || 'left',
                      ...cellBorderStyleObj(cIdx === props.config.columns.length - 1)
                    }"
                  >
                    {{ formatCell(row[col.key]) }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
      </div>
    </template>

    <!-- Non-Fixed Header Mode: Header Scrolls With Rows -->
    <div
      v-else
      ref="viewportRef"
      class="h-full w-full"
      :class="isLooping ? 'overflow-hidden' : 'overflow-y-auto'"
    >
      <div ref="primaryGroupRef">
        <table class="w-full table-fixed border-collapse">
          <colgroup>
            <col
              v-for="(col, cIdx) in props.config.columns"
              :key="`nfcol-${cIdx}-${col.key}`"
              :style="formatColWidth(col.width) ? { width: formatColWidth(col.width) } : undefined"
            />
          </colgroup>
          <thead>
            <tr
              :style="{
                backgroundColor: resolvedHeadBg,
                color: resolvedHeadText,
                fontSize: `${props.config.headFontSize ?? 12}px`,
                fontWeight: props.config.headBold !== false ? '600' : '500'
              }"
            >
              <th
                v-for="(col, cIdx) in props.config.columns"
                :key="`nfth-${cIdx}-${col.key}`"
                scope="col"
                class="truncate px-3 py-2.5 tracking-wide"
                :style="{
                  textAlign: col.align || 'left',
                  ...cellBorderStyleObj(cIdx === props.config.columns.length - 1, true)
                }"
              >
                {{ col.title }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="props.config.rows.length === 0">
              <td :colspan="Math.max(1, props.config.columns.length)" class="py-8 text-center text-xs opacity-60">
                暂无表格数据
              </td>
            </tr>
            <tr
              v-for="(row, rIdx) in props.config.rows"
              :key="`nfr-${rIdx}`"
              class="transition-colors"
              :class="props.interactive ? (theme.mode === 'light' ? 'hover:bg-black/5' : 'hover:bg-white/5') : ''"
              :style="{
                height: `${rowHeight}px`,
                backgroundColor:
                  props.config.striped && rIdx % 2 === 1 ? resolvedStripeBg : 'transparent'
              }"
            >
              <td
                v-for="(col, cIdx) in props.config.columns"
                :key="`nfc-${rIdx}-${cIdx}-${col.key}`"
                class="truncate px-3 tabular-nums"
                :style="{
                  textAlign: col.align || 'left',
                  ...cellBorderStyleObj(cIdx === props.config.columns.length - 1)
                }"
              >
                {{ formatCell(row[col.key]) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Seamless Duplicate Block for Non-Fixed Header Loop Scrolling -->
      <div v-if="isLooping" aria-hidden="true">
        <table class="w-full table-fixed border-collapse">
          <colgroup>
            <col
              v-for="(col, cIdx) in props.config.columns"
              :key="`nfcol2-${cIdx}-${col.key}`"
              :style="formatColWidth(col.width) ? { width: formatColWidth(col.width) } : undefined"
            />
          </colgroup>
          <thead>
            <tr
              :style="{
                backgroundColor: resolvedHeadBg,
                color: resolvedHeadText,
                fontSize: `${props.config.headFontSize ?? 12}px`,
                fontWeight: props.config.headBold !== false ? '600' : '500'
              }"
            >
              <th
                v-for="(col, cIdx) in props.config.columns"
                :key="`nfth2-${cIdx}-${col.key}`"
                scope="col"
                class="truncate px-3 py-2.5 tracking-wide"
                :style="{
                  textAlign: col.align || 'left',
                  ...cellBorderStyleObj(cIdx === props.config.columns.length - 1, true)
                }"
              >
                {{ col.title }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(row, rIdx) in props.config.rows"
              :key="`nfr2-${rIdx}`"
              :style="{
                height: `${rowHeight}px`,
                backgroundColor:
                  props.config.striped && (props.config.rows.length + rIdx) % 2 === 1
                    ? resolvedStripeBg
                    : 'transparent'
              }"
            >
              <td
                v-for="(col, cIdx) in props.config.columns"
                :key="`nfc2-${rIdx}-${cIdx}-${col.key}`"
                class="truncate px-3 tabular-nums"
                :style="{
                  textAlign: col.align || 'left',
                  ...cellBorderStyleObj(cIdx === props.config.columns.length - 1)
                }"
              >
                {{ formatCell(row[col.key]) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
