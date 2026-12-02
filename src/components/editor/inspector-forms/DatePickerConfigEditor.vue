<script setup lang="ts">
import { Lock } from 'lucide-vue-next'
import {
  DATE_PICKER_FORMAT_OPTIONS,
  serializeDatePickerVariableCode
} from '@/core/elements/DatePickerElement'
import Input from '@/components/ui/Input.vue'
import ComboInput from '@/components/ui/ComboInput.vue'
import Switch from '@/components/ui/Switch.vue'
import Badge from '@/components/ui/Badge.vue'
import ColorPicker from '@/components/ui/ColorPicker.vue'
import DatePickerView from '@/components/ui/DatePickerView.vue'
import type { DatePickerConfigEditorProps } from './types'

const props = defineProps<DatePickerConfigEditorProps>()

const emit = defineEmits<{
  (e: 'change'): void
  (e: 'sync-variable'): void
}>()

function handleDefaultValueChange(val: string | [string, string] | null) {
  props.element.datePickerConfig.value = val
  emit('sync-variable')
  emit('change')
}

function handleInheritThemeToggle(inherit: boolean) {
  props.element.datePickerConfig.inheritGlobalTheme = inherit
  if (!inherit) {
    if ((props.element.style.borderWidth ?? 0) <= 0) {
      props.element.style.borderWidth = 1
    }
    if (!props.element.style.borderColor || props.element.style.borderColor === 'transparent') {
      props.element.style.borderColor = '#334155'
    }
  }
  emit('change')
}
</script>

<template>
  <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs">
    <div class="flex items-center justify-between">
      <div class="font-semibold">日期选择器</div>
      <Badge
        v-if="props.element.datePickerConfig.boundVariableName"
        variant="secondary"
        class="font-mono text-[11px] bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/30"
        title="自动绑定的全局变量名（可在图纸全局变量面板与数据协议传参中引用）"
      >
        <Lock class="mr-1 h-2.5 w-2.5" />
        {{ props.element.datePickerConfig.boundVariableName }}
      </Badge>
    </div>

    <div class="flex items-center justify-between">
      <label class="text-sm font-medium inspector-label">快捷预设</label>
      <Switch
        :model-value="Boolean(props.element.datePickerConfig.showPresets)"
        @update:model-value="props.element.datePickerConfig.showPresets = $event; emit('change')"
      />
    </div>

    <!-- Interactive Default Value Picker inside Inspector -->
    <div class="space-y-1">
      <label class="text-sm font-medium inspector-label">默认日期</label>
      <div class="h-8 rounded-md border border-input bg-background">
        <DatePickerView
          :config="{
            ...props.element.datePickerConfig,
            inheritGlobalTheme: false,
            textColor: 'hsl(var(--foreground))',
            fontSize: 13
          }"
          :interactive="true"
          @update:value="handleDefaultValueChange"
        />
      </div>
    </div>

    <div class="space-y-1">
      <label class="text-sm font-medium inspector-label" title="组件视图展示格式 (displayFormat)">视图格式</label>
      <ComboInput
        :model-value="props.element.datePickerConfig.displayFormat || 'YYYY-MM-DD'"
        :options="DATE_PICKER_FORMAT_OPTIONS"
        value-type="string"
        placeholder="YYYY-MM-DD"
        @update:model-value="
          props.element.datePickerConfig.displayFormat = String($event) || 'YYYY-MM-DD';
          emit('change')
        "
      />
    </div>

    <div class="space-y-1">
      <label
        class="text-sm font-medium inspector-label"
        title="值变更输出格式 (valueFormat)：含时间时单日补全 00:00:00，范围补全 00:00:00 ~ 23:59:59"
      >
        输出格式
      </label>
      <ComboInput
        :model-value="props.element.datePickerConfig.valueFormat || 'YYYY-MM-DD'"
        :options="DATE_PICKER_FORMAT_OPTIONS"
        value-type="string"
        placeholder="YYYY-MM-DD"
        @update:model-value="
          props.element.datePickerConfig.valueFormat = String($event) || 'YYYY-MM-DD';
          emit('sync-variable');
          emit('change')
        "
      />
    </div>

    <div class="space-y-1">
      <label class="text-sm font-medium inspector-label">占位文本</label>
      <Input
        :model-value="props.element.datePickerConfig.placeholder || ''"
        placeholder="选择日期"
        @update:model-value="props.element.datePickerConfig.placeholder = String($event); emit('change')"
      />
    </div>

    <!-- 继承全局主题：独立一行，位于字号上方 -->
    <div class="flex items-center justify-between border-t border-border/70 pt-2.5">
      <label class="text-sm font-medium inspector-label">继承全局主题</label>
      <Switch
        :model-value="props.element.datePickerConfig.inheritGlobalTheme !== false"
        @update:model-value="handleInheritThemeToggle"
      />
    </div>

    <!-- 字号 + 文字颜色同行（非继承全局主题时展示文字颜色） -->
    <div class="grid grid-cols-2 gap-2.5 items-center">
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">字号 (px)</label>
        <Input
          type="number"
          min="10"
          max="36"
          :model-value="props.element.datePickerConfig.fontSize ?? 13"
          @update:model-value="
            props.element.datePickerConfig.fontSize = Math.max(10, Number($event) || 13);
            emit('change')
          "
        />
      </div>
      <div
        v-if="props.element.datePickerConfig.inheritGlobalTheme === false"
        class="space-y-1"
      >
        <label class="block text-sm font-medium inspector-label">文字颜色</label>
        <ColorPicker
          :model-value="props.element.datePickerConfig.textColor || '#e2e8f0'"
          @update:model-value="props.element.datePickerConfig.textColor = $event; emit('change')"
        />
      </div>
    </div>

    <!-- 非继承全局主题时：边框设置 -->
    <div
      v-if="props.element.datePickerConfig.inheritGlobalTheme === false"
      class="grid grid-cols-3 gap-2 border-t border-border/70 pt-2.5"
    >
      <div class="space-y-1">
        <label class="block text-sm font-medium inspector-label">边框颜色</label>
        <ColorPicker
          :model-value="props.element.style.borderColor || '#334155'"
          @update:model-value="props.element.style.borderColor = $event; emit('change')"
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">边框宽 (px)</label>
        <Input
          type="number"
          min="0"
          max="20"
          :model-value="props.element.style.borderWidth ?? 0"
          @update:model-value="
            props.element.style.borderWidth = Math.max(0, Number($event) || 0);
            emit('change')
          "
        />
      </div>
      <div class="space-y-1">
        <label class="text-sm font-medium inspector-label">圆角 (px)</label>
        <Input
          type="number"
          min="0"
          max="48"
          :model-value="props.element.style.borderRadius ?? 6"
          @update:model-value="
            props.element.style.borderRadius = Math.max(0, Number($event) || 0);
            emit('change')
          "
        />
      </div>
    </div>

    <!-- Live Bound Variable Output Preview -->
    <div class="space-y-1 border-t border-border pt-2.5">
      <label class="text-sm font-medium inspector-label">全局变量实时值</label>
      <div class="rounded-md border border-border/70 bg-muted/40 px-2.5 py-2 font-mono text-xs text-foreground/90 overflow-x-auto select-text">
        {{ serializeDatePickerVariableCode(props.element.datePickerConfig) }}
      </div>
    </div>
  </div>
</template>
