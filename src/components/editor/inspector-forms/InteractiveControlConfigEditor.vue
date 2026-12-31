<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Lock, Plus, Trash2 } from 'lucide-vue-next'
import type { BaseBoundControlConfig, ControlOptionItem, ControlOptionValue } from '@/types/schema'
import { clampIntegerValue, parseIntegerInput } from '@/utils/numericInput'
import { InputElement, serializeInputVariableCode } from '@/core/elements/InputElement'
import {
  PaginationElement,
  serializePaginationVariableCode
} from '@/core/elements/PaginationElement'
import {
  RadioGroupElement,
  serializeRadioGroupVariableCode
} from '@/core/elements/RadioGroupElement'
import { TabsElement, serializeTabsVariableCode } from '@/core/elements/TabsElement'
import {
  ToggleGroupElement,
  serializeToggleGroupVariableCode
} from '@/core/elements/ToggleGroupElement'
import Input from '@/components/ui/Input.vue'
import Badge from '@/components/ui/Badge.vue'
import Button from '@/components/ui/Button.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
import BoundControlThemeSection from './BoundControlThemeSection.vue'
import { COMPONENT_VAR_BADGE_CLASS } from '@/utils/variableBadge'

export type InteractiveControlElement =
  | InputElement
  | PaginationElement
  | RadioGroupElement
  | TabsElement
  | ToggleGroupElement

const props = defineProps<{
  element: InteractiveControlElement
}>()

const emit = defineEmits<{
  (e: 'change'): void
  (e: 'sync-variable'): void
}>()

const controlTitle = computed(() => {
  if (props.element instanceof InputElement) {
    return props.element.inputConfig.inputType === 'number' ? '数值输入框' : '文本输入框'
  }
  if (props.element instanceof PaginationElement) return '分页器'
  if (props.element instanceof RadioGroupElement) return '单选框组'
  if (props.element instanceof TabsElement) return '选项卡'
  return '多选选项卡'
})

const baseConfig = computed<BaseBoundControlConfig>(() => {
  if (props.element instanceof InputElement) return props.element.inputConfig
  if (props.element instanceof PaginationElement) return props.element.paginationConfig
  if (props.element instanceof RadioGroupElement) return props.element.radioGroupConfig
  if (props.element instanceof TabsElement) return props.element.tabsConfig
  return props.element.toggleGroupConfig
})

const liveVariableCode = computed(() => {
  if (props.element instanceof InputElement) {
    return serializeInputVariableCode(props.element.inputConfig)
  }
  if (props.element instanceof PaginationElement) {
    return serializePaginationVariableCode(props.element.paginationConfig)
  }
  if (props.element instanceof RadioGroupElement) {
    return serializeRadioGroupVariableCode(props.element.radioGroupConfig)
  }
  if (props.element instanceof TabsElement) {
    return serializeTabsVariableCode(props.element.tabsConfig)
  }
  return serializeToggleGroupVariableCode(props.element.toggleGroupConfig)
})

const optionList = computed<ControlOptionItem[] | null>(() => {
  if (props.element instanceof RadioGroupElement) return props.element.radioGroupConfig.options
  if (props.element instanceof TabsElement) return props.element.tabsConfig.options
  if (props.element instanceof ToggleGroupElement) return props.element.toggleGroupConfig.options
  return null
})

function notifyAll() {
  emit('sync-variable')
  emit('change')
}

const inputDefaultDraft = ref<string | number>('')

watch(
  () => (props.element instanceof InputElement ? props.element.inputConfig.value : undefined),
  (val) => {
    if (props.element instanceof InputElement) {
      inputDefaultDraft.value = val ?? (props.element.inputConfig.inputType === 'number' ? 0 : '')
    }
  },
  { immediate: true }
)

function commitInputDefault(raw?: string | number) {
  if (!(props.element instanceof InputElement)) return
  const source = raw !== undefined ? raw : inputDefaultDraft.value
  let next: string | number
  if (props.element.inputConfig.inputType === 'number') {
    const num = Number(source)
    next = source === '' || !Number.isFinite(num) ? 0 : num
  } else {
    next = String(source ?? '')
  }
  inputDefaultDraft.value = next
  if (props.element.inputConfig.value !== next) {
    props.element.inputConfig.value = next
    notifyAll()
  }
}

