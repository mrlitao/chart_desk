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
import DatePickerView from '@/components/ui/DatePickerView.vue'
import BoundControlThemeSection from './BoundControlThemeSection.vue'
import { COMPONENT_VAR_BADGE_CLASS } from '@/utils/variableBadge'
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
</script>

<template>
  <div class="rounded-lg border border-border/80 bg-background p-3.5 space-y-3 shadow-xs">
    <div class="flex items-center justify-between">
      <div class="font-semibold">日期选择器</div>
      <Badge
        v-if="props.element.datePickerConfig.boundVariableName"
        variant="secondary"
        class="font-mono text-[11px] border"
        :class="COMPONENT_VAR_BADGE_CLASS"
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

    <BoundControlThemeSection
      :config="props.element.datePickerConfig"
      :element-style="props.element.style"
      :live-value-code="serializeDatePickerVariableCode(props.element.datePickerConfig)"
      @change="emit('change')"
    />
  </div>
</template>
