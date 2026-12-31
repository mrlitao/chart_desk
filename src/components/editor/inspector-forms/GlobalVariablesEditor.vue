<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Plus, X, Lock, Globe, Variable, AlertCircle } from 'lucide-vue-next'
import type { GlobalVariableItem } from '@/types/schema'
import {
  GLOBAL_VAR_COLORS,
  validateVariableName,
  generateUniqueVariableName,
  evaluateVariableCode
} from '@/core/engine/GlobalVariableRuntime'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import Badge from '@/components/ui/Badge.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'
import {
  COMPONENT_VAR_BADGE_CLASS,
  GLOBAL_VAR_BADGE_CLASS,
  getVariableTypeBadgeClass
} from '@/utils/variableBadge'

const props = defineProps<{
  variables: GlobalVariableItem[]
}>()

const emit = defineEmits<{
  (e: 'add', item: GlobalVariableItem): void
  (e: 'update', id: string, patch: Partial<GlobalVariableItem>): void
  (e: 'remove', id: string): void
  (e: 'change'): void
}>()

function handleAddVariable() {
  const nextName = generateUniqueVariableName('varItem', props.variables)
  const color = GLOBAL_VAR_COLORS[props.variables.length % GLOBAL_VAR_COLORS.length]
  const item: GlobalVariableItem = {
    id: `gv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: nextName,
    valueCode: `['A', 'B', 'C']`,
    locked: false,
    color
  }
  emit('add', item)
  emit('change')
}

const nameDrafts = ref<Record<string, string>>({})

watch(
  () => props.variables,
  (list) => {
    const activeIds = new Set(list.map((v) => v.id))
    for (const id of Object.keys(nameDrafts.value)) {
      if (!activeIds.has(id)) {
        delete nameDrafts.value[id]
      }
    }
  }
)

function handleNameDraft(item: GlobalVariableItem, raw: string | number) {
  if (item.locked) return
  nameDrafts.value[item.id] = String(raw)
}

function commitName(item: GlobalVariableItem, raw?: string | number) {
  if (item.locked) return
  const next = (raw !== undefined ? String(raw) : (nameDrafts.value[item.id] ?? item.name)).trim()
  if (next === item.name) {
    delete nameDrafts.value[item.id]
    return
  }
  const check = validateVariableName(next, props.variables, item.id)
  if (!check.valid) {
    nameDrafts.value[item.id] = raw !== undefined ? String(raw) : (nameDrafts.value[item.id] ?? next)
    return
  }
  delete nameDrafts.value[item.id]
  emit('update', item.id, { name: next })
  emit('change')
}

function handleNameEnter(item: GlobalVariableItem, event: KeyboardEvent) {
  if (event.isComposing) return
  commitName(item)
}

function handleCodeUpdate(item: GlobalVariableItem, code: string) {
  if (item.locked) return
  emit('update', item.id, { valueCode: code })
  emit('change')
}

function handleRemove(item: GlobalVariableItem) {
  if (item.locked) return
  delete nameDrafts.value[item.id]
  emit('remove', item.id)
  emit('change')
}

function getCardColor(item: GlobalVariableItem, idx: number): string {
  if (item.locked) return item.color || '#38bdf8'
  return item.color || GLOBAL_VAR_COLORS[idx % GLOBAL_VAR_COLORS.length]
}

// Memoized per-render validation & evaluation (avoids re-running `new Function` several times per card)
const nameValidationMap = computed(() => {
  const map = new Map<string, ReturnType<typeof validateVariableName>>()
  const effectiveVars = props.variables.map((v) =>
    v.id in nameDrafts.value ? { ...v, name: nameDrafts.value[v.id] } : v
  )
  for (const item of effectiveVars) {
    map.set(item.id, validateVariableName(item.name, effectiveVars, item.id))
  }
  return map
})

const valueEvalMap = computed(() => {
  const map = new Map<string, ReturnType<typeof evaluateVariableCode>>()
  for (const item of props.variables) {
    map.set(item.id, evaluateVariableCode(item.valueCode))
  }
  return map
})

function getNameValidation(item: GlobalVariableItem): { valid: boolean; reason?: string } {
  return nameValidationMap.value.get(item.id) ?? { valid: true }
}

function getValueEval(item: GlobalVariableItem): ReturnType<typeof evaluateVariableCode> {
  return (
    valueEvalMap.value.get(item.id) ?? { ok: true, value: undefined, typeLabel: 'undefined' }
  )
}
</script>

<template>
  <div class="space-y-3">
    <!-- Top Action Bar -->
    <div class="flex items-center justify-between rounded-md border border-border bg-muted/30 px-3 py-2.5">
      <div class="flex items-center gap-1.5 font-semibold text-sm">
        <Variable class="h-4 w-4 text-[#22C55E]" />
        <span>全局变量</span>
        <Badge variant="secondary" class="font-mono text-[11px]">
          {{ props.variables.length }}
        </Badge>
      </div>
      <Button variant="default" size="xs" @click="handleAddVariable">
        <Plus class="h-3.5 w-3.5" />
        <span>添加变量</span>
      </Button>
    </div>

    <!-- Empty State -->
    <div
      v-if="props.variables.length === 0"
      class="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-background/60 px-4 py-8 text-center"
    >
      <Variable class="h-7 w-7 text-muted-foreground/50" />
      <div class="text-xs text-muted-foreground">暂无全局变量</div>
      <Button variant="outline" size="xs" @click="handleAddVariable">
        <Plus class="h-3 w-3" />
        <span>添加变量</span>
      </Button>
    </div>

    <!-- Color-Block Variable Cards -->
    <div v-else class="space-y-2.5">
      <div
        v-for="(item, idx) in props.variables"
        :key="item.id"
        class="group relative rounded-lg border p-2.5 transition-all shadow-xs"
        :style="{
          borderColor: `${getCardColor(item, idx)}55`,
          backgroundColor: `${getCardColor(item, idx)}10`,
          borderLeftWidth: '4px',
          borderLeftColor: getCardColor(item, idx)
        }"
      >
        <!-- Hover Top-Left Delete Button (Hidden for locked component-bound variables) -->
        <button
          v-if="!item.locked"
          type="button"
          title="删除变量"
          aria-label="删除变量"
          class="absolute -left-2 -top-2 z-20 flex h-5 w-5 items-center justify-center rounded-full border border-destructive/40 bg-destructive text-white shadow-md opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring hover:scale-110 cursor-pointer"
          @click.stop="handleRemove(item)"
        >
          <X class="h-3 w-3" />
        </button>

        <!-- Row 1: Component Lock Tag (front) + Type Badge + Variable Name Input -->
        <div class="flex items-center gap-1.5 mb-2">
          <Badge
            v-if="item.locked"
            variant="secondary"
            class="shrink-0 gap-1 text-[10px] font-medium border"
            :class="COMPONENT_VAR_BADGE_CLASS"
            :title="`由组件「${item.boundElementName || '绑定组件'}」自动维护，不可在此编辑或删除`"
          >
            <Lock class="h-2.5 w-2.5" />
            <span class="max-w-[78px] truncate">{{ item.boundElementName || '组件绑定' }}</span>
          </Badge>
          <Badge
            v-else
            variant="secondary"
            class="shrink-0 gap-1 text-[10px] font-medium border"
            :class="GLOBAL_VAR_BADGE_CLASS"
            title="自定义全局变量"
          >
            <Globe class="h-2.5 w-2.5" />
            <span>全局</span>
          </Badge>

          <Badge
            :variant="getValueEval(item).ok ? 'outline' : 'destructive'"
            class="shrink-0 font-mono text-[10px] px-1.5"
            :class="getValueEval(item).ok ? getVariableTypeBadgeClass(getValueEval(item).typeLabel) : ''"
            :title="getValueEval(item).error || getValueEval(item).typeLabel"
          >
            {{ getValueEval(item).typeLabel }}
          </Badge>

          <div class="relative flex-1 min-w-0">
            <Input
              :lazy="false"
              :model-value="nameDrafts[item.id] ?? item.name"
              :disabled="Boolean(item.locked)"
              placeholder="变量名 (如 option)"
              class="h-7 font-mono text-xs bg-background/90"
              :class="!getNameValidation(item).valid ? 'border-destructive focus-visible:ring-destructive' : ''"
              @update:model-value="handleNameDraft(item, $event)"
              @change="commitName(item, $event)"
              @blur="commitName(item)"
              @keydown.enter="handleNameEnter(item, $event)"
            />
          </div>
        </div>

        <!-- Validation Error Strip (Only shown if invalid) -->
        <div
          v-if="!getNameValidation(item).valid"
          class="mb-1.5 flex items-center gap-1 text-[11px] text-destructive"
        >
          <AlertCircle class="h-3 w-3 shrink-0" />
          <span>{{ getNameValidation(item).reason }}</span>
        </div>

        <!-- Row 2: JS Value Code Editor Preview -->
        <div v-if="item.locked" class="rounded-md border border-border/70 bg-background/80 px-2.5 py-2 font-mono text-xs text-foreground/85 overflow-x-auto select-text">
          {{ item.valueCode }}
        </div>
        <MonacoCodeEditor
          v-else
          :model-value="item.valueCode"
          language="javascript"
          height="64px"
          :title="`编辑全局变量: ${item.name || '未命名'}`"
          @update:model-value="handleCodeUpdate(item, $event)"
        />
      </div>
    </div>
  </div>
</template>