function handleInputDefaultEnter(event: KeyboardEvent) {
  if (event.isComposing) return
  commitInputDefault()
}

function addOption() {
  if (!optionList.value) return
  const existingValues = new Set(optionList.value.map((o) => String(o.value)))
  let nextIndex = optionList.value.length + 1
  while (existingValues.has(`opt_${nextIndex}`)) {
    nextIndex += 1
  }
  const newItem: ControlOptionItem = {
    label: `选项 ${nextIndex}`,
    value: `opt_${nextIndex}`
  }
  optionList.value.push(newItem)
  if (props.element instanceof RadioGroupElement && !props.element.radioGroupConfig.value) {
    props.element.radioGroupConfig.value = newItem.value
  } else if (props.element instanceof TabsElement && !props.element.tabsConfig.value) {
    props.element.tabsConfig.value = newItem.value
  }
  notifyAll()
}

function removeOption(idx: number) {
  if (!optionList.value || optionList.value.length <= 1) return
  const [removed] = optionList.value.splice(idx, 1)
  if (props.element instanceof RadioGroupElement) {
    if (props.element.radioGroupConfig.value === removed.value) {
      props.element.radioGroupConfig.value = optionList.value[0]?.value ?? ''
    }
  } else if (props.element instanceof TabsElement) {
    if (props.element.tabsConfig.value === removed.value) {
      props.element.tabsConfig.value = optionList.value[0]?.value ?? ''
    }
  } else if (props.element instanceof ToggleGroupElement) {
    props.element.toggleGroupConfig.value = props.element.toggleGroupConfig.value.filter(
      (v) => v !== removed.value
    )
  }
  notifyAll()
}

function updateOptionField(idx: number, field: 'label' | 'value', nextVal: string) {
  if (!optionList.value || !optionList.value[idx]) return
  const prevVal = optionList.value[idx].value
  optionList.value[idx][field] = nextVal
  let selectionChanged = false
  if (field === 'value' && prevVal !== nextVal) {
    if (props.element instanceof RadioGroupElement && props.element.radioGroupConfig.value === prevVal) {
      props.element.radioGroupConfig.value = nextVal
      selectionChanged = true
    } else if (props.element instanceof TabsElement && props.element.tabsConfig.value === prevVal) {
      props.element.tabsConfig.value = nextVal
      selectionChanged = true
    } else if (props.element instanceof ToggleGroupElement) {
      const prevArr = props.element.toggleGroupConfig.value
      if (prevArr.includes(prevVal)) {
        props.element.toggleGroupConfig.value = Array.from(
          new Set(prevArr.map((v) => (v === prevVal ? nextVal : v)))
        )
        selectionChanged = true
      }
    }
  }
  if (selectionChanged) {
    notifyAll()
  } else {
    emit('change')
  }
}

function toggleDefaultMultiValue(val: ControlOptionValue) {
  if (!(props.element instanceof ToggleGroupElement)) return
  const current = props.element.toggleGroupConfig.value || []
  props.element.toggleGroupConfig.value = current.includes(val)
    ? current.filter((v) => v !== val)
    : [...current, val]
  notifyAll()
}

type PaginationNumericField = 'currentPage' | 'total' | 'pageSize' | 'siblingCount'

function handlePaginationNumInput(field: PaginationNumericField, raw: string | number, min: number, max?: number) {
  if (!(props.element instanceof PaginationElement) || raw === '') return
  const res = parseIntegerInput(raw, min, max)
  if (!Number.isFinite(Number(raw))) return
  props.element.paginationConfig[field] = res.value
  if (res.valid) {
    if (field === 'currentPage') notifyAll()
    else emit('change')
  }
}

