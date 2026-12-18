<script setup lang="ts">
import { ref, computed } from 'vue'
import { useElementSize } from '@vueuse/core'
import { clampNumber } from '@/utils/unit'
import type { DataVNodeRendererProps } from './types'

const props = defineProps<DataVNodeRendererProps>()
const containerRef = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(containerRef)

const w = computed(() => Math.max(40, Math.round(width.value || 300)))
const h = computed(() => Math.max(24, Math.round(height.value || 180)))
const c1 = computed(() => props.config.primaryColor || '#38bdf8')
const c2 = computed(() => props.config.secondaryColor || '#1d4ed8')
const bg = computed(() => props.config.backgroundColor || 'transparent')
const dur = computed(() => {
  const n = Number(props.config.duration)
  return Number.isFinite(n) && n > 0 ? Math.max(0.2, n) : 3
})

const uid = `dv_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`

const box8Path = computed(() => {
  const pw = w.value
  const ph = h.value
  if (props.config.reverse) {
    return `M 2.5, 2.5 L 2.5, ${ph - 2.5} L ${pw - 2.5}, ${ph - 2.5} L ${pw - 2.5}, 2.5 L 2.5, 2.5`
  }
  return `M 2.5, 2.5 L ${pw - 2.5}, 2.5 L ${pw - 2.5}, ${ph - 2.5} L 2.5, ${ph - 2.5} L 2.5, 2.5`
})

const box8Length = computed(() => (w.value + h.value - 5) * 2)
const titleW = computed(() => {
  const maxAllowed = Math.max(24, w.value - 32)
  const requested = clampNumber(props.config.titleWidth, 40, 800, 200)
  return Math.max(24, Math.min(maxAllowed, requested))
})
const minDim = computed(() => Math.max(24, Math.min(w.value, h.value)))
const dec6Heights = [0.35, 0.72, 0.48, 0.9, 0.56, 0.82, 0.4, 0.95, 0.62, 0.78, 0.45, 0.86, 0.52, 0.68, 0.38]

function resolveFontSize(fallback: number): number {
  return clampNumber(props.config.fontSize, 8, 96, fallback)
}
</script>

