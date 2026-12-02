/**
 * 尺寸单位选项（用于图纸宽高与元素宽高），SelectOption 来自全局 src/types/global.d.ts
 */
export const SIZE_UNIT_OPTIONS: SelectOption[] = [
  { label: 'px', value: 'px' },
  { label: '%', value: '%' },
  { label: 'vw', value: 'vw' },
  { label: 'vh', value: 'vh' }
]

/**
 * ECharts 全品类系列类型选项（涵盖 2D、坐标系与 ECharts-GL 3D 系列）
 */
export const SERIES_TYPE_OPTIONS: SelectOption[] = [
  { label: '柱状图 (bar)', value: 'bar' },
  { label: '折线/面积图 (line)', value: 'line' },
  { label: '饼图/环形/玫瑰图 (pie)', value: 'pie' },
  { label: '散点图 (scatter)', value: 'scatter' },
  { label: '涟漪特效散点 (effectScatter)', value: 'effectScatter' },
  { label: '雷达图 (radar)', value: 'radar' },
  { label: '仪表盘 (gauge)', value: 'gauge' },
  { label: '漏斗图 (funnel)', value: 'funnel' },
  { label: 'K线图 (candlestick)', value: 'candlestick' },
  { label: '热力图 (heatmap)', value: 'heatmap' },
  { label: '盒须图 (boxplot)', value: 'boxplot' },
  { label: '关系图 (graph)', value: 'graph' },
  { label: '桑基图 (sankey)', value: 'sankey' },
  { label: '树图 (tree)', value: 'tree' },
  { label: '矩形树图 (treemap)', value: 'treemap' },
  { label: '旭日图 (sunburst)', value: 'sunburst' },
  { label: '象形柱图 (pictorialBar)', value: 'pictorialBar' },
  { label: '路径图 (lines)', value: 'lines' },
  { label: '平行坐标系 (parallel)', value: 'parallel' },
  { label: '主题河流图 (themeRiver)', value: 'themeRiver' },
  { label: '和弦图 (chord)', value: 'chord' },
  { label: '3D 柱状图 (bar3D)', value: 'bar3D' },
  { label: '3D 散点图 (scatter3D)', value: 'scatter3D' },
  { label: '3D 地图 (map3D)', value: 'map3D' },
  { label: '3D 航线 (lines3D)', value: 'lines3D' }
]

/**
 * ECharts 标记图形类型 (symbol)
 */
export const SYMBOL_OPTIONS: SelectOption[] = [
  { label: '实心圆 (circle)', value: 'circle' },
  { label: '空心圆 (emptyCircle)', value: 'emptyCircle' },
  { label: '矩形 (rect)', value: 'rect' },
  { label: '圆角矩形 (roundRect)', value: 'roundRect' },
  { label: '三角形 (triangle)', value: 'triangle' },
  { label: '菱形 (diamond)', value: 'diamond' },
  { label: '大头针 (pin)', value: 'pin' },
  { label: '箭头 (arrow)', value: 'arrow' },
  { label: '无标记 (none)', value: 'none' }
]

/**
 * 数值标签位置 (series.label.position)
 */
export const LABEL_POSITION_OPTIONS: SelectOption[] = [
  { label: '顶部 (top)', value: 'top' },
  { label: '内部居中 (inside)', value: 'inside' },
  { label: '内部左侧 (insideLeft)', value: 'insideLeft' },
  { label: '内部右侧 (insideRight)', value: 'insideRight' },
  { label: '内部顶部 (insideTop)', value: 'insideTop' },
  { label: '内部底部 (insideBottom)', value: 'insideBottom' },
  { label: '外部 (outside)', value: 'outside' },
  { label: '右侧 (right)', value: 'right' },
  { label: '左侧 (left)', value: 'left' },
  { label: '底部 (bottom)', value: 'bottom' },
  { label: '中心 (center)', value: 'center' }
]

/**
 * 线段末端形状选项 (lineStyle.cap)
 */
