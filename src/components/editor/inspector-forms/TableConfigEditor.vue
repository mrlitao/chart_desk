<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Plus, Trash2 } from 'lucide-vue-next'
import type { TableElement } from '@/core/elements/TableElement'
import type { TableCellBorderMode, TableScrollMode } from '@/types/schema'
import { parseRelaxedObject } from '@/utils/jsObjectCodec'
import { clampIntegerValue, parseIntegerInput } from '@/utils/numericInput'
import Input from '@/components/ui/Input.vue'
import Switch from '@/components/ui/Switch.vue'
import Badge from '@/components/ui/Badge.vue'
import Button from '@/components/ui/Button.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'
import BoundControlThemeSection from './BoundControlThemeSection.vue'

const props = defineProps<{
  element: TableElement
}>()

const emit = defineEmits<{
  (e: 'change'): void
}>()

const rowsJsonText = computed(() => JSON.stringify(props.element.tableConfig.rows || [], null, 2))
const rowsParseError = ref('')

watch(
  () => props.element.id,
  () => {
    rowsParseError.value = ''
  }
)

function handleRowsJsonUpdate(raw: string) {
  try {
    const parsed = parseRelaxedObject<unknown>(raw)
    if (!Array.isArray(parsed)) {
      rowsParseError.value = '表格数据必须为对象数组（Array<Record<string, any>>）'
      return
    }
    rowsParseError.value = ''
    props.element.tableConfig.rows = parsed.filter(
      (r): r is Record<string, unknown> => Boolean(r && typeof r === 'object' && !Array.isArray(r))
    )
    emit('change')
  } catch (err) {
    rowsParseError.value = `JSON 格式错误：${err instanceof Error ? err.message : String(err)}`
  }
}

function addColumn() {
  const existingKeys = new Set(props.element.tableConfig.columns.map((c) => c.key))
  let nextIdx = props.element.tableConfig.columns.length + 1
  while (existingKeys.has(`col_${nextIdx}`)) {
    nextIdx += 1
  }
  props.element.tableConfig.columns.push({
    key: `col_${nextIdx}`,
    title: `列 ${nextIdx}`,
    align: 'left'
  })
  emit('change')
}

function removeColumn(idx: number) {
  if (props.element.tableConfig.columns.length <= 1) return
  props.element.tableConfig.columns.splice(idx, 1)
  emit('change')
}

type TableNumericField = 'headFontSize' | 'rowHeight' | 'scrollSpeed' | 'scrollIntervalMs'

function handleNumericInput(field: TableNumericField, raw: string | number, min: number, max?: number) {
  if (raw === '') return
  const res = parseIntegerInput(raw, min, max)
  if (!Number.isFinite(Number(raw))) return
  props.element.tableConfig[field] = res.value
  if (res.valid) emit('change')
}

function normalizeNumericField(
  field: TableNumericField,
  min: number,
  max: number | undefined,
  fallback: number,
  event?: Event | string | number
) {
  const next = clampIntegerValue(
    props.element.tableConfig[field],
    min,
    max,
    fallback,
    event
  )
  if (props.element.tableConfig[field] !== next) {
    props.element.tableConfig[field] = next
    emit('change')
  }
}
</script>

