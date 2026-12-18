<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'
import { sanitizeSvgMarkup } from '@/utils/svg'
import type { SvgIconProps } from './types'

const props = withDefaults(defineProps<SvgIconProps>(), {
  spin: false,
  class: ''
})

const resolvedSizeStyle = computed<Record<string, string>>(() => {
  const style: Record<string, string> = {}
  if (props.size !== undefined && props.size !== '') {
    const dim = typeof props.size === 'number' ? `${props.size}px` : props.size
    style.width = dim
    style.height = dim
    style.fontSize = dim
  }
  if (props.color) {
    style.color = props.color
  }
  return style
})

const iconOverrideStyle = computed<Record<string, string>>(() => {
  const style: Record<string, string> = {}
  if (props.fill) style.fill = props.fill
  if (props.stroke) style.stroke = props.stroke
  return style
})

const rawSvgVars = computed<Record<string, string>>(() => {
  const vars: Record<string, string> = {}
  if (props.fill) vars['--svg-icon-fill'] = props.fill
  if (props.stroke) vars['--svg-icon-stroke'] = props.stroke
  if (props.strokeWidth !== undefined) vars['--svg-icon-stroke-width'] = String(props.strokeWidth)
  return vars
})

const rawSvgOverrideClasses = computed(() => ({
  'has-fill-override': Boolean(props.fill),
  'has-stroke-override': Boolean(props.stroke),
  'has-stroke-width-override': props.strokeWidth !== undefined
}))

const sanitizedSvg = computed(() => sanitizeSvgMarkup(props.svg))
</script>

<template>
  <span
    :title="props.title"
    :role="props.title ? 'img' : undefined"
    :aria-label="props.title || undefined"
    :aria-hidden="props.title ? undefined : 'true'"
    :class="
      cn(
        'inline-flex shrink-0 items-center justify-center align-middle leading-none select-none w-[1em] h-[1em]',
        props.spin ? 'animate-spin' : '',
        props.class
      )
    "
    :style="resolvedSizeStyle"
  >
    <!-- 1. Component Icon (lucide-vue-next / custom Vue SVG component) -->
    <component
      :is="props.icon"
      v-if="props.icon"
      class="h-[1em] w-[1em] shrink-0"
      :stroke-width="props.strokeWidth"
      :style="iconOverrideStyle"
    />

    <!-- 2. Raw SVG String -->
    <span
      v-else-if="props.svg"
      class="svg-icon-raw inline-flex h-[1em] w-[1em] items-center justify-center"
      :class="rawSvgOverrideClasses"
      :style="rawSvgVars"
      v-html="sanitizedSvg"
    />

    <!-- 3. Icon Font Class (e.g. iconfont / remixicon) -->
    <i
      v-else-if="props.iconClass"
      :class="cn('inline-flex items-center justify-center leading-none text-[1em]', props.iconClass)"
      :style="iconOverrideStyle"
    />

    <!-- 4. Inline SVG Slot Fallback -->
    <span
      v-else
      class="svg-icon-raw inline-flex h-[1em] w-[1em] items-center justify-center"
      :class="rawSvgOverrideClasses"
      :style="rawSvgVars"
    >
      <slot />
    </span>
  </span>
</template>

<style scoped>
.svg-icon-raw :deep(svg) {
  width: 1em;
  height: 1em;
  display: block;
}

.svg-icon-raw.has-fill-override :deep(svg),
.svg-icon-raw.has-fill-override :deep(path),
.svg-icon-raw.has-fill-override :deep(circle),
.svg-icon-raw.has-fill-override :deep(ellipse),
.svg-icon-raw.has-fill-override :deep(rect),
.svg-icon-raw.has-fill-override :deep(polygon) {
  fill: var(--svg-icon-fill);
}

.svg-icon-raw.has-stroke-override :deep(svg),
.svg-icon-raw.has-stroke-override :deep(path),
.svg-icon-raw.has-stroke-override :deep(circle),
.svg-icon-raw.has-stroke-override :deep(ellipse),
.svg-icon-raw.has-stroke-override :deep(rect),
.svg-icon-raw.has-stroke-override :deep(line),
.svg-icon-raw.has-stroke-override :deep(polyline),
.svg-icon-raw.has-stroke-override :deep(polygon) {
  stroke: var(--svg-icon-stroke);
}

.svg-icon-raw.has-stroke-width-override :deep(svg),
.svg-icon-raw.has-stroke-width-override :deep(path),
.svg-icon-raw.has-stroke-width-override :deep(circle),
.svg-icon-raw.has-stroke-width-override :deep(ellipse),
.svg-icon-raw.has-stroke-width-override :deep(rect),
.svg-icon-raw.has-stroke-width-override :deep(line),
.svg-icon-raw.has-stroke-width-override :deep(polyline),
.svg-icon-raw.has-stroke-width-override :deep(polygon) {
  stroke-width: var(--svg-icon-stroke-width);
}
</style>