export const LINE_CAP_OPTIONS: SelectOption[] = [
  { label: '平头 (butt)', value: 'butt' },
  { label: '圆头 (round)', value: 'round' },
  { label: '方头 (square)', value: 'square' }
]

/**
 * 线段拐点连接形状选项 (lineStyle.join)
 */
export const LINE_JOIN_OPTIONS: SelectOption[] = [
  { label: '斜角 (bevel)', value: 'bevel' },
  { label: '圆角 (round)', value: 'round' },
  { label: '尖角 (miter)', value: 'miter' }
]

/**
 * 标签旋转备选项 (series.label.rotate: -90~90 / radial / tangential)
 */
export const LABEL_ROTATE_OPTIONS: SelectOption[] = [
  { label: 'radial', value: 'radial' },
  { label: 'tangential', value: 'tangential' },
  { label: '0°', value: 0 },
  { label: '45°', value: 45 },
  { label: '-45°', value: -45 },
  { label: '90°', value: 90 },
  { label: '-90°', value: -90 }
]

/**
 * 线型与描边类型 (lineStyle.type / borderType)
 */
export const LINE_TYPE_OPTIONS: SelectOption[] = [
  { label: '实线 (solid)', value: 'solid' },
  { label: '虚线 (dashed)', value: 'dashed' },
  { label: '点线 (dotted)', value: 'dotted' }
]

/**
 * 字体粗细选项 (textStyle.fontWeight)
 */
export const FONT_WEIGHT_OPTIONS: SelectOption[] = [
  { label: '常规 (normal)', value: 'normal' },
  { label: '中等 (500)', value: '500' },
  { label: '半粗 (600)', value: '600' },
  { label: '加粗 (bold)', value: 'bold' }
]

/**
 * 字体风格选项 (textStyle.fontStyle)
 */
export const FONT_STYLE_OPTIONS: SelectOption[] = [
  { label: '正常 (normal)', value: 'normal' },
  { label: '斜体 (italic)', value: 'italic' },
  { label: '倾斜 (oblique)', value: 'oblique' }
]

/**
 * 动画缓动效果 (animationEasing)
 */
export const ANIMATION_EASING_OPTIONS: SelectOption[] = [
  { label: '平滑减速 (cubicOut)', value: 'cubicOut' },
  { label: '匀速线性 (linear)', value: 'linear' },
  { label: '弹性震荡 (elasticOut)', value: 'elasticOut' },
  { label: '回弹落地 (bounceOut)', value: 'bounceOut' },
  { label: '超越回缩 (backOut)', value: 'backOut' }
]

/**
 * 提示框触发类型 (tooltip.trigger)
 */
export const TOOLTIP_TRIGGER_OPTIONS: SelectOption[] = [
  { label: '坐标轴触发 (axis)', value: 'axis' },
  { label: '数据项图形触发 (item)', value: 'item' },
  { label: '不触发 (none)', value: 'none' }
]

/**
 * 提示框坐标轴指示器类型 (tooltip.axisPointer.type)
 */
export const AXIS_POINTER_TYPE_OPTIONS: SelectOption[] = [
  { label: '直线指示器 (line)', value: 'line' },
  { label: '阴影指示器 (shadow)', value: 'shadow' },
  { label: '十字准星 (cross)', value: 'cross' },
  { label: '无指示器 (none)', value: 'none' }
]

/**
 * 坐标轴类型 (xAxis.type / yAxis.type)
 */
export const X_AXIS_TYPE_OPTIONS: SelectOption[] = [
  { label: '类目轴 (category)', value: 'category' },
  { label: '数值轴 (value)', value: 'value' },
  { label: '时间轴 (time)', value: 'time' },
  { label: '对数轴 (log)', value: 'log' }
]

export const Y_AXIS_TYPE_OPTIONS: SelectOption[] = [
  { label: '数值轴 (value)', value: 'value' },
  { label: '类目轴 (category)', value: 'category' },
  { label: '对数轴 (log)', value: 'log' }
]

/**
 * 图例类型与朝向 (legend.type / orient)
 */
