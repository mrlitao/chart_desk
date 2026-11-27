<script setup lang="ts">
import { ref, computed } from 'vue'
import { useElementSize } from '@vueuse/core'
import type { DataVNodeRendererProps } from './types'

const props = defineProps<DataVNodeRendererProps>()
const containerRef = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(containerRef)

const w = computed(() => Math.max(40, Math.round(width.value || 300)))
const h = computed(() => Math.max(24, Math.round(height.value || 180)))
const c1 = computed(() => props.config.primaryColor || '#38bdf8')
const c2 = computed(() => props.config.secondaryColor || '#1d4ed8')
const bg = computed(() => props.config.backgroundColor || 'transparent')
const dur = computed(() => props.config.duration || 3)

const uid = `dv_${Math.random().toString(36).slice(2, 9)}`

const box8Path = computed(() => {
  const pw = w.value
  const ph = h.value
  if (props.config.reverse) {
    return `M 2.5, 2.5 L 2.5, ${ph - 2.5} L ${pw - 2.5}, ${ph - 2.5} L ${pw - 2.5}, 2.5 L 2.5, 2.5`
  }
  return `M 2.5, 2.5 L ${pw - 2.5}, 2.5 L ${pw - 2.5}, ${ph - 2.5} L 2.5, ${ph - 2.5} L 2.5, 2.5`
})

const box8Length = computed(() => (w.value + h.value - 5) * 2)
const titleW = computed(() => Math.max(40, Math.min(w.value - 32, props.config.titleWidth || 200)))
</script>

<template>
  <div ref="containerRef" class="relative h-full w-full overflow-hidden select-none">
    <!-- ===================================================== -->
    <!-- 1. DataV Border Box 1 (四角科技切角边框)               -->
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
      <!-- Outer main frame -->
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
      <!-- Animated corner accents -->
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
    <!-- 2. DataV Border Box 2 (双线圆点边框)                   -->
    <!-- ===================================================== -->
    <svg
      v-else-if="props.config.variant === 'border-box-2'"
      :width="w"
      :height="h"
      class="block h-full w-full"
      aria-hidden="true"
    >
      <polygon
        :fill="bg"
        :points="`7, 7 ${w - 7}, 7 ${w - 7}, ${h - 7} 7, ${h - 7}`"
      />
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
    <!-- 3. DataV Border Box 8 (流光扫描边框)                   -->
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
            <animateMotion
              :dur="`${dur}s`"
              :path="box8Path"
              rotate="auto"
              repeatCount="indefinite"
            />
          </circle>
        </mask>
      </defs>
      <rect x="2.5" y="2.5" :width="Math.max(10, w - 5)" :height="Math.max(10, h - 5)" :fill="bg" />
      <use :href="`#${uid}_path`" :stroke="c1" stroke-width="1.5" />
      <use
        :href="`#${uid}_path`"
        :stroke="c2"
        stroke-width="3"
        :mask="`url(#${uid}_mask)`"
      >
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
    <!-- 4. DataV Border Box 11 (带顶部发光标题头边框)           -->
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
      <!-- Outer Frame -->
      <polyline
        fill="none"
        :stroke="c1"
        stroke-width="2"
        :points="`${(w - titleW) / 2}, 30 20, 30 7, 45 7, ${h - 20} 20, ${h - 7} ${w - 20}, ${h - 7} ${w - 7}, ${h - 20} ${w - 7}, 45 ${w - 20}, 30 ${(w + titleW) / 2}, 30`"
      />
      <!-- Title Trapezoid -->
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
        :font-size="props.config.fontSize || 15"
        font-weight="bold"
        text-anchor="middle"
      >
        {{ props.config.title || '数据监控模块' }}
      </text>
    </svg>

    <!-- ===================================================== -->
    <!-- 5. DataV Border Box 12 (柔和圆角发光框)                -->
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
      <!-- 4 Corner Glowing Arcs -->
      <path
        fill="none"
        :stroke="c2"
        stroke-width="2.5"
        stroke-linecap="round"
        d="M 4 24 L 4 12 Q 4 4 12 4 L 28 4"
      />
      <path
        fill="none"
        :stroke="c2"
        stroke-width="2.5"
        stroke-linecap="round"
        :d="`M ${w - 28} 4 L ${w - 12} 4 Q ${w - 4} 4 ${w - 4} 12 L ${w - 4} 24`"
      />
      <path
        fill="none"
        :stroke="c2"
        stroke-width="2.5"
        stroke-linecap="round"
        :d="`M 4 ${h - 24} L 4 ${h - 12} Q 4 ${h - 4} 12 ${h - 4} L 28 ${h - 4}`"
      />
      <path
        fill="none"
        :stroke="c2"
        stroke-width="2.5"
        stroke-linecap="round"
        :d="`M ${w - 28} ${h - 4} L ${w - 12} ${h - 4} Q ${w - 4} ${h - 4} ${w - 4} ${h - 12} L ${w - 4} ${h - 24}`"
      />
    </svg>

    <!-- ===================================================== -->
    <!-- 6. DataV Decoration 1 (矩阵点阵装饰)                   -->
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
    <!-- 7. DataV Decoration 3 (脉冲闪烁排灯)                   -->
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
    <!-- 8. DataV Decoration 5 (顶部主标题翼展装饰线)            -->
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
    <!-- 9. DataV Decoration 7 (双翼箭头带文字标题装饰)          -->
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
          fontSize: `${props.config.fontSize || 15}px`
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
    <!-- 10. DataV Sci-Fi Buttons (button-scifi-1 / 2 / 3)      -->
    <!-- ===================================================== -->
    <div
      v-else
      class="relative flex h-full w-full items-center justify-center cursor-pointer group"
    >
      <svg :width="w" :height="h" class="absolute inset-0 block h-full w-full" aria-hidden="true">
        <!-- Variant 1: Angled Cut Sci-Fi Button -->
        <template v-if="props.config.variant === 'button-scifi-1'">
          <polygon
            :fill="bg"
            :stroke="c1"
            stroke-width="1.8"
            :points="`14, 3 ${w - 4}, 3 ${w - 4}, ${h - 14} ${w - 14}, ${h - 3} 4, ${h - 3} 4, 14`"
          />
          <polyline
            fill="none"
            :stroke="c2"
            stroke-width="3"
            :points="`4, 22 4, 14 14, 3 26, 3`"
          />
          <polyline
            fill="none"
            :stroke="c2"
            stroke-width="3"
            :points="`${w - 4}, ${h - 22} ${w - 4}, ${h - 14} ${w - 14}, ${h - 3} ${w - 26}, ${h - 3}`"
          />
        </template>

        <!-- Variant 2: Hexagonal Shield Button -->
        <template v-else-if="props.config.variant === 'button-scifi-2'">
          <polygon
            :fill="bg"
            :stroke="c1"
            stroke-width="1.8"
            :points="`16, 4 ${w - 16}, 4 ${w - 4}, ${h / 2} ${w - 16}, ${h - 4} 16, ${h - 4} 4, ${h / 2}`"
          />
          <line x1="20" y1="8" :x2="w - 20" y2="8" :stroke="c2" stroke-width="1" stroke-dasharray="4,2" />
        </template>

        <!-- Variant 3: Holographic Alert Button -->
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
          fontSize: `${props.config.fontSize || 14}px`
        }"
      >
        {{ props.config.title || 'DataV 科技按钮' }}
      </span>
    </div>
  </div>
</template>