<template>
  <div ref="containerRef" class="relative h-full w-full overflow-hidden select-none">
    <!-- ===================================================== -->
    <!-- B1. DataV Border Box 1 (四角科技切角边框)              -->
    <!-- ===================================================== -->
    <svg
      v-if="props.config.variant === 'border-box-1'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <polygon
        :fill="bg"
        :points="`10, 27 10, ${h - 27} 13, ${h - 24} 13, ${h - 21} 24, ${h - 10} 38, ${h - 10} 41, ${h - 6} ${w - 41}, ${h - 6} ${w - 38}, ${h - 10} ${w - 24}, ${h - 10} ${w - 13}, ${h - 21} ${w - 13}, ${h - 24} ${w - 10}, ${h - 27} ${w - 10}, 27 ${w - 13}, 24 ${w - 13}, 21 ${w - 24}, 10 ${w - 38}, 10 ${w - 41}, 6 41, 6 38, 10 24, 10 13, 21 13, 24`"
      />
      <polyline
        fill="none"
        :stroke="c1"
        stroke-width="2"
        :points="`6, 24 6, 12 12, 6 28, 6 34, 10 ${w - 34}, 10 ${w - 28}, 6 ${w - 12}, 6 ${w - 6}, 12 ${w - 6}, 24`"
      />
      <polyline
        fill="none"
        :stroke="c1"
        stroke-width="2"
        :points="`6, ${h - 24} 6, ${h - 12} 12, ${h - 6} 28, ${h - 6} 34, ${h - 10} ${w - 34}, ${h - 10} ${w - 28}, ${h - 6} ${w - 12}, ${h - 6} ${w - 6}, ${h - 12} ${w - 6}, ${h - 24}`"
      />
      <line x1="6" y1="28" x2="6" :y2="h - 28" :stroke="c2" stroke-width="1.5" />
      <line :x1="w - 6" y1="28" :x2="w - 6" :y2="h - 28" :stroke="c2" stroke-width="1.5" />
      <circle cx="14" cy="14" r="2.5" :fill="c1">
        <animate attributeName="opacity" values="1;0.3;1" :dur="`${dur}s`" repeatCount="indefinite" />
      </circle>
      <circle :cx="w - 14" cy="14" r="2.5" :fill="c1">
        <animate attributeName="opacity" values="0.3;1;0.3" :dur="`${dur}s`" repeatCount="indefinite" />
      </circle>
      <circle cx="14" :cy="h - 14" r="2.5" :fill="c1" />
      <circle :cx="w - 14" :cy="h - 14" r="2.5" :fill="c1" />
    </svg>

    <!-- ===================================================== -->
    <!-- B2. DataV Border Box 2 (双线圆点边框)                  -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'border-box-2'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <polygon :fill="bg" :points="`7, 7 ${w - 7}, 7 ${w - 7}, ${h - 7} 7, ${h - 7}`" />
      <polyline
        fill="none"
        :stroke="c1"
        stroke-width="1.5"
        :points="`2, 2 ${w - 2} ,2 ${w - 2}, ${h - 2} 2, ${h - 2} 2, 2`"
      />
      <polyline
        fill="none"
        :stroke="c2"
        stroke-width="1"
        :points="`6, 6 ${w - 6}, 6 ${w - 6}, ${h - 6} 6, ${h - 6} 6, 6`"
      />
      <circle :fill="c1" cx="11" cy="11" r="2" />
      <circle :fill="c1" :cx="w - 11" cy="11" r="2" />
      <circle :fill="c1" :cx="w - 11" :cy="h - 11" r="2" />
      <circle :fill="c1" cx="11" :cy="h - 11" r="2" />
    </svg>

    <!-- ===================================================== -->
    <!-- B3. DataV Border Box 3 (多层叠影折线边框)              -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'border-box-3'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <polygon :fill="bg" :points="`20, 20 ${w - 20}, 20 ${w - 20}, ${h - 20} 20, ${h - 20}`" />
      <polyline
        fill="none"
        :stroke="c1"
        stroke-width="2.5"
        :points="`4, 4 ${w - 20}, 4 ${w - 20}, ${h - 20} 4, ${h - 20} 4, 4`"
      />
      <polyline
        fill="none"
        :stroke="c2"
        stroke-width="1.5"
        :points="`10, 10 ${w - 14}, 10 ${w - 14}, ${h - 14} 10, ${h - 14} 10, 10`"
      />
      <polyline
        fill="none"
        :stroke="c2"
        stroke-width="1.2"
        stroke-opacity="0.8"
        :points="`16, 16 ${w - 8}, 16 ${w - 8}, ${h - 8} 16, ${h - 8} 16, 16`"
      />
      <polyline
        fill="none"
        :stroke="c2"
        stroke-width="1"
        stroke-opacity="0.55"
        :points="`22, 22 ${w - 2}, 22 ${w - 2}, ${h - 2} 22, ${h - 2} 22, 22`"
      />
    </svg>

    <!-- ===================================================== -->
    <!-- B4. DataV Border Box 4 (斜切双线科技边框)              -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'border-box-4'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      :style="props.config.reverse ? { transform: 'rotate(180deg)' } : undefined"
      aria-hidden="true"
    >
      <polygon
        :fill="bg"
        :points="`
          ${w - 15}, 22 170, 22 150, 7 40, 7 28, 21 32, 24
          16, 42 16, ${h - 32} 41, ${h - 7} ${w - 15}, ${h - 7}
        `"
      />
      <polyline
        fill="none"
        :stroke="c1"
        stroke-width="1.5"
        :points="`145, ${h - 5} 40, ${h - 5} 10, ${h - 35} 10, 40 40, 5 150, 5 170, 20 ${w - 15}, 20`"
      />
      <polyline
        fill="none"
        :stroke="c2"
        stroke-width="1.5"
        :points="`245, ${h - 1} 36, ${h - 1} 14, ${h - 23} 14, ${h - 100}`"
      />
      <polyline fill="none" :stroke="c1" stroke-width="3" :points="`7, ${h - 40} 7, ${h - 75}`" />
      <polyline fill="none" :stroke="c1" stroke-width="3" :points="`28, 24 13, 41 13, 64`" />
      <polyline fill="none" :stroke="c1" stroke-width="1" :points="`5, 45 5, 140`" />
      <polyline fill="none" :stroke="c2" stroke-width="1" :points="`14, 75 14, 180`" />
      <polyline fill="none" :stroke="c2" stroke-width="1" :points="`55, 11 147, 11 167, 26 250, 26`" />
      <polyline fill="none" :stroke="c2" stroke-width="3" :points="`158, 5 173, 16`" />
      <polyline fill="none" :stroke="c1" stroke-width="3" :points="`200, 17 ${w - 10}, 17`" />
      <polyline fill="none" :stroke="c2" stroke-width="2" :points="`385, 17 ${w - 10}, 17`" />
    </svg>

    <!-- ===================================================== -->
    <!-- B6. DataV Border Box 6 (圆点折角对称边框)              -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'border-box-6'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <polygon
        :fill="bg"
        :points="`9, 7 ${w - 9}, 7 ${w - 9}, ${h - 7} 9, ${h - 7}`"
      />
      <circle :fill="c2" cx="5" cy="5" r="2.2" />
      <circle :fill="c2" :cx="w - 5" cy="5" r="2.2" />
      <circle :fill="c2" :cx="w - 5" :cy="h - 5" r="2.2" />
      <circle :fill="c2" cx="5" :cy="h - 5" r="2.2" />
      <polyline fill="none" :stroke="c1" stroke-width="1.5" :points="`10, 4 ${w - 10}, 4`" />
      <polyline fill="none" :stroke="c1" stroke-width="1.5" :points="`10, ${h - 4} ${w - 10}, ${h - 4}`" />
      <polyline fill="none" :stroke="c1" stroke-width="1.5" :points="`5, 70 5, ${h - 70}`" />
      <polyline fill="none" :stroke="c1" stroke-width="1.5" :points="`${w - 5}, 70 ${w - 5}, ${h - 70}`" />
      <polyline fill="none" :stroke="c1" stroke-width="1.5" :points="`3, 10, 3, 50`" />
      <polyline fill="none" :stroke="c1" stroke-width="1.5" :points="`7, 30 7, 80`" />
      <polyline fill="none" :stroke="c1" stroke-width="1.5" :points="`${w - 3}, 10 ${w - 3}, 50`" />
      <polyline fill="none" :stroke="c1" stroke-width="1.5" :points="`${w - 7}, 30 ${w - 7}, 80`" />
      <polyline fill="none" :stroke="c1" stroke-width="1.5" :points="`3, ${h - 10} 3, ${h - 50}`" />
      <polyline fill="none" :stroke="c1" stroke-width="1.5" :points="`7, ${h - 30} 7, ${h - 80}`" />
      <polyline fill="none" :stroke="c1" stroke-width="1.5" :points="`${w - 3}, ${h - 10} ${w - 3}, ${h - 50}`" />
      <polyline fill="none" :stroke="c1" stroke-width="1.5" :points="`${w - 7}, ${h - 30} ${w - 7}, ${h - 80}`" />
    </svg>

    <!-- ===================================================== -->
    <!-- B7. DataV Border Box 7 (极简四角高亮边框)              -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'border-box-7'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        :width="Math.max(8, w - 2)"
        :height="Math.max(8, h - 2)"
        :fill="bg"
        :stroke="c1"
        stroke-width="1"
        stroke-opacity="0.45"
      />
      <polyline fill="none" :stroke="c1" stroke-width="2" :points="`0, 25 0, 0 25, 0`" />
      <polyline fill="none" :stroke="c1" stroke-width="2" :points="`${w - 25}, 0 ${w}, 0 ${w}, 25`" />
      <polyline fill="none" :stroke="c1" stroke-width="2" :points="`${w - 25}, ${h} ${w}, ${h} ${w}, ${h - 25}`" />
      <polyline fill="none" :stroke="c1" stroke-width="2" :points="`0, ${h - 25} 0, ${h} 25, ${h}`" />
      <polyline fill="none" :stroke="c2" stroke-width="4" :points="`0, 10 0, 0 10, 0`" />
      <polyline fill="none" :stroke="c2" stroke-width="4" :points="`${w - 10}, 0 ${w}, 0 ${w}, 10`" />
      <polyline fill="none" :stroke="c2" stroke-width="4" :points="`${w - 10}, ${h} ${w}, ${h} ${w}, ${h - 10}`" />
      <polyline fill="none" :stroke="c2" stroke-width="4" :points="`0, ${h - 10} 0, ${h} 10, ${h}`" />
    </svg>

    <!-- ===================================================== -->
    <!-- B8. DataV Border Box 8 (流光扫描边框)                  -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'border-box-8'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <path :id="`${uid}_path`" :d="box8Path" fill="transparent" />
        <radialGradient :id="`${uid}_grad`" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="1" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
        </radialGradient>
        <mask :id="`${uid}_mask`">
          <circle cx="0" cy="0" r="140" :fill="`url(#${uid}_grad)`">
            <animateMotion :dur="`${dur}s`" :path="box8Path" rotate="auto" repeatCount="indefinite" />
          </circle>
        </mask>
      </defs>
      <rect x="2.5" y="2.5" :width="Math.max(10, w - 5)" :height="Math.max(10, h - 5)" :fill="bg" />
      <use :href="`#${uid}_path`" :stroke="c1" stroke-width="1.5" />
      <use :href="`#${uid}_path`" :stroke="c2" stroke-width="3" :mask="`url(#${uid}_mask)`">
        <animate
          attributeName="stroke-dasharray"
          :from="`0, ${box8Length}`"
          :to="`${box8Length}, 0`"
          :dur="`${dur}s`"
          repeatCount="indefinite"
        />
      </use>
    </svg>

    <!-- ===================================================== -->
    <!-- B9. DataV Border Box 9 (渐变科技切角边框)              -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'border-box-9'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient :id="`${uid}_b9_grad`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" :stop-color="c1" />
          <stop offset="100%" :stop-color="c2" />
        </linearGradient>
        <mask :id="`${uid}_b9_mask`">
          <polyline stroke="#fff" stroke-width="3" fill="transparent" :points="`8, ${h * 0.4} 8, 3, ${w * 0.4 + 7}, 3`" />
          <polyline fill="#fff" :points="`8, ${h * 0.15} 8, 3, ${w * 0.1 + 7}, 3 ${w * 0.1}, 8 14, 8 14, ${h * 0.15 - 7}`" />
          <polyline stroke="#fff" stroke-width="3" fill="transparent" :points="`${w * 0.5}, 3 ${w - 3}, 3, ${w - 3}, ${h * 0.25}`" />
          <polyline fill="#fff" :points="`${w * 0.52}, 3 ${w * 0.58}, 3 ${w * 0.58 - 7}, 9 ${w * 0.52 + 7}, 9`" />
          <polyline fill="#fff" :points="`${w * 0.9}, 3 ${w - 3}, 3 ${w - 3}, ${h * 0.1} ${w - 9}, ${h * 0.1 - 7} ${w - 9}, 9 ${w * 0.9 + 7}, 9`" />
          <polyline stroke="#fff" stroke-width="3" fill="transparent" :points="`8, ${h * 0.5} 8, ${h - 3} ${w * 0.3 + 7}, ${h - 3}`" />
          <polyline fill="#fff" :points="`8, ${h * 0.55} 8, ${h * 0.7} 2, ${h * 0.7 - 7} 2, ${h * 0.55 + 7}`" />
          <polyline stroke="#fff" stroke-width="3" fill="transparent" :points="`${w * 0.35}, ${h - 3} ${w - 3}, ${h - 3} ${w - 3}, ${h * 0.35}`" />
          <polyline fill="#fff" :points="`${w * 0.92}, ${h - 3} ${w - 3}, ${h - 3} ${w - 3}, ${h * 0.8} ${w - 9}, ${h * 0.8 + 7} ${w - 9}, ${h - 9} ${w * 0.92 + 7}, ${h - 9}`" />
        </mask>
      </defs>
      <polygon
        :fill="bg"
        :points="`15, 9 ${w * 0.1 + 1}, 9 ${w * 0.1 + 4}, 6 ${w * 0.52 + 2}, 6 ${w * 0.52 + 6}, 10 ${w * 0.58 - 7}, 10 ${w * 0.58 - 2}, 6 ${w * 0.9 + 2}, 6 ${w * 0.9 + 6}, 10 ${w - 10}, 10 ${w - 10}, ${h * 0.1 - 6} ${w - 6}, ${h * 0.1 - 1} ${w - 6}, ${h * 0.8 + 1} ${w - 10}, ${h * 0.8 + 6} ${w - 10}, ${h - 10} ${w * 0.92 + 7}, ${h - 10} ${w * 0.92 + 2}, ${h - 6} 11, ${h - 6} 11, ${h * 0.15 - 2} 15, ${h * 0.15 - 7}`"
      />
      <rect x="0" y="0" :width="w" :height="h" :fill="`url(#${uid}_b9_grad)`" :mask="`url(#${uid}_b9_mask)`" />
    </svg>

    <!-- ===================================================== -->
    <!-- B10. DataV Border Box 10 (柔和光晕四角边框)            -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'border-box-10'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="4"
        :width="Math.max(10, w - 8)"
        :height="Math.max(10, h - 8)"
        rx="6"
        :fill="bg"
        :stroke="c1"
        stroke-width="1.5"
        stroke-opacity="0.7"
      />
      <polygon :fill="c2" points="40, 0 5, 0 0, 5 0, 16 3, 19 3, 7 7, 3 35, 3" />
      <polygon :fill="c2" :points="`${w - 40}, 0 ${w - 5}, 0 ${w}, 5 ${w}, 16 ${w - 3}, 19 ${w - 3}, 7 ${w - 7}, 3 ${w - 35}, 3`" />
      <polygon :fill="c2" :points="`40, ${h} 5, ${h} 0, ${h - 5} 0, ${h - 16} 3, ${h - 19} 3, ${h - 7} 7, ${h - 3} 35, ${h - 3}`" />
      <polygon :fill="c2" :points="`${w - 40}, ${h} ${w - 5}, ${h} ${w}, ${h - 5} ${w}, ${h - 16} ${w - 3}, ${h - 19} ${w - 3}, ${h - 7} ${w - 7}, ${h - 3} ${w - 35}, ${h - 3}`" />
    </svg>

    <!-- ===================================================== -->
    <!-- B11. DataV Border Box 11 (带顶部发光标题头边框)         -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'border-box-11'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <polygon
        :fill="bg"
        :points="`20, 32 ${w * 0.5 - titleW * 0.5}, 32 ${w * 0.5 - titleW * 0.5 + 15}, 52 ${w * 0.5 + titleW * 0.5 - 15}, 52 ${w * 0.5 + titleW * 0.5}, 32 ${w - 20}, 32 ${w - 8}, 46 ${w - 8}, ${h - 20} ${w - 20}, ${h - 8} 20, ${h - 8} 8, ${h - 20} 8, 46`"
      />
      <polyline
        fill="none"
        :stroke="c1"
        stroke-width="2"
        :points="`${(w - titleW) / 2}, 30 20, 30 7, 45 7, ${h - 20} 20, ${h - 7} ${w - 20}, ${h - 7} ${w - 7}, ${h - 20} ${w - 7}, 45 ${w - 20}, 30 ${(w + titleW) / 2}, 30`"
      />
      <polygon
        :fill="c2"
        fill-opacity="0.35"
        :stroke="c1"
        stroke-width="1.5"
        :points="`${(w - titleW) / 2 + 12}, 10 ${(w + titleW) / 2 - 12}, 10 ${(w + titleW) / 2}, 30 ${(w + titleW) / 2 - 14}, 46 ${(w - titleW) / 2 + 14}, 46 ${(w - titleW) / 2}, 30`"
      />
      <text
        :x="w / 2"
        y="33"
        :fill="props.config.textColor || '#f8fafc'"
        :font-size="resolveFontSize(15)"
        font-weight="bold"
        text-anchor="middle"
      >
        {{ props.config.title || '数据监控模块' }}
      </text>
    </svg>

    <!-- ===================================================== -->
    <!-- B12. DataV Border Box 12 (柔和圆角发光框)              -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'border-box-12'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="4"
        :width="Math.max(10, w - 8)"
        :height="Math.max(10, h - 8)"
        rx="10"
        ry="10"
        :fill="bg"
        :stroke="c1"
        stroke-width="1.5"
      />
      <path fill="none" :stroke="c2" stroke-width="2.5" stroke-linecap="round" d="M 4 24 L 4 12 Q 4 4 12 4 L 28 4" />
      <path fill="none" :stroke="c2" stroke-width="2.5" stroke-linecap="round" :d="`M ${w - 28} 4 L ${w - 12} 4 Q ${w - 4} 4 ${w - 4} 12 L ${w - 4} 24`" />
      <path fill="none" :stroke="c2" stroke-width="2.5" stroke-linecap="round" :d="`M 4 ${h - 24} L 4 ${h - 12} Q 4 ${h - 4} 12 ${h - 4} L 28 ${h - 4}`" />
      <path fill="none" :stroke="c2" stroke-width="2.5" stroke-linecap="round" :d="`M ${w - 28} ${h - 4} L ${w - 12} ${h - 4} Q ${w - 4} ${h - 4} ${w - 4} ${h - 12} L ${w - 4} ${h - 24}`" />
    </svg>

    <!-- ===================================================== -->
    <!-- B13. DataV Border Box 13 (双切角高光面板边框)          -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'border-box-13'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <path
        :fill="bg"
        :stroke="c1"
        stroke-width="1.5"
        :d="`M 5 20 L 5 10 L 12 3 L 60 3 L 68 10 L ${w - 20} 10 L ${w - 5} 25 L ${w - 5} ${h - 5} L 20 ${h - 5} L 5 ${h - 20} Z`"
      />
      <path fill="none" stroke-width="3" stroke-linecap="round" stroke-dasharray="10, 5" :stroke="c1" d="M 16 9 L 61 9" />
      <path fill="none" :stroke="c2" stroke-width="2" d="M 5 20 L 5 10 L 12 3 L 60 3 L 68 10" />
      <path fill="none" :stroke="c2" stroke-width="2" :d="`M ${w - 5} ${h - 30} L ${w - 5} ${h - 5} L ${w - 30} ${h - 5}`" />
    </svg>

    <!-- ===================================================== -->
    <!-- D1. DataV Decoration 1 (矩阵点阵装饰)                  -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'decoration-1'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <g v-for="col in 10" :key="'c' + col">
        <rect
          v-for="row in 3"
          :key="'r' + row"
          :x="col * (w / 14)"
          :y="row * (h / 5)"
          width="4"
          height="4"
          rx="1"
          :fill="(col + row) % 3 === 0 ? c2 : c1"
          :opacity="(col * row) % 2 === 0 ? 0.85 : 0.3"
        >
          <animate
            v-if="(col + row) % 4 === 0"
            attributeName="opacity"
            values="0.2;1;0.2"
            :dur="`${dur}s`"
            repeatCount="indefinite"
          />
        </rect>
      </g>
      <polyline
        fill="none"
        :stroke="c1"
        stroke-width="2"
        :points="`${w * 0.65}, ${h * 0.72} ${w * 0.75}, ${h * 0.35} ${w - 8}, ${h * 0.35}`"
      />
    </svg>

    <!-- ===================================================== -->
    <!-- D3. DataV Decoration 3 (脉冲闪烁排灯)                  -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'decoration-3'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <rect
        v-for="idx in 14"
        :key="idx"
        :x="8 + (idx - 1) * ((w - 16) / 14)"
        :y="h * 0.25"
        :width="Math.max(4, (w - 16) / 18)"
        :height="h * 0.5"
        rx="2"
        :fill="idx % 2 === 0 ? c1 : c2"
      >
        <animate
          attributeName="opacity"
          :values="idx % 2 === 0 ? '0.25;1;0.25' : '1;0.25;1'"
          :dur="`${dur}s`"
          :begin="`${idx * 0.12}s`"
          repeatCount="indefinite"
        />
      </rect>
    </svg>

    <!-- ===================================================== -->
    <!-- D4. DataV Decoration 4 (动态光束扫描条)                -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'decoration-4'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <template v-if="props.config.reverse">
        <line x1="0" :y1="h / 2" :x2="w" :y2="h / 2" :stroke="c1" stroke-width="2" stroke-opacity="0.35" />
        <line x1="0" :y1="h / 2" :x2="w" :y2="h / 2" :stroke="c2" stroke-width="3" stroke-dasharray="24 12">
          <animate attributeName="stroke-dashoffset" :from="w" to="0" :dur="`${dur}s`" repeatCount="indefinite" />
        </line>
      </template>
      <template v-else>
        <line :x1="w / 2" y1="0" :x2="w / 2" :y2="h" :stroke="c1" stroke-width="2" stroke-opacity="0.35" />
        <line :x1="w / 2" y1="0" :x2="w / 2" :y2="h" :stroke="c2" stroke-width="3" stroke-dasharray="20 10">
          <animate attributeName="stroke-dashoffset" :from="h" to="0" :dur="`${dur}s`" repeatCount="indefinite" />
        </line>
      </template>
    </svg>

    <!-- ===================================================== -->
    <!-- D5. DataV Decoration 5 (顶部主标题翼展装饰线)          -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'decoration-5'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        :stroke="c1"
        stroke-width="2"
        :points="`0, ${h * 0.25} ${w * 0.18}, ${h * 0.25} ${w * 0.23}, ${h * 0.65} ${w * 0.77}, ${h * 0.65} ${w * 0.82}, ${h * 0.25} ${w}, ${h * 0.25}`"
      />
      <polyline
        fill="none"
        :stroke="c2"
        stroke-width="3"
        :points="`${w * 0.32}, ${h * 0.82} ${w * 0.68}, ${h * 0.82}`"
      >
        <animate
          attributeName="stroke-dasharray"
          :values="`10, ${w * 0.36}; ${w * 0.36}, 10; 10, ${w * 0.36}`"
          :dur="`${dur}s`"
          repeatCount="indefinite"
        />
      </polyline>
    </svg>

    <!-- ===================================================== -->
    <!-- D6. DataV Decoration 6 (动态脉动音柱装饰)              -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'decoration-6'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <rect
        v-for="(ratio, idx) in dec6Heights"
        :key="idx"
        :x="6 + idx * ((w - 12) / dec6Heights.length)"
        :y="h * (1 - ratio) * 0.5"
        :width="Math.max(3, (w - 12) / dec6Heights.length - 4)"
        :height="Math.max(4, h * ratio)"
        rx="1.5"
        :fill="idx % 2 === 0 ? c1 : c2"
      >
        <animate
          attributeName="height"
          :values="`${Math.max(4, h * 0.2)};${Math.max(6, h * ratio)};${Math.max(4, h * 0.2)}`"
          :dur="`${Math.max(0.8, dur * (0.6 + (idx % 4) * 0.18))}s`"
          repeatCount="indefinite"
        />
        <animate
          attributeName="y"
          :values="`${h * 0.4};${h * (1 - ratio) * 0.5};${h * 0.4}`"
          :dur="`${Math.max(0.8, dur * (0.6 + (idx % 4) * 0.18))}s`"
          repeatCount="indefinite"
        />
      </rect>
    </svg>

    <!-- ===================================================== -->
    <!-- D7. DataV Decoration 7 (双翼箭头带文字标题装饰)        -->
    <!-- ===================================================== -->
    <div
      v-else-if="props.config.variant === 'decoration-7'"
      class="flex h-full w-full items-center justify-center gap-2.5 px-2"
    >
      <svg width="22" height="20" viewBox="0 0 22 20" class="shrink-0" aria-hidden="true">
        <polyline fill="none" stroke-width="3" :stroke="c1" points="10, 2 19, 10 10, 18" />
        <polyline fill="none" stroke-width="2" :stroke="c2" points="2, 4 10, 10 2, 16" />
      </svg>
      <span
        class="truncate font-bold tracking-wider"
        :style="{
          color: props.config.textColor || '#f8fafc',
          fontSize: `${resolveFontSize(15)}px`
        }"
      >
        {{ props.config.title || '实时态势感知' }}
      </span>
      <svg width="22" height="20" viewBox="0 0 22 20" class="shrink-0" aria-hidden="true">
        <polyline fill="none" stroke-width="3" :stroke="c1" points="12, 2 3, 10 12, 18" />
        <polyline fill="none" stroke-width="2" :stroke="c2" points="20, 4 12, 10 20, 16" />
      </svg>
    </div>

    <!-- ===================================================== -->
    <!-- D8. DataV Decoration 8 (斜切对称科技折线装饰)          -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'decoration-8'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      :style="props.config.reverse ? { transform: 'scaleX(-1)' } : undefined"
      aria-hidden="true"
    >
      <polyline :stroke="c1" stroke-width="2" fill="none" :points="`0, 0 30, ${h / 2}`" />
      <polyline :stroke="c1" stroke-width="2" fill="none" :points="`20, 0 50, ${h / 2} ${w}, ${h / 2}`" />
      <polyline :stroke="c2" stroke-width="3" fill="none" :points="`0, ${h - 3}, ${Math.min(w, 200)}, ${h - 3}`" />
    </svg>

    <!-- ===================================================== -->
    <!-- D9. DataV Decoration 9 (旋转双环科技指示器)            -->
    <!-- ===================================================== -->
    <div
      v-else-if="props.config.variant === 'decoration-9'"
      class="relative flex h-full w-full items-center justify-center"
    >
      <svg :width="minDim" :height="minDim" viewBox="0 0 100 100" class="block" aria-hidden="true">
        <defs>
          <polygon :id="`${uid}_d9_poly`" points="15, 46.5, 21, 47.5, 21, 52.5, 15, 53.5" />
        </defs>
        <circle cx="50" cy="50" r="45" fill="transparent" :stroke="c2" stroke-width="6" stroke-dasharray="80, 100, 30, 100" stroke-opacity="0.4">
          <animateTransform attributeName="transform" type="rotate" values="0 50 50;360 50 50" :dur="`${dur}s`" repeatCount="indefinite" />
        </circle>
        <circle cx="50" cy="50" r="45" fill="transparent" :stroke="c1" stroke-width="4" stroke-dasharray="50, 66, 100, 66">
          <animateTransform attributeName="transform" type="rotate" values="0 50 50;-360 50 50" :dur="`${dur}s`" repeatCount="indefinite" />
        </circle>
        <circle cx="50" cy="50" r="38" fill="transparent" :stroke="c2" stroke-width="1.5" stroke-dasharray="5, 1" stroke-opacity="0.6" />
        <use
          v-for="idx in 20"
          :key="idx"
          :href="`#${uid}_d9_poly`"
          :stroke="c1"
          :fill="idx % 2 === 0 ? c1 : 'transparent'"
          :transform="`rotate(${idx * 18}, 50, 50)`"
        />
        <circle cx="50" cy="50" r="26" fill="transparent" :stroke="c2" stroke-width="1" stroke-dasharray="5, 1" />
      </svg>
      <span
        class="absolute font-mono font-bold"
        :style="{
          color: props.config.textColor || '#f8fafc',
          fontSize: `${resolveFontSize(16)}px`
        }"
      >
        {{ props.config.title || '66%' }}
      </span>
    </div>

    <!-- ===================================================== -->
    <!-- D12. DataV Decoration 12 (雷达扫描光晕装饰)            -->
    <!-- ===================================================== -->
    <div
      v-else-if="props.config.variant === 'decoration-12'"
      class="relative flex h-full w-full items-center justify-center"
    >
      <svg :width="minDim" :height="minDim" viewBox="0 0 120 120" class="block" aria-hidden="true">
        <defs>
          <radialGradient :id="`${uid}_d12_grad`" cx="50%" cy="50%" r="50%">
            <stop offset="0%" :stop-color="c1" stop-opacity="0.6" />
            <stop offset="100%" :stop-color="c1" stop-opacity="0" />
          </radialGradient>
        </defs>
        <!-- Concentric Radar Rings -->
        <circle cx="60" cy="60" r="54" fill="none" :stroke="c1" stroke-width="1" stroke-opacity="0.45" />
        <circle cx="60" cy="60" r="38" fill="none" :stroke="c1" stroke-width="1" stroke-dasharray="4 3" stroke-opacity="0.5" />
        <circle cx="60" cy="60" r="22" fill="none" :stroke="c2" stroke-width="1" stroke-opacity="0.55" />
        <line x1="6" y1="60" x2="114" y2="60" :stroke="c1" stroke-width="0.8" stroke-opacity="0.3" />
        <line x1="60" y1="6" x2="60" y2="114" :stroke="c1" stroke-width="0.8" stroke-opacity="0.3" />
        <!-- Pulsing Halo -->
        <circle cx="60" cy="60" r="8" fill="none" :stroke="c2" stroke-width="1.5">
          <animate attributeName="r" values="8;54" :dur="`${dur}s`" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.8;0" :dur="`${dur}s`" repeatCount="indefinite" />
        </circle>
        <!-- Rotating Radar Sweep Wedge -->
        <g>
          <path d="M 60 60 L 60 6 A 54 54 0 0 1 108 35 Z" :fill="`url(#${uid}_d12_grad)`" />
          <line x1="60" y1="60" x2="60" y2="6" :stroke="c2" stroke-width="2" />
          <animateTransform attributeName="transform" type="rotate" values="0 60 60;360 60 60" :dur="`${dur}s`" repeatCount="indefinite" />
        </g>
        <circle cx="60" cy="60" r="3" :fill="c2" />
      </svg>
    </div>

    <!-- ===================================================== -->
    <!-- Sci-Fi Buttons (button-scifi-1 / 2 / 3)                -->
    <!-- ===================================================== -->
    <div
      v-else
      class="relative flex h-full w-full items-center justify-center cursor-pointer group"
    >
      <svg :width="w" :height="h" class="absolute inset-0 block h-full w-full" aria-hidden="true">
        <template v-if="props.config.variant === 'button-scifi-1'">
          <polygon
            :fill="bg"
            :stroke="c1"
            stroke-width="1.8"
            :points="`14, 3 ${w - 4}, 3 ${w - 4}, ${h - 14} ${w - 14}, ${h - 3} 4, ${h - 3} 4, 14`"
          />
          <polyline fill="none" :stroke="c2" stroke-width="3" :points="`4, 22 4, 14 14, 3 26, 3`" />
          <polyline fill="none" :stroke="c2" stroke-width="3" :points="`${w - 4}, ${h - 22} ${w - 4}, ${h - 14} ${w - 14}, ${h - 3} ${w - 26}, ${h - 3}`" />
        </template>
        <template v-else-if="props.config.variant === 'button-scifi-2'">
          <polygon
            :fill="bg"
            :stroke="c1"
            stroke-width="1.8"
            :points="`16, 4 ${w - 16}, 4 ${w - 4}, ${h / 2} ${w - 16}, ${h - 4} 16, ${h - 4} 4, ${h / 2}`"
          />
          <line x1="20" y1="8" :x2="w - 20" y2="8" :stroke="c2" stroke-width="1" stroke-dasharray="4,2" />
        </template>
        <template v-else>
          <rect
            x="3"
            y="3"
            :width="Math.max(10, w - 6)"
            :height="Math.max(10, h - 6)"
            rx="4"
            :fill="bg"
            :stroke="c1"
            stroke-width="1.8"
          />
          <line x1="3" y1="10" x2="3" :y2="h - 10" :stroke="c2" stroke-width="4" />
          <line :x1="w - 3" y1="10" :x2="w - 3" :y2="h - 10" :stroke="c2" stroke-width="4" />
        </template>
      </svg>

      <span
        class="relative z-10 truncate px-3 font-semibold tracking-wide transition-transform group-hover:scale-105"
        :style="{
          color: props.config.textColor || '#f8fafc',
          fontSize: `${resolveFontSize(14)}px`
        }"
      >
        {{ props.config.title || 'DataV 科技按钮' }}
      </span>
    </div>
  </div>
</template>