export const LEGEND_TYPE_OPTIONS: SelectOption[] = [
  { label: '普通图例 (plain)', value: 'plain' },
  { label: '可滚动翻页 (scroll)', value: 'scroll' }
]

export const ORIENT_OPTIONS: SelectOption[] = [
  { label: '水平 (horizontal)', value: 'horizontal' },
  { label: '垂直 (vertical)', value: 'vertical' }
]

/**
 * 视觉映射类型 (visualMap.type)
 */
export const VISUAL_MAP_TYPE_OPTIONS: SelectOption[] = [
  { label: '连续型 (continuous)', value: 'continuous' },
  { label: '分段型 (piecewise)', value: 'piecewise' }
]

/**
 * 画布布局模式选项
 */
export const CANVAS_LAYOUT_OPTIONS: SelectOption[] = [
  { label: '自由坐标 (Free)', value: 'free' },
  { label: '网格对齐 (Grid)', value: 'grid' }
]

/**
 * 容器内部布局模式选项 (ElementStyle.layoutMode)
 */
export const ELEMENT_LAYOUT_OPTIONS: SelectOption[] = [
  { label: '自由定位 (free)', value: 'free' },
  { label: '居中对齐 (flex-center)', value: 'flex-center' },
  { label: '两端分布 (flex-between)', value: 'flex-between' },
  { label: '网格居中 (grid)', value: 'grid' }
]

/**
 * 背景图填充模式选项 (backgroundSize)
 */
export const BG_SIZE_OPTIONS: SelectOption[] = [
  { label: '等比铺满 (cover)', value: 'cover' },
  { label: '完整包含 (contain)', value: 'contain' },
  { label: '拉伸铺满 (100% 100%)', value: '100% 100%' }
]

/**
 * 文本对齐方式选项 (textAlign)
 */
export const TEXT_ALIGN_OPTIONS: SelectOption[] = [
  { label: '左对齐 (left)', value: 'left' },
  { label: '居中 (center)', value: 'center' },
  { label: '右对齐 (right)', value: 'right' }
]

/**
 * 通信协议类型选项 (DataProtocol)
 */
export const DATA_PROTOCOL_OPTIONS: SelectOption[] = [
  { label: 'HTTP / REST 接口轮询', value: 'http' },
  { label: 'SSE (@microsoft/fetch-event-source)', value: 'sse' },
  { label: 'MQTT (WebSocket 消息总线)', value: 'mqtt' }
]

/**
 * HTTP 请求方法选项
 */
export const HTTP_METHOD_OPTIONS: SelectOption[] = [
  { label: 'GET', value: 'GET' },
  { label: 'POST', value: 'POST' },
  { label: 'PUT', value: 'PUT' },
  { label: 'DELETE', value: 'DELETE' }
]

/**
 * SSE 请求方法选项
 */
export const SSE_METHOD_OPTIONS: SelectOption[] = [
  { label: 'GET', value: 'GET' },
  { label: 'POST', value: 'POST' }
]

/**
 * MQTT QoS 等级选项
 */
export const MQTT_QOS_OPTIONS: SelectOption[] = [
  { label: 'QoS 0', value: '0' },
  { label: 'QoS 1', value: '1' },
  { label: 'QoS 2', value: '2' }
]

/**
 * 单像素单位选项（用于固定 px 输入框）
 */
export const PX_ONLY_UNIT_OPTIONS: SelectOption[] = [{ label: 'px', value: 'px' }]

/**
 * 系列坐标系类型选项 (series.coordinateSystem)
 */
export const COORDINATE_SYSTEM_OPTIONS: SelectOption[] = [
  { label: '直角坐标系 (cartesian2d)', value: 'cartesian2d' },
  { label: '极坐标系 (polar)', value: 'polar' },
  { label: '地理坐标系 (geo)', value: 'geo' },
  { label: '日历坐标系 (calendar)', value: 'calendar' },
  { label: '矩阵坐标系 (matrix)', value: 'matrix' }
]

/**
 * 布局方向选项 (candlestick/boxplot layout)
 */
