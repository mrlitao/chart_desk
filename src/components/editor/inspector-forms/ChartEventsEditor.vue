<script setup lang="ts">
import { Plus, Trash2, Zap } from 'lucide-vue-next'
import type { ChartEventBinding, ChartEventName } from '@/types/schema'
import type { ChartElement } from '@/core/elements/ChartElement'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import Select from '@/components/ui/Select.vue'
import Switch from '@/components/ui/Switch.vue'
import Badge from '@/components/ui/Badge.vue'
import MonacoCodeEditor from '@/components/code-editor/MonacoCodeEditor.vue'

const props = defineProps<{
  element: ChartElement
}>()

const emit = defineEmits<{
  (e: 'change'): void
}>()

const CHART_EVENT_OPTIONS: Array<{ label: string; value: ChartEventName }> = [
  { label: '点击 (click)', value: 'click' },
  { label: '双击 (dblclick)', value: 'dblclick' },
  { label: '鼠标移入 (mouseover)', value: 'mouseover' },
  { label: '鼠标移出 (mouseout)', value: 'mouseout' },
  { label: '鼠标按下 (mousedown)', value: 'mousedown' },
  { label: '鼠标松开 (mouseup)', value: 'mouseup' },
  { label: '图例切换 (legendselectchanged)', value: 'legendselectchanged' },
  { label: '区域缩放 (datazoom)', value: 'datazoom' },
  { label: '饼图选中 (pieselectchanged)', value: 'pieselectchanged' },
  { label: '数据选中 (selectchanged)', value: 'selectchanged' }
]

const HANDLER_TEMPLATES: Array<{ label: string; code: string }> = [
  {
    label: '联动全局变量',
    code: [
      '// 点击图表项时更新全局变量，自动联动触发绑定了该变量的数据协议',
      'if (params?.name !== undefined) {',
      '  context.setVariable("selectedCategory", params.name)',
      '}'
    ].join('\n')
  },
  {
    label: '通知 Iframe',
    code: [
      '// 通过 Bridge 向画布内所有 Iframe 广播点击事件（"*" 可替换为具体元素 ID）',
      'context.postToIframe("*", {',
      '  seriesName: params?.seriesName,',
      '  name: params?.name,',
      '  value: params?.value',
      '}, "CHART_CLICK")'
    ].join('\n')
  },
  {
    label: '打开外链',
    code: [
      '// 根据点击的维度名称跳转外部详情页',
      'if (params?.name) {',
      '  context.openUrl(`https://example.com/detail?name=${encodeURIComponent(params.name)}`)',
      '}'
    ].join('\n')
  },
  {
    label: '打印调试',
    code: 'console.info("[ChartDesk Event]", params?.seriesName, params?.name, params?.value)'
  }
]

function addEvent(eventName: ChartEventName = 'click') {
  if (!Array.isArray(props.element.events)) {
    props.element.events = []
  }
  const item: ChartEventBinding = {
    id: `evt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    eventName,
    enabled: true,
    handlerCode: HANDLER_TEMPLATES[0].code
  }
  props.element.events.push(item)
  emit('change')
}

function removeEvent(id: string) {
  props.element.events = props.element.events.filter((e) => e.id !== id)
  emit('change')
}

function applyTemplate(evt: ChartEventBinding, code: string) {
  evt.handlerCode = code
  emit('change')
}
</script>

<template>
  <div class="space-y-3">
    <!-- Top Header Bar -->
    <div class="flex items-center justify-between rounded-md border border-border bg-muted/30 px-3 py-2.5">
      <div class="flex items-center gap-1.5 font-semibold text-sm">
        <Zap class="h-4 w-4 text-[#22C55E]" />
        <span>图表交互事件</span>
        <Badge variant="secondary" class="font-mono text-[11px]">
          {{ props.element.events.length }}
        </Badge>
      </div>
      <Button variant="default" size="xs" @click="addEvent('click')">
        <Plus class="h-3.5 w-3.5" />
        <span>新增事件</span>
      </Button>
    </div>

    <div class="rounded-md border border-border/70 bg-muted/20 px-3 py-2 text-xs text-muted-foreground leading-relaxed">
      预览或生产渲染模式下自动绑定至 ECharts 实例。回调可用参数：
      <code class="font-mono text-foreground">params</code>、
      <code class="font-mono text-foreground">context</code>（含
      <code class="font-mono text-foreground">setVariable</code> /
      <code class="font-mono text-foreground">postToIframe</code> /
      <code class="font-mono text-foreground">openUrl</code> /
      <code class="font-mono text-foreground">chart</code>）、
      <code class="font-mono text-foreground">vars</code>。
    </div>

    <!-- Empty State -->
    <div
      v-if="props.element.events.length === 0"
      class="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-background/60 px-4 py-8 text-center"
    >
      <Zap class="h-7 w-7 text-muted-foreground/50" />
      <div class="text-xs text-muted-foreground">暂未配置图表交互事件</div>
      <Button variant="outline" size="xs" @click="addEvent('click')">
        <Plus class="h-3 w-3" />
        <span>添加点击事件 (click)</span>
      </Button>
    </div>

    <!-- Event Binding Cards -->
    <div v-else class="space-y-3">
      <div
        v-for="evt in props.element.events"
        :key="evt.id"
        class="rounded-lg border border-border/80 bg-background p-3 space-y-2.5 shadow-xs"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex-1 min-w-0">
            <Select
              :model-value="evt.eventName"
              :options="CHART_EVENT_OPTIONS"
              @update:model-value="evt.eventName = $event as ChartEventName; emit('change')"
            />
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <Switch
              :model-value="evt.enabled"
              @update:model-value="evt.enabled = $event; emit('change')"
            />
            <Button
              variant="ghost"
              size="icon"
              class="h-7 w-7"
              title="删除事件"
              aria-label="删除事件"
              @click="removeEvent(evt.id)"
            >
              <Trash2 class="h-3.5 w-3.5 text-destructive" />
            </Button>
          </div>
        </div>

        <div class="space-y-1">
          <label class="text-xs font-medium text-muted-foreground" title="可选 ECharts query 过滤器，如 series、series.bar、xAxis">
            触发范围过滤 (query，可选)
          </label>
          <Input
            class="h-7 font-mono text-xs"
            :model-value="evt.query || ''"
            placeholder="留空监听全部，如 series 或 series.bar"
            @update:model-value="evt.query = String($event).trim() || undefined; emit('change')"
          />
        </div>

        <!-- Quick Templates -->
        <div class="flex flex-wrap items-center gap-1">
          <span class="text-[11px] text-muted-foreground">快捷模板：</span>
          <button
            v-for="tpl in HANDLER_TEMPLATES"
            :key="tpl.label"
            type="button"
            class="rounded border border-border bg-muted/40 px-1.5 py-0.5 text-[11px] text-muted-foreground hover:border-[#22C55E] hover:text-foreground cursor-pointer"
            @click="applyTemplate(evt, tpl.code)"
          >
            {{ tpl.label }}
          </button>
        </div>

        <MonacoCodeEditor
          :model-value="evt.handlerCode"
          language="javascript"
          height="110px"
          :title="`编辑 ${evt.eventName} 事件回调 (params, context, vars)`"
          @update:model-value="evt.handlerCode = $event; emit('change')"
        />
      </div>
    </div>
  </div>
</template>
