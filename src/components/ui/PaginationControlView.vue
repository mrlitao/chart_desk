<script setup lang="ts">
import { computed } from 'vue'
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-vue-next'
import type { EChartsOptionRecord, PaginationElementConfig } from '@/types/schema'
import { resolveControlTheme } from '@/core/elements/controlTheme'
import { clampNumber } from '@/utils/unit'

const props = withDefaults(
  defineProps<{
    config: PaginationElementConfig
    globalOption?: EChartsOptionRecord
    globalFontFamily?: string
    interactive?: boolean
  }>(),
  {
    interactive: true,
    globalFontFamily: ''
  }
)

const emit = defineEmits<{
  (e: 'update:value', page: number): void
}>()

const theme = computed(() =>
  resolveControlTheme(props.config, props.globalOption, props.globalFontFamily)
)

const totalPages = computed(() => {
  const total = Math.floor(clampNumber(props.config.total, 1, 10_000_000, 1))
  const pageSize = Math.floor(clampNumber(props.config.pageSize, 1, 10_000, 10))
  return Math.max(1, Math.ceil(total / pageSize))
})

const safeCurrent = computed(() =>
  Math.floor(clampNumber(props.config.currentPage, 1, totalPages.value, 1))
)

type PageToken = { type: 'page'; page: number } | { type: 'ellipsis'; key: string }

const pageTokens = computed<PageToken[]>(() => {
  const total = totalPages.value
  const current = safeCurrent.value
  const siblings = Math.floor(clampNumber(props.config.siblingCount, 0, 2, 1))
  const totalNumbers = siblings * 2 + 5

  if (total <= totalNumbers) {
    return Array.from({ length: total }, (_, i) => ({ type: 'page', page: i + 1 }))
  }

  const leftSibling = Math.max(current - siblings, 1)
  const rightSibling = Math.min(current + siblings, total)
  const showLeftDots = leftSibling > 2
  const showRightDots = rightSibling < total - 1

  const tokens: PageToken[] = []
  if (!showLeftDots && showRightDots) {
    const leftCount = 3 + 2 * siblings
    for (let i = 1; i <= leftCount; i++) tokens.push({ type: 'page', page: i })
    tokens.push({ type: 'ellipsis', key: 'right' })
    tokens.push({ type: 'page', page: total })
  } else if (showLeftDots && !showRightDots) {
    tokens.push({ type: 'page', page: 1 })
    tokens.push({ type: 'ellipsis', key: 'left' })
    const rightCount = 3 + 2 * siblings
    for (let i = total - rightCount + 1; i <= total; i++) tokens.push({ type: 'page', page: i })
  } else {
    tokens.push({ type: 'page', page: 1 })
    tokens.push({ type: 'ellipsis', key: 'left' })
    for (let i = leftSibling; i <= rightSibling; i++) tokens.push({ type: 'page', page: i })
    tokens.push({ type: 'ellipsis', key: 'right' })
    tokens.push({ type: 'page', page: total })
  }
  return tokens
})

function goToPage(page: number) {
  if (!props.interactive) return
  const clamped = Math.min(totalPages.value, Math.max(1, page))
  if (clamped !== safeCurrent.value) {
    emit('update:value', clamped)
  }
}
</script>

<template>
  <nav
    aria-label="pagination"
    class="flex h-full w-full items-center justify-center gap-1 px-2"
    :class="props.interactive ? '' : 'pointer-events-none select-none'"
    :style="{
      color: theme.textColor,
      fontFamily: theme.fontFamily,
      fontSize: `${props.config.fontSize ?? 13}px`
    }"
  >
    <button
      type="button"
      aria-label="上一页"
      :disabled="safeCurrent <= 1"
      :tabindex="props.interactive ? 0 : -1"
      class="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-40 disabled:cursor-not-allowed"
      :class="props.interactive ? (theme.mode === 'light' ? 'cursor-pointer hover:bg-black/5' : 'cursor-pointer hover:bg-white/10') : ''"
      @click.stop="goToPage(safeCurrent - 1)"
    >
      <ChevronLeft class="h-3.5 w-3.5 shrink-0" />
      <span class="hidden sm:inline">上一页</span>
    </button>

    <template v-for="token in pageTokens" :key="token.type === 'page' ? `p:${token.page}` : `e:${token.key}`">
      <span
        v-if="token.type === 'ellipsis'"
        aria-hidden="true"
        class="inline-flex h-8 w-7 items-center justify-center opacity-60"
      >
        <MoreHorizontal class="h-3.5 w-3.5" />
      </span>
      <button
        v-else
        type="button"
        :aria-current="token.page === safeCurrent ? 'page' : undefined"
        :tabindex="props.interactive ? 0 : -1"
        class="inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 font-mono font-medium transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        :class="props.interactive ? 'cursor-pointer' : ''"
        :style="
          token.page === safeCurrent
            ? {
                backgroundColor: theme.accentColor,
                color: theme.accentForeground,
                fontWeight: '600'
              }
            : {
                color: theme.textColor,
                border: `1px solid ${theme.borderColor}`
              }
        "
        @click.stop="goToPage(token.page)"
      >
        {{ token.page }}
      </button>
    </template>

    <button
      type="button"
      aria-label="下一页"
      :disabled="safeCurrent >= totalPages"
      :tabindex="props.interactive ? 0 : -1"
      class="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-40 disabled:cursor-not-allowed"
      :class="props.interactive ? (theme.mode === 'light' ? 'cursor-pointer hover:bg-black/5' : 'cursor-pointer hover:bg-white/10') : ''"
      @click.stop="goToPage(safeCurrent + 1)"
    >
      <span class="hidden sm:inline">下一页</span>
      <ChevronRight class="h-3.5 w-3.5 shrink-0" />
    </button>
  </nav>
</template>
