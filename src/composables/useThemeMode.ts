import { computed, watchEffect, type ComputedRef, type Ref } from 'vue'
import { useStorage, usePreferredDark } from '@vueuse/core'

let themeModeRef: Ref<ThemePreference> | null = null
let isDarkRef: ComputedRef<boolean> | null = null
let domSyncInitialized = false

function ensureThemeState() {
  if (!themeModeRef) {
    themeModeRef = useStorage<ThemePreference>('chart-desk-theme-preference', 'dark')
  }
  if (!isDarkRef) {
    const preferredDark = usePreferredDark()
    const modeRef = themeModeRef
    isDarkRef = computed<boolean>(() => {
      if (modeRef.value === 'auto') {
        return preferredDark.value
      }
      return modeRef.value === 'dark'
    })
  }
  if (!domSyncInitialized && typeof document !== 'undefined') {
    domSyncInitialized = true
    const darkRef = isDarkRef
    watchEffect(() => {
      document.documentElement.classList.toggle('dark', darkRef.value)
      document.documentElement.style.colorScheme = darkRef.value ? 'dark' : 'light'
    })
  }
  return {
    themeMode: themeModeRef,
    isDark: isDarkRef
  }
}

export function useThemeMode() {
  const { themeMode, isDark } = ensureThemeState()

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