export const LAYOUT_DIRECTION_OPTIONS: SelectOption[] = [
  { label: '水平排布 (horizontal)', value: 'horizontal' },
  { label: '垂直排布 (vertical)', value: 'vertical' }
]

/**
 * 和弦图连线颜色模式 (series-chord.lineStyle.color)
 */
export const CHORD_LINE_COLOR_OPTIONS: SelectOption[] = [
  { label: '渐变色 (gradient)', value: 'gradient' },
  { label: '随源节点 (source)', value: 'source' },
  { label: '随目标节点 (target)', value: 'target' }
]

/**
 * 3D 系列着色效果选项 (bar3D / map3D)
 */
export const SHADING_3D_OPTIONS: SelectOption[] = [
  { label: '纯色 (color)', value: 'color' },
  { label: '兰伯特光照 (lambert)', value: 'lambert' },
  { label: '真实感材质 (realistic)', value: 'realistic' }
]

/**
 * 图表高亮聚焦模式选项 (series.emphasis.focus)
 */
export const EMPHASIS_FOCUS_OPTIONS: SelectOption[] = [
  { label: '不淡出其他 (none)', value: 'none' },
  { label: '聚焦当前系列 (series)', value: 'series' },
  { label: '聚焦当前图形 (self)', value: 'self' }
]

/**
 * 标签重叠挪动策略选项 (series.labelLayout.moveOverlap)
 */
export const LABEL_LAYOUT_MOVE_OVERLAP_OPTIONS: SelectOption[] = [
  { label: '默认不挪动', value: '' },
  { label: '水平挪动 (shiftX)', value: 'shiftX' },
  { label: '垂直挪动 (shiftY)', value: 'shiftY' }
]

/**
 * 标签垂直对齐方式 (series.labelLayout.verticalAlign)
 */
export const VERTICAL_ALIGN_OPTIONS: SelectOption[] = [
  { label: '顶部 (top)', value: 'top' },
  { label: '居中 (middle)', value: 'middle' },
  { label: '底部 (bottom)', value: 'bottom' }
]

/**
 * 视觉引导线平滑模式 (series.labelLine.smooth)
 */
export const LABEL_LINE_SMOOTH_OPTIONS: SelectOption[] = [
  { label: '不平滑 (false)', value: 'false' },
  { label: '自动平滑 (true)', value: 'true' },
  { label: '轻度平滑 (0.2)', value: '0.2' },
  { label: '中度平滑 (0.5)', value: '0.5' },
  { label: '高度平滑 (0.8)', value: '0.8' }
]

/**
 * 工具栏导出图片格式 (toolbox.feature.saveAsImage.type)
 */
export const TOOLBOX_IMAGE_TYPE_OPTIONS: SelectOption[] = [
  { label: 'PNG 位图 (png)', value: 'png' },
  { label: 'JPEG 图片 (jpeg)', value: 'jpeg' },
  { label: 'SVG 矢量 (svg)', value: 'svg' }
]

/**
 * 区域缩放数据过滤模式 (dataZoom.filterMode)
 */
export const DATAZOOM_FILTER_MODE_OPTIONS: SelectOption[] = [
  { label: '过滤范围外 (filter)', value: 'filter' },
  { label: '弱过滤 (weakFilter)', value: 'weakFilter' },
  { label: '置空数据 (empty)', value: 'empty' },
  { label: '不过滤仅缩放 (none)', value: 'none' }
]

/**
 * 内置缩放按键触发策略 (zoomOnMouseWheel / moveOnMouseMove)
 */
export const DATAZOOM_TRIGGER_OPTIONS: SelectOption[] = [
  { label: '直接触发 (true)', value: 'true' },
  { label: '禁用 (false)', value: 'false' },
  { label: '按住 Shift', value: 'shift' },
  { label: '按住 Ctrl', value: 'ctrl' },
  { label: '按住 Alt', value: 'alt' }
]

/**
 * 图例标记与文本对齐方式 (legend.align)
 */
export const LEGEND_ALIGN_OPTIONS: SelectOption[] = [
  { label: '自动 (auto)', value: 'auto' },
  { label: '左对齐 (left)', value: 'left' },
  { label: '右对齐 (right)', value: 'right' }
]

