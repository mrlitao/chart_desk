import { ref, computed } from 'vue'

const loadingCounter = ref(0)
const loadingMessage = ref('正在请求数据...')

export function showGlobalLoading(message = '正在请求数据...'): void {
  loadingMessage.value = message
  loadingCounter.value += 1
}

export function hideGlobalLoading(): void {
  loadingCounter.value = Math.max(0, loadingCounter.value - 1)
}

export function useGlobalLoading() {
  return {
    isLoading: computed(() => loadingCounter.value > 0),
    loadingMessage: computed(() => loadingMessage.value),
    showGlobalLoading,
    hideGlobalLoading
  }
}
