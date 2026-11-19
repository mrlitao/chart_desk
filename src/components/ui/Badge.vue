<script setup lang="ts">
import { cn } from '@/lib/utils'

interface Props {
  variant?: 'default' | 'secondary' | 'outline' | 'destructive'
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  class: ''
})

const variants = {
  default: 'border-transparent bg-primary text-primary-foreground',
  secondary: 'border-transparent bg-secondary text-secondary-foreground',
  outline: 'text-foreground border-border',
  destructive: 'border-transparent bg-destructive text-destructive-foreground'
}
</script>

<template>
  <span
    :class="
      cn(
        'inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium transition-colors',
        variants[props.variant],
        props.class
      )
    "
  >
    <slot />
  </span>
</template>
