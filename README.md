# ChartDesk — 面向 Vue 3 的面向对象 ECharts 图表配置器与渲染引擎

ChartDesk 是一个基于 **TypeScript + Vite + Vue 3 + VueRouter + VueUse + shadcn-ui 极简风格 + ECharts + VS Code Monaco Editor** 构建的可视化图表配置器与多协议数据流引擎。

核心逻辑全部采用 **TypeScript Class 面向对象架构** 编写，支持同时以 **Vue 3 组件（编辑组件 `<ChartEditor />` / 预览组件 `<ChartRenderer />`）** 或 **无头核心类库 (`ChartDeskEngine`)** 的方式导入并发布至 npm。

---

## 核心特性

1. **shadcn-ui 极简工作台布局**：左（组件预设库与图层）、中（缩放标尺、网格吸附、框选、辅助对齐线画布）、右（上下文感知属性面板）三栏设计。
2. **VS Code Monaco Editor 核心代码引擎**：内置 `<MonacoCodeEditor />`，支持编辑全局/局部 ECharts Option JSON、数据转换回调函数 `(data, option) => option` 以及 SVG 源码。
3. **图纸与多图形几何控制**：
   - 选中图纸：配置图纸宽高、背景色/背景图、自由/网格吸附布局。
   - 选中单图表：配置位置坐标、宽高、层级、旋转、容器布局、背景色/背景图、**相对图纸 6 向对齐**。
   - 选中多图表（Shift/Ctrl 点击或画布框选）：支持**多图形相对对齐**（左/水平居中/右/顶/垂直居中/底）、**水平/垂直等间距分布**、**等宽/等高尺寸同步**与批量外观设置。
4. **ECharts Option 继承体系**：
   - 未选中任何图表（选中图纸）时配置全局 `globalOption`。
   - 选中单个图表时配置局部 `option`，默认开启 `inheritGlobalOption` 深度继承全局配置（自动合并 `title`, `legend`, `grid`, `tooltip`, `color`, `textStyle` 等）。
5. **多协议数据源引擎 (`HTTP` / `SSE` / `MQTT`)**：
   - 图纸级可配置多个不同协议的数据源数组 (`Array<DataSourceConfig>`)，支持 **HTTP 轮询**、**SSE (`@microsoft/fetch-event-source`)**、**MQTT (`mqtt.js` WebSocket)**。
   - 单个图表可**选择复用任一全局协议 + 编写回调填充**，或**单独配置私有 HTTP/SSE/MQTT 协议 + 编写回调填充**。
6. **JSON 描述文件导入/导出与编辑/预览分离**：
   - 一键导出完整 JSON 描述文件，或加载 JSON 描述文件 1:1 还原渲染。
   - 拆分为 `<ChartEditor />`（完整配置器）与 `<ChartRenderer />`（纯预览/生产渲染器）。

---

## 使用方式

### 1. 作为 Vue 3 编辑与预览组件使用

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ChartEditor, ChartRenderer, type ChartDeskSchema } from 'chart-desk'
import 'chart-desk/style.css'

const schema = ref<ChartDeskSchema>()
const isPreview = ref(false)

function onSchemaChange(nextSchema: ChartDeskSchema) {
  schema.value = nextSchema
}
</script>

<template>
  <!-- 编辑模式 -->
  <ChartEditor v-if="!isPreview" @change="onSchemaChange" />

  <!-- 纯预览/生产渲染模式：传入导出的 JSON 描述对象或字符串即可渲染 -->
  <ChartRenderer v-else-if="schema" :schema="schema" :auto-fit="true" />
</template>
```

### 2. 直接 `import` 核心 Class 引擎使用

```ts
import {
  ChartDeskEngine,
  OptionMerger,
  DataSourceManager
} from 'chart-desk'

// 1. 实例化核心引擎
const engine = new ChartDeskEngine()

// 2. 从预设库添加柱状图与折线图
const barChart = engine.addElementFromPreset('bar-basic', { x: 40, y: 100 })
const lineChart = engine.addElementFromPreset('line-smooth', { x: 500, y: 100 })

// 3. 多选并执行顶对齐与等宽同步
engine.selection.selectMultiple([barChart.id, lineChart.id])
engine.alignSelectedElements('top')
engine.matchSelectedElementsSize('width')

// 4. 导出 JSON 描述文件
const jsonString = engine.exportJSONString(true)

// 5. 加载 JSON 描述文件还原画布
engine.loadJSON(jsonString)
```

---

## 本地开发与构建命令

```bash
# 启动开发演示服务 (含 /editor 与 /preview 路由)
pnpm dev

# TypeScript 类型检查
pnpm typecheck

# 构建可发布至 npm 的库文件 (输出至 dist/)
pnpm build:lib
```