/**
 * 图例/组件位置预设 (left / top / right / bottom)
 */
export const POSITION_LEFT_OPTIONS: Array<{ label: string; value: string | number }> = [
  { label: '自适应 (auto)', value: 'auto' },
  { label: '居左 (left)', value: 'left' },
  { label: '居中 (center)', value: 'center' },
  { label: '居右 (right)', value: 'right' },
  { label: '20%', value: '20%' },
  { label: '20px', value: 20 }
]

export const POSITION_TOP_OPTIONS: Array<{ label: string; value: string | number }> = [
  { label: '自适应 (auto)', value: 'auto' },
  { label: '顶部 (top)', value: 'top' },
  { label: '居中 (middle)', value: 'middle' },
  { label: '底部 (bottom)', value: 'bottom' },
  { label: '20%', value: '20%' },
  { label: '20px', value: 20 }
]

export const POSITION_EDGE_OPTIONS: Array<{ label: string; value: string | number }> = [
  { label: '自适应 (auto)', value: 'auto' },
  { label: '20%', value: '20%' },
  { label: '20px', value: 20 },
  { label: '10px', value: 10 }
]

export const LEGEND_SIZE_OPTIONS: Array<{ label: string; value: string | number }> = [
  { label: '自适应 (auto)', value: 'auto' },
  { label: '80%', value: '80%' },
  { label: '50%', value: '50%' },
  { label: '300px', value: 300 },
  { label: '200px', value: 200 }
]

/**
 * ECharts 渲染器类型 (echarts.init renderer)
 */
export const ECHARTS_RENDERER_OPTIONS: SelectOption[] = [
  { label: 'Canvas (默认)', value: 'canvas' },
  { label: 'SVG 矢量 (svg)', value: 'svg' }
]

/**
 * 坐标轴位置选项 (xAxis.position / yAxis.position)
 */
export const X_AXIS_POSITION_OPTIONS: SelectOption[] = [
  { label: '底部 (bottom)', value: 'bottom' },
  { label: '顶部 (top)', value: 'top' }
]

export const Y_AXIS_POSITION_OPTIONS: SelectOption[] = [
  { label: '左侧 (left)', value: 'left' },
  { label: '右侧 (right)', value: 'right' }
]

/**
 * 系列取色策略 (series.colorBy)
 */
export const SERIES_COLOR_BY_OPTIONS: SelectOption[] = [
  { label: '按系列取色 (series)', value: 'series' },
  { label: '按数据项取色 (data)', value: 'data' }
]

/**
 * 折线图阶梯线模式 (series-line.step)
 */
export const LINE_STEP_OPTIONS: SelectOption[] = [
  { label: '普通连线 (false)', value: 'false' },
  { label: '当前点拐弯 (start)', value: 'start' },
  { label: '中间点拐弯 (middle)', value: 'middle' },
  { label: '下一点拐弯 (end)', value: 'end' }
]

/**
 * 饼图南丁格尔玫瑰图模式 (series-pie.roseType)
 */
export const PIE_ROSE_TYPE_OPTIONS: SelectOption[] = [
  { label: '常规饼图/环图 (false)', value: 'false' },
  { label: '圆心角+半径玫瑰 (radius)', value: 'radius' },
  { label: '等角半径玫瑰 (area)', value: 'area' }
]

/**
 * 涟漪散点波纹绘制方式 (series-effectScatter.rippleEffect.brushType)
 */
export const RIPPLE_BRUSH_TYPE_OPTIONS: SelectOption[] = [
  { label: '空心波纹 (stroke)', value: 'stroke' },
  { label: '实心填充 (fill)', value: 'fill' }
]

/**
 * 漏斗图数据排序与水平对齐 (series-funnel.sort / funnelAlign)
 */
export const FUNNEL_SORT_OPTIONS: SelectOption[] = [
  { label: '降序 (descending)', value: 'descending' },
  { label: '升序 (ascending)', value: 'ascending' },
  { label: '按数据 (none)', value: 'none' }
]

