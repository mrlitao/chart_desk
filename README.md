# ChartDesk — Vue 3 可视化大屏与 ECharts 图表配置引擎

ChartDesk 是一个面向 **Vue 3 + TypeScript** 的面向对象可视化图表配置器与多协议数据流渲染引擎，采用 **shadcn-ui 极简工作台风格**，内置 **VS Code Monaco Editor** 与 **ECharts / ECharts-GL / DataV / 交互筛选控件 / 滚动数据表格**。

项目以 **标准 npm 组件库模式** 构建：
- 业务项目可直接 `install` 并 `import` 编辑组件 `<ChartEditor />`、预览/生产渲染组件 `<ChartRenderer />`，以及核心 Class 引擎与多协议 Hooks；
- `src/playground/` 为独立隔离的本地演示与路由测试应用（不会打包进入 npm 发布产物）。

---

## 目录

- [ChartDesk — Vue 3 可视化大屏与 ECharts 图表配置引擎](#chartdesk--vue-3-可视化大屏与-echarts-图表配置引擎)
  - [目录](#目录)
  - [核心特性](#核心特性)
  - [界面展示与操作说明](#界面展示与操作说明)
    - [1. 编辑器工作台（深色主题）](#1-编辑器工作台深色主题)
    - [2. 浅色主题适配](#2-浅色主题适配)
    - [3. 多协议数据源与变量分组联动](#3-多协议数据源与变量分组联动)
    - [4. 纯预览 / 生产大屏渲染模式](#4-纯预览--生产大屏渲染模式)
  - [安装与引入](#安装与引入)
  - [代码层面使用方式](#代码层面使用方式)
    - [1. 作为 Vue 3 编辑与预览组件使用](#1-作为-vue-3-编辑与预览组件使用)
    - [2. 全局插件注册](#2-全局插件注册)
    - [3. 使用核心 Class 引擎（无头模式）](#3-使用核心-class-引擎无头模式)
    - [4. 使用多协议 Hooks 与工具函数](#4-使用多协议-hooks-与工具函数)
  - [组件 Props 与事件参考](#组件-props-与事件参考)
    - [`<ChartEditor />`](#charteditor-)
    - [`<ChartRenderer />`](#chartrenderer-)
  - [项目结构与本地开发](#项目结构与本地开发)
  - [构建与发布到 npm](#构建与发布到-npm)

---

## 核心特性

1. **三栏极简工作台与 Light / Dark 双主题**：左侧预设库与图层树、中间标尺/网格吸附/框选/对齐辅助线画布、右侧上下文感知属性面板。
2. **全品类可视化与交互组件**：
   - **图表（ECharts & ECharts-GL）**：柱状图、折线图、饼图、散点图、雷达图、仪表盘、漏斗图、K线、热力图、盒须图、关系图、桑基图、树图、矩形树图、旭日图、3D 图表等 46+ 预设。
   - **交互控件与表格**：`Data Table`（斑马纹、固定表头、平滑/单行步进循环滚动）、`DatePicker`（单日/范围/快捷预设）、`Input`（文本/数值，失焦/回车触发查询）、`Pagination`、`RadioGroup`、`Tabs`、`ToggleGroup`、`DataV` 边框/装饰/按钮、文本与 SVG 图标。
3. **全局变量与组件绑定联动**：向画布拖入交互控件时自动创建受保护的组件变量（翡翠绿标识），与自定义全局变量（天蓝色标识）统一管理，可在任意数据协议参数中分组引用。
4. **多协议数据流引擎（`HTTP` / `SSE` / `WebSocket` / `MQTT`）**：
   - 支持全局数据协议池复用或组件独立协议配置。
   - 支持 Query 与 Body 参数（`JSON`、`form-data`、`x-www-form-urlencoded`），HTTP 轮询支持 `0`（单次/变量变更条件触发）或 `≥ 500ms` 定时轮询。
   - 参数 `Key` / `Value` / URL 均采用 `change` / `blur` / `Enter` 延迟提交，避免输入中途频繁触发接口请求。
5. **Monaco 代码编辑器与回调函数**：内置代码编辑弹窗支持 `Ctrl+S` 原地应用并保存代码；支持对图表、表格、分页总条数、单选/选项卡 Options、DataV、文本编写回调映射函数。
6. **JSON Schema 导入导出与编辑/预览分离**：一键导出完整 JSON 描述文件（含 `canvas`、`globalVariables`、`globalDataSources`），由 `<ChartRenderer />` 1:1 还原生产大屏。

---

## 界面展示与操作说明

### 1. 编辑器工作台（深色主题）

![ChartDesk 编辑器工作台 - 深色主题](docs/images/editor-dark.png)

**核心操作说明：**
- **左侧面板（`图表` / `文字` / `SVG` / `组件` / `图层`）**：
  - 顶部切换分类 Tab，支持关键词搜索与二级分类筛选，将卡片**拖拽至中间画布**或点击即可添加组件。
  - 切换至`图层` Tab 可查看组件层级，支持显示/隐藏、锁定/解锁、重命名与删除。
- **中间画布**：
  - 支持滚轮/快捷键缩放、网格吸附、拖拽移动与八向拉伸。
  - 按住 `Shift` / `Ctrl` 点选或画布框选多个组件，可在顶部/右侧执行**对齐、等间距分布、等宽/等高同步**。
  - 快捷键：`Ctrl+Z` 撤销、`Ctrl+Y` 重做、`Ctrl+C` / `Ctrl+V` 复制粘贴、`Delete` 删除选中组件。
- **顶部工具栏**：支持撤销/重做、深色/浅色主题切换、JSON 导入/导出、本地保存与新窗口预览。

### 2. 浅色主题适配

![ChartDesk 编辑器工作台 - 浅色主题](docs/images/editor-light.png)

- 点击顶部工具栏主题切换按钮即可在 **深色 / 浅色** 主题间无缝切换；开启`继承全局主题`的交互控件、表格与 ECharts 图表均会自动适配明暗对比度。

### 3. 多协议数据源与变量分组联动

![数据协议配置与请求参数](docs/images/editor-protocol.png)

**数据协议操作说明：**
- 点击画布空白处，在右侧切至 **`数据协议`** Tab，点击`新增协议`可创建并切换 **`HTTP` / `SSE` / `WS` / `MQTT`** 协议。
- **请求参数配置**：
  - 第一行切换参数来源（`静态` / `变量`）或删除参数。
  - 第二行（`Key`）配置参数名及静态值类型（`文本` / `数字` / `布尔` / `JSON`）。
  - 第三行（`Value`）在`变量`模式下展开分组下拉框，按 **`组件变量`**（翡翠绿）与 **`全局变量`**（天蓝色）分组展示，并以颜色区分数据类型（`String` / `Number` / `Array` / `Boolean` / `Object`）。
  - 修改 URL 或参数 `Key` / `静态值` 后，按下 **`Enter` 键或失焦（`blur`）** 生效并触发接口测试，输入过程不会造成无效高频请求。
- 选中具体组件后，在右侧 **`协议与回调`** 中选择复用全局协议或配置独立协议，并通过 Monaco 编辑器编写映射回调（弹窗内按 `Ctrl+S` 直接应用代码）。

### 4. 纯预览 / 生产大屏渲染模式

![ChartDesk 大屏预览界面](docs/images/preview-dark.png)

- 在生产页面中直接挂载 `<ChartRenderer :schema="schema" :auto-fit="true" />`，即可按设计稿比例自适应铺满屏幕，并完整激活表格循环滚动、分页/单选/选项卡/输入框变量联动与实时数据流推送。

---

## 安装与引入

```bash
# pnpm（推荐）
pnpm add chart-desk vue echarts

# npm
npm install chart-desk vue echarts

# yarn
yarn add chart-desk vue echarts
```

> **Peer Dependencies**：宿主机项目需提供 `vue >= 3.4.0` 与 `echarts >= 5.4.0`。

在应用入口或页面中引入组件样式：

```ts
import 'chart-desk/style.css'
```

---

## 代码层面使用方式

### 1. 作为 Vue 3 编辑与预览组件使用

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  ChartEditor,
  ChartRenderer,
  type ChartDeskSchema,
  type ChartDeskSavePayload
} from 'chart-desk'
import 'chart-desk/style.css'

const schema = ref<ChartDeskSchema>()
const isPreview = ref(false)

function handleChange(nextSchema: ChartDeskSchema) {
  schema.value = nextSchema
}

function handleSave(payload: ChartDeskSavePayload) {
  // payload.schema: 完整 JSON 描述对象（可提交后端保存）
  // payload.thumbnail: Base64 缩略图
  // payload.thumbnailBlob: 图片 Blob（可用于文件上传）
  schema.value = payload.schema
  console.log('已保存大屏配置', payload.schema)
}
</script>

<template>
  <div style="width: 100vw; height: 100vh">
    <!-- 编辑模式 -->
    <ChartEditor
      v-if="!isPreview"
      :initial-schema="schema"
      :show-route-preview-button="true"
      @change="handleChange"
      @save="handleSave"
      @open-route-preview="isPreview = true"
    />

    <!-- 纯预览 / 生产渲染模式 -->
    <ChartRenderer
      v-else-if="schema"
      :schema="schema"
      :auto-fit="true"
    />
  </div>
</template>
```

### 2. 全局插件注册

```ts
import { createApp } from 'vue'
import ChartDeskPlugin from 'chart-desk'
import 'chart-desk/style.css'
import App from './App.vue'

const app = createApp(App)
app.use(ChartDeskPlugin) // 自动全局注册 ChartEditor、ChartRenderer、ElementNodeView、DataVNodeRenderer、MonacoCodeEditor、ColorPicker、SvgIcon
app.mount('#app')
```

### 3. 使用核心 Class 引擎（无头模式）

```ts
import {
  ChartDeskEngine,
  SchemaSerializer,
  OptionMerger,
  DataSourceManager
} from 'chart-desk'

// 1. 实例化核心引擎
const engine = new ChartDeskEngine()

// 2. 从预设库添加组件
const barChart = engine.addElementFromPreset('bar-basic', { x: 40, y: 100 })
const lineChart = engine.addElementFromPreset('line-smooth', { x: 520, y: 100 })

// 3. 多选并执行对齐与等宽同步
engine.selection.selectMultiple([barChart.id, lineChart.id])
engine.alignSelectedElements('top')
engine.matchSelectedElementsSize('width')

// 4. 按 ID 移除单个组件或重置为默认示例画布
engine.removeElementById(lineChart.id)
// engine.resetToDefault()

// 5. 导出与还原 JSON Schema
const jsonString = engine.exportJSONString(true)
engine.importJSON(jsonString)

// 6. 销毁释放连接与定时器
engine.dispose()
```

### 4. 使用多协议 Hooks 与工具函数

```ts
import {
  useHTTP,
  useSSE,
  useWS,
  useMQTT,
  useThemeMode,
  parseRelaxedObject,
  stringifyJsObject
} from 'chart-desk'

// WebSocket 长连接会话示例
const ws = useWS(() => ({
  url: 'wss://api.example.com/ws',
  sendMessage: JSON.stringify({ action: 'subscribe', topic: 'metrics' }),
  heartbeatInterval: 15000,
  heartbeatMessage: 'ping',
  retryDelay: 5000,
  onMessage(raw) {
    console.log('收到实时推送:', raw)
  }
}))

ws.start()
```

---

## 组件 Props 与事件参考

### `<ChartEditor />`

| 属性 / 事件 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `initialSchema` | `ChartDeskSchema \| string` | `undefined` | 初始化加载的大屏 JSON 描述对象或字符串 |
| `showRoutePreviewButton` | `boolean` | `false` | 是否在顶部工具栏显示独立路由预览按钮 |
| `@change` | `(schema: ChartDeskSchema) => void` | — | 画布、组件、全局变量或数据协议变更时触发 |
| `@save` | `(payload: ChartDeskSavePayload) => void` | — | 点击保存或 `Ctrl+S` 触发，返回 `schema`、`thumbnail` 与 `thumbnailBlob` |
| `@open-route-preview` | `(schema: ChartDeskSchema) => void` | — | 点击独立预览按钮时触发，便于宿主项目跳转路由预览页 |

### `<ChartRenderer />`

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `schema` | `ChartDeskSchema \| string` | 必填 | 由 `<ChartEditor />` 导出的 JSON 描述对象或字符串 |
| `autoFit` | `boolean` | `true` | 是否按容器尺寸等比自适应缩放渲染 |

---

## 项目结构与本地开发

```text
chart_desk/
├── src/
│   ├── index.ts                 # npm 包主入口（统一导出组件、Class 引擎、Hooks、工具与类型）
│   ├── components/              # 编辑端、渲染端、DataV、Monaco 及 shadcn-ui 基础组件
│   ├── composables/             # 主题切换、全局 Loading 等组合式函数
│   ├── core/                    # 面向对象核心引擎（engine / elements / datasource / option / presets）
│   ├── hooks/                   # 多协议会话 Hooks（useHTTP / useSSE / useWS / useMQTT）
│   ├── presets/                 # 按左侧顶部 Tab 分类的内置组件预设（echarts / text / svg / components）
│   ├── styles/                  # 主题变量与基础样式
│   ├── types/                   # Schema 与通信协议 TypeScript 类型声明
│   ├── utils/                   # 通用工具（颜色、JS 对象编解码、数值约束、变量标签等）
│   └── playground/              # 独立测试与演示模块（含 main.ts、App.vue、router 及编辑/预览示例页）
├── docs/images/                 # README 界面展示截图
├── package.json                 # npm 发布配置（exports / peerDependencies / files）
└── vite.config.ts               # Playground 开发服务与 npm 库模式打包配置
```

本地启动 Playground 演示与测试：

```bash
pnpm install
pnpm dev
```

访问 `http://localhost:5173/#/editor`（编辑器）与 `http://localhost:5173/#/preview`（预览页）。

如需测试 HTTP / SSE 等多协议联调接口，可运行内置 Mock 服务与接口自测脚本：

```bash
npm run mock:server   # 启动本地 Mock 接口服务
npm run test:api      # 执行多协议接口集成自测
```

---

## 构建与发布到 npm

```bash
# 1. TypeScript 类型检查
pnpm typecheck

# 2. 构建 npm 库产物（输出 dist/chart-desk.js、dist/chart-desk.cjs、dist/chart-desk.css 与 .d.ts）
pnpm build:lib

# 3. 如需构建独立可部署的 Playground 静态站点（输出至 dist-playground/）
pnpm build:playground

# 4. 本地预览已构建的 Playground 静态站点
pnpm preview

# 5. 发布至 npm（将自动执行 prepublishOnly：typecheck + build:lib）
npm publish
```

---

## GitHub Pages 在线访问与自动部署

项目内置了基于 **GitHub Actions 官方 Pages 部署方案**的工作流（`.github/workflows/deploy-pages.yml`），相比传统 `gh-pages` 分支方案，无需额外安装 `gh-pages` 依赖、也不会污染 Git 分支历史：

1. 将代码推送到 GitHub 仓库的 `main` 分支。
2. 打开仓库 **`Settings → Pages → Build and deployment`**，将 **`Source`** 切换为 **`GitHub Actions`**。
3. 后续每次推送至 `main` 分支（或在 **`Actions → Deploy Playground to GitHub Pages`** 点击 **`Run workflow`** 手动触发），均会自动构建 `dist-playground/` 并发布至在线地址：
   - 编辑工作台：`https://<你的用户名>.github.io/<仓库名>/#/editor`
   - 独立预览页：`https://<你的用户名>.github.io/<仓库名>/#/preview`
