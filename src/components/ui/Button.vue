<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'

export interface ButtonProps {
  variant?: 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive'
  size?: 'default' | 'sm' | 'xs' | 'icon'
  disabled?: boolean
  active?: boolean
  type?: 'button' | 'submit' | 'reset'
  class?: string
}

const props = withDefaults(defineProps<ButtonProps>(), {
  variant: 'default',
  size: 'default',
  disabled: false,
  active: false,
  type: 'button',
  class: ''
})

const classes = computed(() => {
  const base =
    'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-150 cursor-pointer active:scale-[0.96] active:brightness-90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 select-none'

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    default: 'bg-[#22C55E] text-white shadow-sm hover:bg-[#16a34a] active:bg-[#15803d]',
    secondary: 'bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/75 active:bg-secondary/60',
    outline: 'border border-input bg-background shadow-sm hover:bg-accent hover:border-[#22C55E]/60 hover:text-accent-foreground active:bg-accent/80',
    ghost: 'hover:bg-accent hover:text-accent-foreground active:bg-accent/70',
    destructive: 'bg-destructive text-white shadow-sm hover:bg-destructive/90 active:bg-destructive/80'
  }

  const activeCls = props.active
    ? 'bg-[#22C55E] text-white border-[#22C55E] shadow-sm hover:bg-[#16a34a] hover:text-white'
    : ''

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    default: 'h-9 px-3.5 py-2 text-sm',
    sm: 'h-8 rounded-md px-3 text-sm',
    xs: 'h-7 rounded px-2.5 text-sm',
    icon: 'h-8 w-8'
  }

  return cn(base, variants[props.variant], sizes[props.size], activeCls, props.class)
})
</script>

<template>
  <button :type="props.type" :disabled="props.disabled" :class="classes">
    <slot />
  </button>
</template>
