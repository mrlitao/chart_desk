<script setup lang="ts">
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-vue-next'
import type { DatePickerElementConfig, EChartsOptionRecord } from '@/types/schema'
import {
  dateToIso,
  getTodayIso,
  shiftDaysIso,
  getMonthRangeIso,
  formatDatePickerDisplay,
  resolveDatePickerTheme
} from '@/core/elements/DatePickerElement'

const props = withDefaults(
  defineProps<{
    config: DatePickerElementConfig
    globalOption?: EChartsOptionRecord
    globalFontFamily?: string
    interactive?: boolean
  }>(),
  {
    interactive: true,
    globalFontFamily: ''
  }
)

const resolvedTheme = computed(() =>
  resolveDatePickerTheme(props.config, props.globalOption, props.globalFontFamily)
)

const inheritTheme = computed(() => props.config.inheritGlobalTheme !== false)

watch(
  () => props.interactive,
  (canInteract) => {
    if (!canInteract && open.value) {
      closePopover()
    }
  }
)

const emit = defineEmits<{
  (e: 'update:value', value: string | [string, string] | null): void
}>()

const triggerRef = ref<HTMLElement | null>(null)
const open = ref(false)
const popoverPos = ref({ top: 0, left: 0 })

const todayIso = ref(getTodayIso())
const nowDate = new Date()
const viewYear = ref(nowDate.getFullYear())
const viewMonth = ref(nowDate.getMonth()) // 0..11

// In range mode, tracks first clicked date while waiting for end date
const pendingRangeStart = ref<string | null>(null)
const hoverIso = ref<string | null>(null)

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

const displayText = computed(() => formatDatePickerDisplay(props.config))

const singlePresets = [
  { label: '今天', getValue: () => getTodayIso() },
  { label: '昨天', getValue: () => shiftDaysIso(-1) },
  { label: '3 天前', getValue: () => shiftDaysIso(-3) },
  { label: '7 天前', getValue: () => shiftDaysIso(-7) },
  { label: '30 天前', getValue: () => shiftDaysIso(-30) }
]

const rangePresets = [
  { label: '今天', getValue: (): [string, string] => [getTodayIso(), getTodayIso()] },
  { label: '昨天', getValue: (): [string, string] => [shiftDaysIso(-1), shiftDaysIso(-1)] },
  { label: '近 7 天', getValue: (): [string, string] => [shiftDaysIso(-6), getTodayIso()] },
  { label: '近 30 天', getValue: (): [string, string] => [shiftDaysIso(-29), getTodayIso()] },
  { label: '本月', getValue: (): [string, string] => getMonthRangeIso(0) },
  { label: '上月', getValue: (): [string, string] => getMonthRangeIso(-1) }
]

interface CalendarCell {
  iso: string
  day: number
  inCurrentMonth: boolean
}

const calendarCells = computed<CalendarCell[]>(() => {
  const year = viewYear.value
  const month = viewMonth.value
  const firstDay = new Date(year, month, 1)
  // Monday = 0 .. Sunday = 6
  const startOffset = (firstDay.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const prevMonthDays = new Date(year, month, 0).getDate()

  const cells: CalendarCell[] = []
  for (let i = startOffset - 1; i >= 0; i--) {
    const d = new Date(year, month - 1, prevMonthDays - i)
    cells.push({ iso: dateToIso(d), day: d.getDate(), inCurrentMonth: false })
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month, day)
    cells.push({ iso: dateToIso(d), day, inCurrentMonth: true })
  }
  const remaining = 42 - cells.length
  for (let day = 1; day <= remaining; day++) {
    const d = new Date(year, month + 1, day)
    cells.push({ iso: dateToIso(d), day, inCurrentMonth: false })
  }
  return cells
})

function syncViewToValue() {
  const val = props.config.value
  const iso = Array.isArray(val) ? val[0] : val
  if (typeof iso === 'string') {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso)
    if (m) {
      viewYear.value = Number(m[1])
      viewMonth.value = Number(m[2]) - 1
      return
    }
  }
  const d = new Date()
  viewYear.value = d.getFullYear()
  viewMonth.value = d.getMonth()
}

function updatePopoverPosition() {
  if (!triggerRef.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const popW = props.config.showPresets ? 388 : 280
  const popH = 316
  let left = Math.max(12, Math.min(rect.left, window.innerWidth - popW - 12))
  let top = rect.bottom + 6
  if (top + popH > window.innerHeight - 12) {
    top = Math.max(12, rect.top - popH - 6)
  }
  popoverPos.value = { top, left }
}

function togglePopover() {
  if (!props.interactive) return
  if (open.value) {
    closePopover()
    return
  }
  todayIso.value = getTodayIso()
  syncViewToValue()
  pendingRangeStart.value = null
  hoverIso.value = null
  updatePopoverPosition()
  open.value = true
  window.addEventListener('keydown', handleEscKey)
  window.addEventListener('resize', updatePopoverPosition)
  window.addEventListener('scroll', updatePopoverPosition, true)
}

function closePopover() {
  open.value = false
  pendingRangeStart.value = null
  hoverIso.value = null
  window.removeEventListener('keydown', handleEscKey)
  window.removeEventListener('resize', updatePopoverPosition)
  window.removeEventListener('scroll', updatePopoverPosition, true)
}

function handleEscKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value) {
    e.preventDefault()
    closePopover()
  }
}

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleEscKey)
  window.removeEventListener('resize', updatePopoverPosition)
  window.removeEventListener('scroll', updatePopoverPosition, true)
})

