import { computed, watchEffect } from 'vue'
import { useStorage, usePreferredDark } from '@vueuse/core'

export type ThemePreference = 'dark' | 'light' | 'auto'

const themeMode = useStorage<ThemePreference>('chart-desk-theme-preference', 'dark')
const preferredDark = usePreferredDark()

const isDark = computed<boolean>(() => {
  if (themeMode.value === 'auto') {
    return preferredDark.value
  }
  return themeMode.value === 'dark'
})

if (typeof document !== 'undefined') {
  watchEffect(() => {
    document.documentElement.classList.toggle('dark', isDark.value)
    document.documentElement.style.colorScheme = isDark.value ? 'dark' : 'light'
  })
}

export function useThemeMode() {
  function setThemeMode(mode: ThemePreference) {
    themeMode.value = mode
  }

  function cycleThemeMode() {
    const order: ThemePreference[] = ['dark', 'light', 'auto']
    const idx = order.indexOf(themeMode.value)
    themeMode.value = order[(idx + 1) % order.length]
  }

  return {
    themeMode,
    isDark,
    setThemeMode,
    cycleThemeMode
  }
}