<template>
  <div class="space-y-3.5">
    <!-- 1. 表头列配置 -->
    <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-2.5 shadow-xs">
      <div class="flex items-center justify-between">
        <div class="font-semibold">表头列配置</div>
        <Button size="sm" variant="outline" class="h-6 px-2 text-xs" @click="addColumn">
          <Plus class="mr-1 h-3 w-3" />
          添加列
        </Button>
      </div>

      <div class="space-y-2">
        <div
          v-for="(col, idx) in props.element.tableConfig.columns"
          :key="idx"
          class="rounded-md border border-border/70 bg-muted/20 p-2 space-y-1.5"
        >
          <div class="grid grid-cols-[1fr_1fr_auto] items-center gap-1.5">
            <Input
              :model-value="col.title"
              placeholder="列标题"
              class="h-7 text-xs"
              @update:model-value="col.title = String($event); emit('change')"
            />
            <Input
              :model-value="col.key"
              placeholder="字段 key"
              class="h-7 font-mono text-xs"
              @update:model-value="col.key = String($event); emit('change')"
            />
            <button
              type="button"
              :disabled="props.element.tableConfig.columns.length <= 1"
              class="inline-flex h-7 w-7 items-center justify-center rounded border border-border text-muted-foreground hover:border-destructive hover:text-destructive disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              title="删除列"
              aria-label="删除列"
              @click="removeColumn(idx)"
            >
              <Trash2 class="h-3.5 w-3.5" />
            </button>
          </div>
          <div class="grid grid-cols-[90px_1fr] items-center gap-1.5">
            <Input
              :model-value="col.width || ''"
              placeholder="列宽 (auto)"
              class="h-7 font-mono text-xs"
              @update:model-value="col.width = String($event).trim() || undefined; emit('change')"
            />
            <SegmentedControl
              size="xs"
              :model-value="col.align || 'left'"
              :options="[
                { value: 'left', label: '左' },
                { value: 'center', label: '中' },
                { value: 'right', label: '右' }
              ]"
              @update:model-value="col.align = $event as 'left' | 'center' | 'right'; emit('change')"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 2. 表头样式 (Head Style) & 固定表头 -->
    <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-2.5 shadow-xs">
      <div class="flex items-center justify-between">
        <div class="font-semibold">表头样式</div>
        <button
          v-if="props.element.tableConfig.headBgColor || props.element.tableConfig.headTextColor"
          type="button"
          class="text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline cursor-pointer"
          @click="
            props.element.tableConfig.headBgColor = undefined;
            props.element.tableConfig.headTextColor = undefined;
            emit('change')
          "
        >
          恢复默认
        </button>
      </div>

      <div class="flex items-center justify-between">
        <label class="text-sm font-medium inspector-label">固定表头</label>
        <Switch
          :model-value="props.element.tableConfig.fixedHeader"
          @update:model-value="props.element.tableConfig.fixedHeader = $event; emit('change')"
        />
      </div>

      <div class="flex items-center justify-between">
        <label class="text-sm font-medium inspector-label">表头加粗</label>
        <Switch
          :model-value="props.element.tableConfig.headBold !== false"
          @update:model-value="props.element.tableConfig.headBold = $event; emit('change')"
        />
      </div>

      <div class="grid grid-cols-3 gap-2 pt-0.5">
        <div class="space-y-1">
          <label class="block text-sm font-medium inspector-label">表头背景</label>
          <ColorPicker
            :model-value="props.element.tableConfig.headBgColor || '#1e293b'"
            @update:model-value="props.element.tableConfig.headBgColor = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="block text-sm font-medium inspector-label">表头文字</label>
          <ColorPicker
            :model-value="props.element.tableConfig.headTextColor || '#e2e8f0'"
            @update:model-value="props.element.tableConfig.headTextColor = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">表头字号</label>
          <Input
            type="number"
            min="10"
            max="28"
            :model-value="props.element.tableConfig.headFontSize ?? 12"
            @update:model-value="handleNumericInput('headFontSize', $event, 10, 28)"
            @change="normalizeNumericField('headFontSize', 10, 28, 12)"
            @blur="normalizeNumericField('headFontSize', 10, 28, 12, $event)"
          />
        </div>
      </div>
    </div>

    <!-- 3. 行与单元格边框样式 -->
    <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-2.5 shadow-xs">
      <div class="flex items-center justify-between">
        <div class="font-semibold">行与单元格样式</div>
        <button
          v-if="props.element.tableConfig.stripeColor || props.element.tableConfig.cellBorderColor"
          type="button"
          class="text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline cursor-pointer"
          @click="
            props.element.tableConfig.stripeColor = undefined;
            props.element.tableConfig.cellBorderColor = undefined;
            emit('change')
          "
        >
          恢复默认
        </button>
      </div>

      <div class="flex items-center justify-between">
        <label class="text-sm font-medium inspector-label">斑马纹</label>
        <Switch
          :model-value="props.element.tableConfig.striped"
          @update:model-value="props.element.tableConfig.striped = $event; emit('change')"
        />
      </div>

      <div
        class="grid gap-2.5 items-center"
        :class="props.element.tableConfig.striped ? 'grid-cols-2' : 'grid-cols-1'"
      >
        <div v-if="props.element.tableConfig.striped" class="space-y-1">
          <label class="block text-sm font-medium inspector-label">斑马纹颜色</label>
          <ColorPicker
            :model-value="props.element.tableConfig.stripeColor || 'rgba(255, 255, 255, 0.045)'"
            @update:model-value="props.element.tableConfig.stripeColor = $event; emit('change')"
          />
        </div>
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">行高 (px)</label>
          <Input
            type="number"
            min="24"
            max="96"
            :model-value="props.element.tableConfig.rowHeight ?? 36"
            @update:model-value="handleNumericInput('rowHeight', $event, 24, 96)"
            @change="normalizeNumericField('rowHeight', 24, 96, 36)"
            @blur="normalizeNumericField('rowHeight', 24, 96, 36, $event)"
          />
        </div>
      </div>

      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">单元格边框</label>
        <SegmentedControl
          :model-value="props.element.tableConfig.cellBorderMode"
          :options="[
            { value: 'none', label: '无边框' },
            { value: 'horizontal', label: '行分割线' },
            { value: 'grid', label: '全网格' }
          ]"
          @update:model-value="
            props.element.tableConfig.cellBorderMode = $event as TableCellBorderMode;
            emit('change')
          "
        />
      </div>

      <div
        v-if="props.element.tableConfig.cellBorderMode !== 'none'"
        class="grid grid-cols-2 gap-2.5 items-center"
      >
        <div class="space-y-1">
          <label class="text-sm font-medium inspector-label">边框线型</label>
          <SegmentedControl
            size="xs"
            :model-value="props.element.tableConfig.cellBorderStyle"
            :options="[
              { value: 'solid', label: '实线' },
              { value: 'dashed', label: '虚线' }
            ]"
            @update:model-value="
              props.element.tableConfig.cellBorderStyle = $event as 'solid' | 'dashed';
              emit('change')
            "
          />
        </div>
        <div class="space-y-1">
          <label class="block text-sm font-medium inspector-label">单元格边框色</label>
          <ColorPicker
            :model-value="props.element.tableConfig.cellBorderColor || '#334155'"
            @update:model-value="props.element.tableConfig.cellBorderColor = $event; emit('change')"
          />
        </div>
      </div>
    </div>

    <!-- 4. 滚动循环播放 -->
    <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-2.5 shadow-xs">
      <div class="font-semibold">滚动循环播放</div>

      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">滚动模式</label>
        <SegmentedControl
          :model-value="props.element.tableConfig.scrollMode"
          :options="[
            { value: 'none', label: '不滚动' },
            { value: 'smooth', label: '缓慢滚动' },
            { value: 'step', label: '单行滑动' }
          ]"
          @update:model-value="
            props.element.tableConfig.scrollMode = $event as TableScrollMode;
            emit('change')
          "
        />
      </div>

      <div v-if="props.element.tableConfig.scrollMode === 'smooth'" class="space-y-1">
        <label class="text-sm font-medium inspector-label">滚动速度 (px/s)</label>
        <Input
          type="number"
          min="10"
          max="200"
          :model-value="props.element.tableConfig.scrollSpeed"
          @update:model-value="handleNumericInput('scrollSpeed', $event, 10, 200)"
          @change="normalizeNumericField('scrollSpeed', 10, 200, 28)"
          @blur="normalizeNumericField('scrollSpeed', 10, 200, 28, $event)"
        />
      </div>

      <div v-if="props.element.tableConfig.scrollMode === 'step'" class="space-y-1">
        <label class="text-sm font-medium inspector-label">单行滑动间隔 (ms)</label>
        <Input
          type="number"
          min="500"
          max="60000"
          step="200"
          :model-value="props.element.tableConfig.scrollIntervalMs"
          @update:model-value="handleNumericInput('scrollIntervalMs', $event, 500, 60000)"
          @change="normalizeNumericField('scrollIntervalMs', 500, 60000, 2000)"
          @blur="normalizeNumericField('scrollIntervalMs', 500, 60000, 2000, $event)"
        />
      </div>

      <div v-if="props.element.tableConfig.scrollMode !== 'none'" class="flex items-center justify-between">
        <label class="text-sm font-medium inspector-label">悬停暂停滚动</label>
        <Switch
          :model-value="props.element.tableConfig.pauseOnHover !== false"
          @update:model-value="props.element.tableConfig.pauseOnHover = $event; emit('change')"
        />
      </div>
    </div>

    <!-- 5. 静态行数据 -->
    <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-2.5 shadow-xs">
      <div class="flex items-center justify-between">
        <div class="font-semibold">静态行数据</div>
        <Badge variant="outline" class="font-mono text-[11px]">
          {{ props.element.tableConfig.rows.length }} 行
        </Badge>
      </div>
      <MonacoCodeEditor
        :model-value="rowsJsonText"
        language="json"
        height="110px"
        title="编辑表格静态行数据 (Array<Record<string, any>>)"
        @update:model-value="handleRowsJsonUpdate"
      />
      <p v-if="rowsParseError" class="text-xs text-destructive break-all">
        {{ rowsParseError }}
      </p>
    </div>

    <!-- 6. 全局主题继承与外边框 -->
    <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-2.5 shadow-xs">
      <div class="font-semibold">主题与外框</div>
      <BoundControlThemeSection
        :config="props.element.tableConfig"
        :element-style="props.element.style"
        :show-live-value="false"
        @change="emit('change')"
      />
    </div>
  </div>
</template>