export const FUNNEL_ALIGN_OPTIONS: SelectOption[] = [
  { label: '居中 (center)', value: 'center' },
  { label: '居左 (left)', value: 'left' },
  { label: '居右 (right)', value: 'right' }
]

/**
 * 关系图布局方式 (series-graph.layout)
 */
export const GRAPH_LAYOUT_OPTIONS: SelectOption[] = [
  { label: '自定义坐标 (none)', value: 'none' },
  { label: '环形布局 (circular)', value: 'circular' },
  { label: '力引导布局 (force)', value: 'force' }
]

/**
 * 桑基图节点对齐方式 (series-sankey.nodeAlign)
 */
export const SANKEY_NODE_ALIGN_OPTIONS: SelectOption[] = [
  { label: '两端对齐 (justify)', value: 'justify' },
  { label: '左/上对齐 (left)', value: 'left' },
  { label: '右/下对齐 (right)', value: 'right' }
]

/**
 * 树图布局、方向与连线形状 (series-tree.layout / orient / edgeShape)
 */
export const TREE_LAYOUT_OPTIONS: SelectOption[] = [
  { label: '正交树 (orthogonal)', value: 'orthogonal' },
  { label: '径向树 (radial)', value: 'radial' }
]

export const TREE_ORIENT_OPTIONS: SelectOption[] = [
  { label: '从左到右 (LR)', value: 'LR' },
  { label: '从右到左 (RL)', value: 'RL' },
  { label: '从上到下 (TB)', value: 'TB' },
  { label: '从下到上 (BT)', value: 'BT' }
]

export const TREE_EDGE_SHAPE_OPTIONS: SelectOption[] = [
  { label: '平滑曲线 (curve)', value: 'curve' },
  { label: '正交折线 (polyline)', value: 'polyline' }
]

/**
 * 矩形树图与旭日图点击与排序选项 (series-treemap / series-sunburst)
 */
export const TREEMAP_NODE_CLICK_OPTIONS: SelectOption[] = [
  { label: '下钻放大 (zoomToNode)', value: 'zoomToNode' },
  { label: '跳转链接 (link)', value: 'link' },
  { label: '无交互 (false)', value: 'false' }
]

export const SUNBURST_SORT_OPTIONS: SelectOption[] = [
  { label: '降序 (desc)', value: 'desc' },
  { label: '升序 (asc)', value: 'asc' },
  { label: '按数据原序 (null)', value: 'null' }
]

export const SUNBURST_NODE_CLICK_OPTIONS: SelectOption[] = [
  { label: '下钻为根 (rootToNode)', value: 'rootToNode' },
  { label: '跳转链接 (link)', value: 'link' },
  { label: '无交互 (false)', value: 'false' }
]

/**
 * 渐变文字类型选项 (TextElementConfig.gradientType)
 */
export const TEXT_GRADIENT_TYPE_OPTIONS: SelectOption[] = [
  { label: '线性渐变 (linear)', value: 'linear' },
  { label: '镜像对称渐变 (mirror)', value: 'mirror' },
  { label: '径向镜像渐变 (radial)', value: 'radial' },
  { label: '锥形角度渐变 (conic)', value: 'conic' }
]

/**
 * 日期时间格式模板选项 (TextElementConfig.dateTimeFormat)
 */
export const DATETIME_FORMAT_OPTIONS: SelectOption[] = [
  { label: '2026-11-18 17:00:00 (标准)', value: 'YYYY-MM-DD HH:mm:ss' },
  { label: '2026年11月18日 星期三 17:00:00', value: 'YYYY年MM月DD日 dddd HH:mm:ss' },
  { label: '2026/11/18 17:00:00', value: 'YYYY/MM/DD HH:mm:ss' },
  { label: '17:00:00 (纯时间翻牌)', value: 'HH:mm:ss' },
  { label: '2026-11-18 dddd', value: 'YYYY-MM-DD dddd' }
]

/**
 * DataV 科技组件变体选项 (DataVElementConfig.variant)
 */