function prevMonth() {
  if (viewMonth.value === 0) {
    viewMonth.value = 11
    viewYear.value -= 1
  } else {
    viewMonth.value -= 1
  }
}

function nextMonth() {
  if (viewMonth.value === 11) {
    viewMonth.value = 0
    viewYear.value += 1
  } else {
    viewMonth.value += 1
  }
}

function isSameDateValue(
  a: string | [string, string] | null | undefined,
  b: string | [string, string] | null
): boolean {
  if (a === b) return true
  if (Array.isArray(a) && Array.isArray(b)) {
    return a[0] === b[0] && a[1] === b[1]
  }
  return false
}

function emitIfChanged(next: string | [string, string] | null) {
  if (!isSameDateValue(props.config.value, next)) {
    emit('update:value', next)
  }
}

function selectDay(iso: string) {
  if (props.config.mode === 'single') {
    emitIfChanged(iso)
    closePopover()
    return
  }
  // Range mode
  if (!pendingRangeStart.value) {
    pendingRangeStart.value = iso
  } else {
    const start = pendingRangeStart.value <= iso ? pendingRangeStart.value : iso
    const end = pendingRangeStart.value <= iso ? iso : pendingRangeStart.value
    pendingRangeStart.value = null
    emitIfChanged([start, end])
    closePopover()
  }
}

function applySinglePreset(getValue: () => string) {
  emitIfChanged(getValue())
  closePopover()
}

function applyRangePreset(getValue: () => [string, string]) {
  emitIfChanged(getValue())
  closePopover()
}

function clearValue() {
  emitIfChanged(null)
}

function getEffectiveRange(): [string, string] | null {
  if (props.config.mode !== 'range') return null
  if (pendingRangeStart.value) {
    const end = hoverIso.value || pendingRangeStart.value
    return pendingRangeStart.value <= end
      ? [pendingRangeStart.value, end]
      : [end, pendingRangeStart.value]
  }
  if (Array.isArray(props.config.value) && props.config.value[0] && props.config.value[1]) {
    return props.config.value
  }
  return null
}

function getCellStyle(cell: CalendarCell): Record<string, string> {
  const t = resolvedTheme.value
  const isToday = cell.iso === todayIso.value
  if (props.config.mode === 'single') {
    const selected = typeof props.config.value === 'string' && props.config.value === cell.iso
    if (selected) {
      return {
        backgroundColor: t.accentColor,
        color: t.accentForeground,
        fontWeight: '600'
      }
    }
    return {
      color: cell.inCurrentMonth ? t.textColor : t.mutedTextColor,
      opacity: cell.inCurrentMonth ? '1' : '0.45',
      ...(isToday ? { boxShadow: `inset 0 0 0 1px ${t.accentColor}`, fontWeight: '600' } : {})
    }
  }

  const range = getEffectiveRange()
  const isStart = Boolean(range && cell.iso === range[0])
  const isEnd = Boolean(range && cell.iso === range[1])
  const inRange = Boolean(range && cell.iso > range[0] && cell.iso < range[1])

  if (isStart || isEnd) {
    return {
      backgroundColor: t.accentColor,
      color: t.accentForeground,
      fontWeight: '600'
    }
  }
  if (inRange) {
    return {
      backgroundColor: t.accentSoftBg,
      color: t.textColor,
      borderRadius: '0px'
    }
  }
  return {
    color: cell.inCurrentMonth ? t.textColor : t.mutedTextColor,
    opacity: cell.inCurrentMonth ? '1' : '0.45',
    ...(isToday ? { boxShadow: `inset 0 0 0 1px ${t.accentColor}`, fontWeight: '600' } : {})
  }
}

function handleTriggerClick(e: MouseEvent) {
  if (!props.interactive) return
  e.stopPropagation()
  togglePopover()
}
</script>