function normalizePaginationNum(
  field: PaginationNumericField,
  min: number,
  max: number | undefined,
  fallback: number,
  event?: Event | string | number
) {
  if (!(props.element instanceof PaginationElement)) return
  const cfg = props.element.paginationConfig
  const next = clampIntegerValue(cfg[field], min, max, fallback, event)
  let changed = false
  let pageChanged = false
  if (cfg[field] !== next) {
    cfg[field] = next
    changed = true
    if (field === 'currentPage') pageChanged = true
  }
  const maxPage = Math.max(1, Math.ceil(Math.max(1, cfg.total) / Math.max(1, cfg.pageSize)))
  if (cfg.currentPage > maxPage) {
    cfg.currentPage = maxPage
    changed = true
    pageChanged = true
  }
  if (changed) {
    if (pageChanged) notifyAll()
    else emit('change')
  }
}
</script>

<template>
  <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs">
    <div class="flex items-center justify-between">
      <div class="font-semibold">{{ controlTitle }}</div>
      <Badge
        v-if="baseConfig.boundVariableName"
        variant="secondary"
        class="font-mono text-[11px] border"
        :class="COMPONENT_VAR_BADGE_CLASS"
        title="自动绑定的全局变量名（可在图纸全局变量面板与数据协议传参中引用）"
      >
        <Lock class="mr-1 h-2.5 w-2.5" />
        {{ baseConfig.boundVariableName }}
      </Badge>
    </div>

    <!-- 1. Input Config -->
    <template v-if="props.element instanceof InputElement">
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">默认值</label>
        <Input
          :lazy="false"
          :type="props.element.inputConfig.inputType"
          :model-value="inputDefaultDraft"
          :placeholder="props.element.inputConfig.placeholder"
          @update:model-value="inputDefaultDraft = $event"
          @change="commitInputDefault($event)"
          @blur="commitInputDefault()"
          @keydown.enter="handleInputDefaultEnter"
        />
      </div>

      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">占位文本</label>
        <Input
          :model-value="props.element.inputConfig.placeholder || ''"
          placeholder="请输入内容..."
          @update:model-value="props.element.inputConfig.placeholder = String($event); emit('change')"
        />
      </div>
    </template>

    <!-- 2. Pagination Config -->
    <template v-else-if="props.element instanceof PaginationElement">
      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">当前页码</label>
          <Input
            type="number"
            min="1"
            :model-value="props.element.paginationConfig.currentPage"
            @update:model-value="handlePaginationNumInput('currentPage', $event, 1)"
            @change="normalizePaginationNum('currentPage', 1, undefined, 1)"
            @blur="normalizePaginationNum('currentPage', 1, undefined, 1, $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">总条数</label>
          <Input
            type="number"
            min="1"
            max="10000000"
            :model-value="props.element.paginationConfig.total"
            @update:model-value="handlePaginationNumInput('total', $event, 1, 10_000_000)"
            @change="normalizePaginationNum('total', 1, 10_000_000, 100)"
            @blur="normalizePaginationNum('total', 1, 10_000_000, 100, $event)"
          />
        </div>
      </div>

      <div class="grid grid-cols-2 gap-2.5">
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">每页条数</label>
          <Input
            type="number"
            min="1"
            max="10000"
            :model-value="props.element.paginationConfig.pageSize"
            @update:model-value="handlePaginationNumInput('pageSize', $event, 1, 10_000)"
            @change="normalizePaginationNum('pageSize', 1, 10_000, 10)"
            @blur="normalizePaginationNum('pageSize', 1, 10_000, 10, $event)"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">相邻页数</label>
          <Input
            type="number"
            min="0"
            max="2"
            :model-value="props.element.paginationConfig.siblingCount ?? 1"
            @update:model-value="
              props.element.paginationConfig.siblingCount = clampIntegerValue($event, 0, 2, 1);
              emit('change')
            "
          />
        </div>
      </div>
    </template>

    <!-- 3. RadioGroup / Tabs / ToggleGroup Shared Options Config -->
    <template v-else>
      <div v-if="props.element instanceof RadioGroupElement" class="space-y-1">
        <label class="text-sm font-medium inspector-label">排列方向</label>
        <SegmentedControl
          :model-value="props.element.radioGroupConfig.direction"
          :options="[
            { value: 'horizontal', label: '水平' },
            { value: 'vertical', label: '垂直' }
          ]"
          @update:model-value="props.element.radioGroupConfig.direction = $event as 'horizontal' | 'vertical'; emit('change')"
        />
      </div>

      <div v-if="props.element instanceof ToggleGroupElement" class="space-y-1">
        <label class="text-sm font-medium inspector-label">按钮样式</label>
        <SegmentedControl
          :model-value="props.element.toggleGroupConfig.variant || 'outline'"
          :options="[
            { value: 'outline', label: '描边' },
            { value: 'default', label: '填充' }
          ]"
          @update:model-value="props.element.toggleGroupConfig.variant = $event as 'outline' | 'default'; emit('change')"
        />
      </div>

      <!-- Default Selection Quick Pills -->
      <div v-if="optionList" class="space-y-1.5">
        <label class="text-sm font-medium inspector-label">
          {{ props.element instanceof ToggleGroupElement ? '默认选中（多选）' : '默认选中' }}
        </label>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="(opt, idx) in optionList"
            :key="`${idx}:${typeof opt.value}:${String(opt.value)}`"
            type="button"
            :aria-pressed="
              props.element instanceof ToggleGroupElement
                ? props.element.toggleGroupConfig.value.includes(opt.value)
                : props.element instanceof RadioGroupElement
                  ? props.element.radioGroupConfig.value === opt.value
                  : props.element.tabsConfig.value === opt.value
            "
            class="rounded-md border px-2 py-1 text-xs transition-colors cursor-pointer"
            :class="
              (props.element instanceof ToggleGroupElement
                ? props.element.toggleGroupConfig.value.includes(opt.value)
                : props.element instanceof RadioGroupElement
                  ? props.element.radioGroupConfig.value === opt.value
                  : props.element.tabsConfig.value === opt.value)
                ? 'border-[#22C55E] bg-[#22C55E]/15 text-emerald-700 dark:text-[#22C55E] font-medium'
                : 'border-border text-muted-foreground hover:bg-accent'
            "
            @click="
              props.element instanceof ToggleGroupElement
                ? toggleDefaultMultiValue(opt.value)
                : props.element instanceof RadioGroupElement
                  ? ((props.element.radioGroupConfig.value = opt.value), notifyAll())
                  : ((props.element.tabsConfig.value = opt.value), notifyAll())
            "
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <!-- Options List Editor -->
      <div v-if="optionList" class="space-y-1.5 border-t border-border/70 pt-2.5">
        <div class="flex items-center justify-between">
          <label class="text-sm font-medium inspector-label">选项列表</label>
          <Button size="sm" variant="outline" class="h-6 px-2 text-xs" @click="addOption">
            <Plus class="mr-1 h-3 w-3" />
            添加
          </Button>
        </div>

        <div class="space-y-1.5">
          <div
            v-for="(opt, idx) in optionList"
            :key="idx"
            class="grid grid-cols-[1fr_1fr_auto] items-center gap-1.5"
          >
            <Input
              :model-value="opt.label"
              placeholder="名称"
              class="h-7 text-xs"
              @update:model-value="updateOptionField(idx, 'label', String($event))"
            />
            <Input
              :model-value="String(opt.value)"
              placeholder="值"
              class="h-7 font-mono text-xs"
              @update:model-value="updateOptionField(idx, 'value', String($event))"
            />
            <button
              type="button"
              :disabled="optionList.length <= 1"
              class="inline-flex h-7 w-7 items-center justify-center rounded border border-border text-muted-foreground hover:border-destructive hover:text-destructive disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title="删除选项"
              aria-label="删除选项"
              @click="removeOption(idx)"
            >
              <Trash2 class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </template>

    <BoundControlThemeSection
      :config="baseConfig"
      :element-style="props.element.style"
      :live-value-code="liveVariableCode"
      :ensure-border-on-custom="
        props.element instanceof InputElement || props.element instanceof TabsElement
      "
      @change="emit('change')"
    />
  </div>
</template>
