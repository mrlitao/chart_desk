<script setup lang="ts">
import { Loader2 } from 'lucide-vue-next'
import { useGlobalLoading } from '@/composables/useGlobalLoading'

const { isLoading, loadingMessage } = useGlobalLoading()
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-150"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-150"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isLoading"
        role="status"
        aria-live="polite"
        aria-busy="true"
        class="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm select-none"
      >
        <div class="flex flex-col items-center gap-3 rounded-xl border border-border bg-card/95 px-6 py-5 shadow-2xl">
          <Loader2 class="h-8 w-8 animate-spin text-[#22C55E]" />
          <span class="text-sm font-medium text-foreground">{{ loadingMessage }}</span>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