<template>
  <div class="relative flex h-full w-full items-center">
    <button
      ref="triggerRef"
      type="button"
      aria-haspopup="dialog"
      :aria-expanded="open"
      :tabindex="props.interactive ? 0 : -1"
      class="group/dp flex h-full w-full items-center justify-between gap-2 border-0 bg-transparent px-3 py-1.5 text-left transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      :class="props.interactive ? 'cursor-pointer' : 'pointer-events-none select-none'"
      :style="{
        color: resolvedTheme.textColor,
        fontFamily: resolvedTheme.fontFamily,
        fontSize: `${props.config.fontSize ?? 13}px`
      }"
      @click="handleTriggerClick"
    >
      <span class="flex min-w-0 flex-1 items-center gap-2 truncate">
        <Calendar
          class="h-4 w-4 shrink-0"
          :style="{ color: inheritTheme ? resolvedTheme.accentColor : resolvedTheme.textColor, opacity: inheritTheme ? '0.9' : '0.7' }"
        />
        <span v-if="displayText" class="truncate">{{ displayText }}</span>
        <span v-else class="truncate" :style="{ color: resolvedTheme.mutedTextColor }">
          {{ props.config.placeholder || (props.config.mode === 'range' ? '选择日期范围' : '选择日期') }}
        </span>
      </span>
      <span
        v-if="displayText && props.interactive"
        class="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full opacity-0 transition-opacity group-hover/dp:opacity-75 hover:!opacity-100"
        title="清空日期"
        @mousedown.stop
        @click.stop="clearValue"
      >
        <X class="h-3 w-3" />
      </span>
    </button>

    <!-- Shadcn-UI Style Calendar Popover (Only active in interactive/preview mode) -->
    <Teleport to="body">
      <div
        v-if="open && props.interactive"
        class="fixed inset-0 z-[120]"
        @mousedown="closePopover"
      >
        <div
          class="dp-popover fixed z-[121] flex overflow-hidden rounded-lg border shadow-2xl backdrop-blur-md"
          :class="`dp-theme-${resolvedTheme.mode}`"
          :style="{
            top: `${popoverPos.top}px`,
            left: `${popoverPos.left}px`,
            backgroundColor: resolvedTheme.popoverBg,
            borderColor: resolvedTheme.borderColor,
            color: resolvedTheme.textColor,
            fontFamily: resolvedTheme.fontFamily
          }"
          @mousedown.stop
        >
          <!-- Optional Presets Column -->
          <div
            v-if="props.config.showPresets"
            class="flex w-28 shrink-0 flex-col gap-1 border-r p-2"
            :style="{ borderColor: resolvedTheme.borderColor }"
          >
            <div class="px-2 py-1 text-[11px] font-semibold" :style="{ color: resolvedTheme.mutedTextColor }">
              快捷预设
            </div>
            <template v-if="props.config.mode === 'single'">
              <button
                v-for="p in singlePresets"
                :key="p.label"
                type="button"
                class="dp-btn rounded-md px-2 py-1.5 text-left text-xs transition-colors cursor-pointer"
                @click="applySinglePreset(p.getValue)"
              >
                {{ p.label }}
              </button>
            </template>
            <template v-else>
              <button
                v-for="p in rangePresets"
                :key="p.label"
                type="button"
                class="dp-btn rounded-md px-2 py-1.5 text-left text-xs transition-colors cursor-pointer"
                @click="applyRangePreset(p.getValue)"
              >
                {{ p.label }}
              </button>
            </template>
          </div>

          <!-- Calendar Month Grid -->
          <div class="w-[272px] p-3">
            <!-- Header Navigation -->
            <div class="mb-2.5 flex items-center justify-between">
              <button
                type="button"
                title="上个月"
                aria-label="上个月"
                class="dp-btn inline-flex h-7 w-7 items-center justify-center rounded-md border cursor-pointer"
                :style="{ borderColor: resolvedTheme.borderColor }"
                @click="prevMonth"
              >
                <ChevronLeft class="h-4 w-4" />
              </button>
              <span class="text-sm font-semibold tabular-nums">
                {{ viewYear }}年 {{ viewMonth + 1 }}月
              </span>
              <button
                type="button"
                title="下个月"
                aria-label="下个月"
                class="dp-btn inline-flex h-7 w-7 items-center justify-center rounded-md border cursor-pointer"
                :style="{ borderColor: resolvedTheme.borderColor }"
                @click="nextMonth"
              >
                <ChevronRight class="h-4 w-4" />
              </button>
            </div>

            <!-- Weekday Labels -->
            <div
              class="mb-1 grid grid-cols-7 text-center text-[11px] font-medium"
              :style="{ color: resolvedTheme.mutedTextColor }"
            >
              <div v-for="w in WEEKDAYS" :key="w" class="py-1">{{ w }}</div>
            </div>

            <!-- Days Matrix -->
            <div class="grid grid-cols-7 gap-y-0.5 text-center">
              <button
                v-for="cell in calendarCells"
                :key="cell.iso"
                type="button"
                class="dp-btn mx-auto flex h-8 w-8 items-center justify-center rounded-md text-xs tabular-nums transition-colors cursor-pointer"
                :style="getCellStyle(cell)"
                @mouseenter="hoverIso = cell.iso"
                @click="selectDay(cell.iso)"
              >
                {{ cell.day }}
              </button>
            </div>

            <!-- Footer Status Hint (Range Mode) -->
            <div
              v-if="props.config.mode === 'range' && pendingRangeStart"
              class="mt-2 border-t pt-1.5 text-center text-[11px]"
              :style="{ borderColor: resolvedTheme.borderColor, color: resolvedTheme.accentColor }"
            >
              已选起始日 {{ pendingRangeStart }}，请选择结束日
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.dp-theme-light .dp-btn:hover {
  background-color: rgba(24, 24, 27, 0.08);
}
.dp-theme-dark .dp-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
}
.dp-theme-editor .dp-btn:hover {
  background-color: hsl(var(--accent));
}
</style>
