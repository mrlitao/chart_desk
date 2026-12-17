import { computed, effectScope, watchEffect, type ComputedRef, type EffectScope, type Ref } from 'vue'
import { useStorage, usePreferredDark } from '@vueuse/core'

let themeScope: EffectScope | null = null
let themeModeRef: Ref<ThemePreference> | null = null
let isDarkRef: ComputedRef<boolean> | null = null

function ensureThemeState() {
  if (!themeScope) {
    // Detached scope prevents the first calling component's unmount from disposing
    // the singleton storage/media-query/DOM watchers.
    themeScope = effectScope(true)
    themeScope.run(() => {
      const modeRef = useStorage<ThemePreference>('chart-desk-theme-preference', 'dark')
      const preferredDark = usePreferredDark()
      const darkRef = computed<boolean>(() => {
        if (modeRef.value === 'auto') {
          return preferredDark.value
        }
        return modeRef.value === 'dark'
      })
      if (typeof document !== 'undefined') {
        watchEffect(() => {
          document.documentElement.classList.toggle('dark', darkRef.value)
          document.documentElement.style.colorScheme = darkRef.value ? 'dark' : 'light'
        })
      }
      themeModeRef = modeRef
      isDarkRef = darkRef
    })
  }
  return {
    themeMode: themeModeRef!,
    isDark: isDarkRef!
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