export const DATAV_VARIANT_OPTIONS: SelectOption[] = [
  { label: '边框 1 - 科技四角边框 (border-box-1)', value: 'border-box-1' },
  { label: '边框 2 - 双线圆点边框 (border-box-2)', value: 'border-box-2' },
  { label: '边框 3 - 叠影折线边框 (border-box-3)', value: 'border-box-3' },
  { label: '边框 4 - 斜切双线边框 (border-box-4)', value: 'border-box-4' },
  { label: '边框 6 - 圆点光束边框 (border-box-6)', value: 'border-box-6' },
  { label: '边框 7 - 极简高光边框 (border-box-7)', value: 'border-box-7' },
  { label: '边框 8 - 流光扫描边框 (border-box-8)', value: 'border-box-8' },
  { label: '边框 9 - 渐变切角边框 (border-box-9)', value: 'border-box-9' },
  { label: '边框 10 - 光晕四角边框 (border-box-10)', value: 'border-box-10' },
  { label: '边框 11 - 顶部标题边框 (border-box-11)', value: 'border-box-11' },
  { label: '边框 12 - 柔和圆角发光框 (border-box-12)', value: 'border-box-12' },
  { label: '边框 13 - 切角面板边框 (border-box-13)', value: 'border-box-13' },
  { label: '装饰 1 - 矩阵点阵装饰 (decoration-1)', value: 'decoration-1' },
  { label: '装饰 3 - 脉冲信号排灯 (decoration-3)', value: 'decoration-3' },
  { label: '装饰 4 - 动态扫描光条 (decoration-4)', value: 'decoration-4' },
  { label: '装饰 5 - 顶部主标题翼展 (decoration-5)', value: 'decoration-5' },
  { label: '装饰 6 - 脉动音柱装饰 (decoration-6)', value: 'decoration-6' },
  { label: '装饰 7 - 双翼箭头标题 (decoration-7)', value: 'decoration-7' },
  { label: '装饰 8 - 斜切折线装饰 (decoration-8)', value: 'decoration-8' },
  { label: '装饰 9 - 旋转双环指示 (decoration-9)', value: 'decoration-9' },
  { label: '装饰 12 - 雷达扫描光晕 (decoration-12)', value: 'decoration-12' },
  { label: '按钮 1 - 科技切角按钮 (button-scifi-1)', value: 'button-scifi-1' },
  { label: '按钮 2 - 流光护盾按钮 (button-scifi-2)', value: 'button-scifi-2' },
  { label: '按钮 3 - 全息告警按钮 (button-scifi-3)', value: 'button-scifi-3' }
]

/**
 * 组件数据绑定模式选项 (ElementDataBinding.mode)
 */
export const DATA_BINDING_MODE_OPTIONS: SelectOption[] = [
  { label: '不绑定动态协议 (使用静态 Option 数据)', value: 'none' },
  { label: '全局数据源', value: 'global' },
  { label: '单独配置 HTTP / SSE / MQTT 协议', value: 'custom' }
]

/**
 * 图例标记图形选项 (legend.icon)
 */
export const LEGEND_ICON_OPTIONS: SelectOption[] = [
  { label: '圆角矩形 (roundRect)', value: 'roundRect' },
  { label: '圆形 (circle)', value: 'circle' },
  { label: '矩形 (rect)', value: 'rect' },
  { label: '菱形 (diamond)', value: 'diamond' },
  { label: '三角形 (triangle)', value: 'triangle' }
]

/**
 * 雷达坐标系绘制形状选项 (radar.shape)
 */
export const RADAR_SHAPE_OPTIONS: SelectOption[] = [
  { label: '多边形 (polygon)', value: 'polygon' },
  { label: '圆形 (circle)', value: 'circle' }
]

/**
 * 单轴坐标系类型选项 (singleAxis.type)
 */
export const SINGLE_AXIS_TYPE_OPTIONS: SelectOption[] = [
  { label: '时间轴 (time)', value: 'time' },
  { label: '数值轴 (value)', value: 'value' },
  { label: '类目轴 (category)', value: 'category' }
]
