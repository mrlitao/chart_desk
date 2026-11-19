// Seeds additional ECharts preset folders: src/presets/echarts/<key>/index.ts
import fs from 'node:fs'
import path from 'node:path'

const ROOT = 'c:/Users/15717/Desktop/chart_desk/src/presets/echarts'

// deterministic pseudo random
function rng(seed = 7) {
  let s = seed
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280)
}
const grid = { containLabel: true }
const axisLine = { show: true, lineStyle: { color: '#52525b' } }
const splitLine = { show: true, lineStyle: { color: '#27272a', type: 'dashed' } }
const itemTip = { trigger: 'item' }
const noLegend = { show: false }

const P = []
const add = (key, name, sub, description, option, size = [420, 280]) =>
  P.push({ key, name, sub, description, option, size })

// ---------- Boxplot 盒须图 ----------
add('boxplot-basic', '基础盒须图', 'Boxplot 盒须图', '展示数据分布的最小值、四分位数与最大值', {
  title: { text: '接口响应耗时分布' },
  tooltip: itemTip, legend: noLegend,
  xAxis: { type: 'category', data: ['网关', '鉴权', '订单', '支付', '推送'], axisLine },
  yAxis: { type: 'value', splitLine },
  series: [{ name: '耗时(ms)', type: 'boxplot', itemStyle: { borderWidth: 1.5 },
    data: [[655, 850, 940, 980, 1175], [760, 800, 845, 885, 960], [780, 840, 855, 880, 940], [720, 767, 865, 891, 1020], [740, 807, 810, 870, 950]] }]
})
add('boxplot-multi', '多组对比盒须图', 'Boxplot 盒须图', '两个版本的耗时分布对比', {
  title: { text: '版本 A / B 耗时对比' },
  tooltip: itemTip,
  xAxis: { type: 'category', data: ['P1', 'P2', 'P3', 'P4'], axisLine },
  yAxis: { type: 'value', splitLine },
  series: [
    { name: '版本 A', type: 'boxplot', data: [[620, 750, 830, 900, 1010], [700, 780, 850, 920, 980], [680, 760, 820, 890, 990], [710, 790, 860, 910, 1000]] },
    { name: '版本 B', type: 'boxplot', data: [[560, 680, 760, 840, 940], [600, 700, 780, 850, 920], [590, 690, 770, 830, 930], [610, 710, 790, 860, 950]] }
  ]
})

// ---------- Heatmap 热力图 ----------
{
  const r = rng(3)
  const hours = ['0h', '3h', '6h', '9h', '12h', '15h', '18h', '21h']
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
  const data = []
  for (let i = 0; i < hours.length; i++) for (let j = 0; j < days.length; j++) data.push([i, j, Math.round(r() * 100)])
  add('heatmap-cartesian', '笛卡尔热力图', 'Heatmap 热力图', '按时段与星期统计的访问热度', {
    title: { text: '一周访问热度' }, tooltip: itemTip, legend: noLegend,
    grid: { top: 48, left: 16, right: 16, bottom: 52, containLabel: true },
    xAxis: { type: 'category', data: hours, splitArea: { show: true } },
    yAxis: { type: 'category', data: days, splitArea: { show: true } },
    visualMap: { min: 0, max: 100, calculable: true, orient: 'horizontal', left: 'center', bottom: 4, inRange: { color: ['#0f172a', '#14532d', '#22C55E', '#bbf7d0'] }, textStyle: { color: '#a1a1aa' } },
    series: [{ name: '热度', type: 'heatmap', data, label: { show: false }, emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.5)' } } }]
  }, [440, 300])
}

// ---------- Calendar 日历坐标系 ----------
{
  const r = rng(11)
  const data = []
  const start = new Date('2025-01-01').getTime()
  for (let i = 0; i < 365; i++) data.push([new Date(start + i * 86400000).toISOString().slice(0, 10), Math.round(r() * 1000)])
  add('calendar-heatmap', '年度日历热力图', 'Calendar 日历坐标系', '全年每日活跃度日历热力图', {
    title: { text: '2025 年度活跃日历' }, tooltip: itemTip, legend: noLegend,
    visualMap: { min: 0, max: 1000, type: 'piecewise', orient: 'horizontal', left: 'center', top: 30, textStyle: { color: '#a1a1aa' }, inRange: { color: ['#14532d', '#22C55E', '#bbf7d0'] } },
    calendar: { top: 90, left: 36, right: 16, cellSize: ['auto', 14], range: '2025', itemStyle: { borderWidth: 0.5 }, yearLabel: { show: false }, dayLabel: { color: '#a1a1aa' }, monthLabel: { color: '#a1a1aa' } },
    series: [{ type: 'heatmap', coordinateSystem: 'calendar', data }]
  }, [560, 240])
  const half = data.slice(0, 120)
  add('calendar-scatter', '月度日历散点', 'Calendar 日历坐标系', '近四个月的日历散点气泡', {
    title: { text: '近四个月事件分布' }, tooltip: itemTip, legend: noLegend,
    calendar: { top: 80, left: 36, right: 16, cellSize: ['auto', 20], range: ['2025-01-01', '2025-04-30'], itemStyle: { borderWidth: 0.5 }, yearLabel: { show: false }, dayLabel: { color: '#a1a1aa' }, monthLabel: { color: '#a1a1aa' } },
    series: [{ type: 'scatter', coordinateSystem: 'calendar', symbolSize: 10, data: half.map((d) => [d[0], Math.round(d[1] / 60)]) }]
  }, [560, 240])
}

// ---------- Graph 关系图 ----------
{
  const names = ['网关', '鉴权', '订单', '支付', '库存', '消息', '缓存', '数据库']
  const links = [['网关', '鉴权'], ['网关', '订单'], ['订单', '支付'], ['订单', '库存'], ['支付', '消息'], ['库存', '缓存'], ['订单', '数据库'], ['库存', '数据库'], ['鉴权', '缓存']].map(([source, target]) => ({ source, target }))
  add('graph-force', '力引导关系图', 'Graph 关系图', '微服务调用关系的力引导布局', {
    title: { text: '服务调用关系' }, tooltip: itemTip, legend: noLegend,
    series: [{ type: 'graph', layout: 'force', roam: true, draggable: true, symbolSize: 36, label: { show: true, color: '#e4e4e7', fontSize: 12 },
      force: { repulsion: 260, edgeLength: 80 }, lineStyle: { color: 'source', curveness: 0.1, width: 1.5 },
      data: names.map((name) => ({ name })), links }]
  })
  add('graph-circular', '环形关系图', 'Graph 关系图', '节点沿圆环排布的关系图', {
    title: { text: '服务环形拓扑' }, tooltip: itemTip, legend: noLegend,
    series: [{ type: 'graph', layout: 'circular', circular: { rotateLabel: true }, symbolSize: 26, label: { show: true, position: 'right', color: '#e4e4e7' },
      edgeSymbol: ['none', 'arrow'], edgeSymbolSize: 6, lineStyle: { color: 'source', curveness: 0.3 },
      data: names.map((name) => ({ name })), links }]
  })
}

// ---------- Lines 路径图 ----------
{
  const route = (pts, extra = {}) => ({ coords: pts, ...extra })
  add('lines-route', '折线路径图', 'Lines 路径图', '笛卡尔坐标系下的多条多段路径', {
    title: { text: '巡检路径' }, tooltip: itemTip, legend: noLegend,
    xAxis: { type: 'value', min: 0, max: 100, splitLine }, yAxis: { type: 'value', min: 0, max: 100, splitLine },
    series: [{ type: 'lines', coordinateSystem: 'cartesian2d', polyline: true, lineStyle: { width: 3, opacity: 0.9 },
      data: [route([[5, 10], [25, 60], [45, 40], [70, 85], [95, 70]]), route([[10, 90], [35, 55], [60, 65], [85, 20]])] }]
  })
  add('lines-effect', '流光路径图', 'Lines 路径图', '带拖尾特效的流动路径', {
    title: { text: '数据流向' }, tooltip: itemTip, legend: noLegend,
    xAxis: { type: 'value', min: 0, max: 100, splitLine }, yAxis: { type: 'value', min: 0, max: 100, splitLine },
    series: [{ type: 'lines', coordinateSystem: 'cartesian2d', zlevel: 1, effect: { show: true, period: 4, trailLength: 0.4, symbol: 'arrow', symbolSize: 7 },
      lineStyle: { width: 1.5, opacity: 0.6, curveness: 0.25 },
      data: [route([[8, 20], [88, 78]]), route([[12, 85], [80, 15]]), route([[50, 5], [55, 95]])] }]
  })
}

// ---------- Tree 树图 ----------
{
  const tree = { name: '集团', children: [
    { name: '研发', children: [{ name: '前端' }, { name: '后端' }, { name: '算法' }] },
    { name: '产品', children: [{ name: '设计' }, { name: '运营' }] },
    { name: '市场', children: [{ name: '销售' }, { name: '客服' }] } ] }
  add('tree-orthogonal', '正交树图', 'Tree 树图', '从左到右展开的组织结构树', {
    title: { text: '组织结构' }, tooltip: itemTip, legend: noLegend,
    series: [{ type: 'tree', data: [tree], top: '14%', left: '10%', bottom: '6%', right: '22%', symbolSize: 9, orient: 'LR',
      label: { position: 'left', verticalAlign: 'middle', align: 'right', color: '#e4e4e7', fontSize: 12 },
      leaves: { label: { position: 'right', verticalAlign: 'middle', align: 'left' } }, expandAndCollapse: true, animationDuration: 400 }]
  })
  add('tree-radial', '辐射树图', 'Tree 树图', '以根节点为中心的辐射布局', {
    title: { text: '组织辐射图' }, tooltip: itemTip, legend: noLegend,
    series: [{ type: 'tree', data: [tree], layout: 'radial', top: '12%', bottom: '4%', left: '8%', right: '8%', symbolSize: 8,
      label: { color: '#e4e4e7', fontSize: 12 }, initialTreeDepth: 3 }]
  })
}

// ---------- Treemap 矩形树图 ----------
{
  const tm = [
    { name: '华东', value: 40, children: [{ name: '上海', value: 18 }, { name: '杭州', value: 12 }, { name: '南京', value: 10 }] },
    { name: '华南', value: 30, children: [{ name: '广州', value: 16 }, { name: '深圳', value: 14 }] },
    { name: '华北', value: 22, children: [{ name: '北京', value: 14 }, { name: '天津', value: 8 }] },
    { name: '西南', value: 14, children: [{ name: '成都', value: 9 }, { name: '重庆', value: 5 }] } ]
  add('treemap-basic', '基础矩形树图', 'Treemap 矩形树图', '按区域与城市划分的面积占比', {
    title: { text: '区域业务量占比' }, tooltip: itemTip, legend: noLegend,
    series: [{ type: 'treemap', top: 46, left: 10, right: 10, bottom: 10, roam: false, nodeClick: 'zoomToNode', breadcrumb: { show: false },
      label: { show: true, formatter: '{b}', color: '#fff' }, upperLabel: { show: true, height: 22, color: '#fff' },
      itemStyle: { borderColor: '#0b1220', borderWidth: 2, gapWidth: 2 }, data: tm }]
  })
  add('treemap-levels', '分层着色矩形树图', 'Treemap 矩形树图', '按层级着色的下钻矩形树图', {
    title: { text: '存储占用' }, tooltip: itemTip, legend: noLegend,
    series: [{ type: 'treemap', top: 46, left: 10, right: 10, bottom: 10, breadcrumb: { show: false }, label: { show: true, color: '#fff' },
      levels: [{ itemStyle: { borderColor: '#0b1220', borderWidth: 3, gapWidth: 3 } }, { colorSaturation: [0.35, 0.6], itemStyle: { gapWidth: 2, borderColorSaturation: 0.7 } }],
      data: [{ name: '日志', value: 36, children: [{ name: 'app', value: 20 }, { name: 'nginx', value: 16 }] }, { name: '数据库', value: 52, children: [{ name: '主库', value: 30 }, { name: '从库', value: 22 }] }, { name: '备份', value: 28 }] }]
  })
}

// ---------- Sunburst 旭日图 ----------
{
  const sb = [
    { name: '研发', children: [{ name: '前端', value: 8 }, { name: '后端', value: 12 }, { name: '测试', value: 5 }] },
    { name: '产品', children: [{ name: '设计', value: 6 }, { name: '运营', value: 7 }] },
    { name: '市场', children: [{ name: '销售', value: 10 }, { name: '客服', value: 4 }] } ]
  add('sunburst-basic', '基础旭日图', 'Sunburst 旭日图', '多层级占比环形图', {
    title: { text: '人员结构' }, tooltip: itemTip, legend: noLegend,
    series: [{ type: 'sunburst', data: sb, radius: [0, '78%'], center: ['50%', '56%'], sort: undefined, label: { rotate: 'radial', color: '#fff', fontSize: 11 }, itemStyle: { borderRadius: 4, borderWidth: 2, borderColor: '#0b1220' } }]
  }, [380, 300])
  add('sunburst-levels', '多层分级旭日图', 'Sunburst 旭日图', '内外层样式独立配置的旭日图', {
    title: { text: '预算构成' }, tooltip: itemTip, legend: noLegend,
    series: [{ type: 'sunburst', data: sb, center: ['50%', '56%'], radius: [24, '78%'],
      levels: [{}, { r0: '14%', r: '44%', label: { rotate: 0 } }, { r0: '46%', r: '78%', label: { align: 'right', rotate: 'tangential', fontSize: 10 } }], itemStyle: { borderWidth: 1.5, borderColor: '#0b1220' } }]
  }, [380, 300])
}

// ---------- Parallel 平行坐标系 ----------
{
  const r = rng(5)
  const rows = Array.from({ length: 24 }, (_, i) => [Math.round(40 + r() * 60), Math.round(10 + r() * 90), Math.round(r() * 100), Math.round(200 + r() * 800), i % 3])
  add('parallel-basic', '平行坐标图', 'Parallel 平行坐标系', '多维指标的平行坐标对比', {
    title: { text: '服务多维指标' }, tooltip: itemTip, legend: noLegend,
    parallelAxis: [{ dim: 0, name: 'CPU%' }, { dim: 1, name: '内存%' }, { dim: 2, name: '磁盘%' }, { dim: 3, name: 'QPS' }, { dim: 4, name: '集群', type: 'category', data: ['A', 'B', 'C'] }],
    parallel: { top: 70, left: 40, right: 50, bottom: 30, parallelAxisDefault: { axisLabel: { color: '#a1a1aa' }, nameTextStyle: { color: '#a1a1aa' } } },
    series: [{ type: 'parallel', lineStyle: { width: 1.5, opacity: 0.6 }, smooth: true, data: rows }]
  }, [460, 300])
  add('parallel-highlight', '高亮平行坐标图', 'Parallel 平行坐标系', '可框选高亮的平行坐标图', {
    title: { text: '框选筛选实例' }, tooltip: itemTip, legend: noLegend,
    parallelAxis: [{ dim: 0, name: '延迟' }, { dim: 1, name: '吞吐' }, { dim: 2, name: '错误率' }, { dim: 3, name: '成本' }],
    parallel: { top: 70, left: 40, right: 50, bottom: 30, parallelAxisDefault: { realtime: false, axisLabel: { color: '#a1a1aa' }, nameTextStyle: { color: '#a1a1aa' } } },
    series: [{ type: 'parallel', lineStyle: { width: 2, opacity: 0.55 }, inactiveOpacity: 0.05, activeOpacity: 1, data: rows.map((x) => x.slice(0, 4)) }]
  }, [460, 300])
}

// ---------- Sankey 桑基图 ----------
{
  const nodes = ['访问', '注册', '浏览', '加购', '下单', '支付', '流失'].map((name) => ({ name }))
  const links = [['访问', '注册', 60], ['访问', '浏览', 120], ['注册', '加购', 40], ['浏览', '加购', 70], ['浏览', '流失', 50], ['加购', '下单', 80], ['加购', '流失', 30], ['下单', '支付', 65], ['下单', '流失', 15]].map(([source, target, value]) => ({ source, target, value }))
  add('sankey-basic', '基础桑基图', 'Sankey 桑基图', '用户转化流向桑基图', {
    title: { text: '转化流向' }, tooltip: { trigger: 'item', triggerOn: 'mousemove' }, legend: noLegend,
    series: [{ type: 'sankey', top: 50, left: 16, right: 60, bottom: 16, emphasis: { focus: 'adjacency' }, nodeGap: 10, lineStyle: { color: 'gradient', curveness: 0.5 }, label: { color: '#e4e4e7', fontSize: 12 }, data: nodes, links }]
  }, [460, 300])
  add('sankey-vertical', '纵向桑基图', 'Sankey 桑基图', '自上而下的垂直桑基图', {
    title: { text: '转化流向（纵向）' }, tooltip: { trigger: 'item' }, legend: noLegend,
    series: [{ type: 'sankey', orient: 'vertical', top: 56, left: 20, right: 20, bottom: 16, emphasis: { focus: 'adjacency' }, lineStyle: { color: 'target', curveness: 0.5 }, label: { color: '#e4e4e7', fontSize: 11 }, data: nodes, links }]
  }, [380, 320])
}

// ---------- Funnel 漏斗图 ----------
add('funnel-pyramid', '金字塔漏斗图', 'Funnel 漏斗图', '升序排列的金字塔式漏斗', {
  title: { text: '用户层级金字塔' }, tooltip: itemTip, legend: noLegend,
  series: [{ type: 'funnel', sort: 'ascending', left: '12%', top: 52, bottom: 16, width: '76%', gap: 3, minSize: '12%', label: { show: true, position: 'inside', color: '#fff' }, itemStyle: { borderColor: '#0b1220', borderWidth: 1 },
    data: [{ value: 100, name: '潜在用户' }, { value: 70, name: '注册用户' }, { value: 45, name: '活跃用户' }, { value: 20, name: '付费用户' }] }]
}, [380, 280])
add('funnel-compare', '对比漏斗图', 'Funnel 漏斗图', '左右两侧对比的漏斗', {
  title: { text: '渠道转化对比' }, tooltip: itemTip,
  series: [
    { type: 'funnel', name: '渠道 A', left: '4%', width: '42%', top: 60, bottom: 16, label: { position: 'inside', color: '#fff' }, data: [{ value: 100, name: '曝光' }, { value: 72, name: '点击' }, { value: 40, name: '下单' }] },
    { type: 'funnel', name: '渠道 B', left: '54%', width: '42%', top: 60, bottom: 16, label: { position: 'inside', color: '#fff' }, data: [{ value: 100, name: '曝光' }, { value: 58, name: '点击' }, { value: 26, name: '下单' }] }
  ]
}, [420, 280])

// ---------- PictorialBar 象形柱图 ----------
add('pictorialbar-basic', '象形柱图', 'PictorialBar 象形柱图', '以图形重复填充的象形柱', {
  title: { text: '各设备在线数量' }, tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
  xAxis: { type: 'category', data: ['网关', '传感器', '摄像头', '终端'], axisLine },
  yAxis: { type: 'value', splitLine },
  series: [{ name: '在线', type: 'pictorialBar', symbol: 'roundRect', symbolRepeat: true, symbolSize: ['70%', 8], symbolMargin: 2, data: [24, 56, 38, 17] }]
})
add('pictorialbar-clip', '裁剪象形柱图', 'PictorialBar 象形柱图', '图形按数值裁剪的象形柱', {
  title: { text: '资源使用率' }, tooltip: { trigger: 'axis' },
  xAxis: { type: 'category', data: ['CPU', '内存', '磁盘', '带宽'], axisLine },
  yAxis: { type: 'value', max: 100, splitLine },
  series: [
    { type: 'pictorialBar', symbol: 'triangle', symbolBoundingData: 100, itemStyle: { opacity: 0.15 }, symbolSize: ['60%', '100%'], data: [100, 100, 100, 100], z: 1, silent: true },
    { name: '使用率', type: 'pictorialBar', symbol: 'triangle', symbolClip: true, symbolBoundingData: 100, symbolSize: ['60%', '100%'], data: [62, 78, 45, 88], z: 2 }
  ]
})

// ---------- ThemeRiver 主题河流图 ----------
{
  const r = rng(9)
  const names = ['日志', '指标', '链路', '告警']
  const data = []
  for (let d = 1; d <= 20; d++) for (const n of names) data.push([`2025/03/${String(d).padStart(2, '0')}`, Math.round(10 + r() * 30), n])
  add('themeriver-basic', '主题河流图', 'ThemeRiver 主题河流图', '随时间变化的多主题数据流量', {
    title: { text: '观测数据流量' }, tooltip: { trigger: 'axis', axisPointer: { type: 'line' } },
    singleAxis: { top: 60, bottom: 30, left: 24, right: 24, type: 'time', axisLabel: { color: '#a1a1aa' } },
    series: [{ type: 'themeRiver', emphasis: { itemStyle: { shadowBlur: 20, shadowColor: 'rgba(0,0,0,0.6)' } }, label: { color: '#e4e4e7' }, data }]
  }, [460, 280])
  add('themeriver-legend', '带图例主题河流', 'ThemeRiver 主题河流图', '显示图例的主题河流图', {
    title: { text: '流量构成' }, tooltip: { trigger: 'axis' }, legend: { show: true, top: 6, right: 8, data: names },
    singleAxis: { top: 60, bottom: 30, left: 24, right: 24, type: 'time', axisLabel: { color: '#a1a1aa' } },
    series: [{ type: 'themeRiver', label: { show: false }, data }]
  }, [460, 280])
}

// ---------- Matrix 矩阵坐标系 (ECharts 6) ----------
{
  const r = rng(21)
  const xs = ['华东', '华南', '华北', '西南'], ys = ['Q1', 'Q2', 'Q3', 'Q4']
  const data = []
  for (let i = 0; i < xs.length; i++) for (let j = 0; j < ys.length; j++) data.push([i, j, Math.round(20 + r() * 80)])
  add('matrix-heatmap', '矩阵热力图', 'Matrix 矩阵坐标系', 'ECharts 6 矩阵坐标系下的热力图', {
    title: { text: '区域季度指标' }, tooltip: itemTip, legend: noLegend,
    matrix: { top: 56, left: 20, right: 20, bottom: 40, x: { data: xs }, y: { data: ys } },
    visualMap: { min: 0, max: 100, orient: 'horizontal', left: 'center', bottom: 4, inRange: { color: ['#0f172a', '#22C55E'] }, textStyle: { color: '#a1a1aa' } },
    series: [{ type: 'heatmap', coordinateSystem: 'matrix', data, label: { show: true, color: '#fff' } }]
  }, [420, 280])
  add('matrix-scatter', '矩阵散点图', 'Matrix 矩阵坐标系', 'ECharts 6 矩阵坐标系下的散点气泡', {
    title: { text: '区域季度气泡' }, tooltip: itemTip, legend: noLegend,
    matrix: { top: 56, left: 20, right: 20, bottom: 20, x: { data: xs }, y: { data: ys } },
    series: [{ type: 'scatter', coordinateSystem: 'matrix', symbolSize: 28, data }]
  }, [420, 280])
}

// ---------- Chord 和弦图 (ECharts 6) ----------
{
  const names = ['华东', '华南', '华北', '西南', '西北']
  const links = [['华东', '华南', 30], ['华东', '华北', 22], ['华南', '西南', 18], ['华北', '西北', 14], ['西南', '华东', 12], ['西北', '华南', 9]].map(([source, target, value]) => ({ source, target, value }))
  add('chord-basic', '基础和弦图', 'Chord 和弦图', 'ECharts 6 和弦图展示区域间流量', {
    title: { text: '区域流量交互' }, tooltip: itemTip, legend: noLegend,
    series: [{ type: 'chord', center: ['50%', '56%'], radius: ['58%', '70%'], label: { color: '#e4e4e7' }, lineStyle: { color: 'gradient', opacity: 0.5 }, data: names.map((name) => ({ name })), links }]
  }, [380, 300])
  add('chord-ordered', '分组和弦图', 'Chord 和弦图', '扇区之间留有间隙的和弦图', {
    title: { text: '区域流量（分组）' }, tooltip: itemTip, legend: noLegend,
    series: [{ type: 'chord', center: ['50%', '56%'], radius: ['54%', '66%'], padAngle: 4, label: { color: '#e4e4e7' }, lineStyle: { color: 'source', opacity: 0.45 }, data: names.map((name) => ({ name })), links }]
  }, [380, 300])
}

// ---------- 3D (echarts-gl) ----------
{
  const bar = []
  const r = rng(13)
  for (let x = 0; x < 6; x++) for (let y = 0; y < 5; y++) bar.push([x, y, Math.round(2 + r() * 14)])
  const gridBase = { boxWidth: 180, boxDepth: 80, viewControl: { alpha: 28, beta: 28, distance: 230 }, light: { main: { intensity: 1.2 }, ambient: { intensity: 0.35 } } }
  add('bar3d-basic', '3D 柱状图', '3D 柱状图', '基于 echarts-gl 的三维柱状图', {
    title: { text: '3D 柱状图' }, tooltip: {}, legend: noLegend,
    visualMap: { show: false, max: 16, inRange: { color: ['#14532d', '#22C55E', '#fde047'] } },
    xAxis3D: { type: 'category', data: ['1', '2', '3', '4', '5', '6'] }, yAxis3D: { type: 'category', data: ['A', 'B', 'C', 'D', 'E'] }, zAxis3D: { type: 'value' },
    grid3D: gridBase,
    series: [{ type: 'bar3D', shading: 'lambert', data: bar.map((d) => ({ value: d })) }]
  }, [460, 320])
  const sc = Array.from({ length: 120 }, () => [Math.round(r() * 100), Math.round(r() * 100), Math.round(r() * 100)])
  add('scatter3d-basic', '3D 散点图', '3D 散点图', '基于 echarts-gl 的三维散点图', {
    title: { text: '3D 散点图' }, tooltip: {}, legend: noLegend,
    visualMap: { show: false, dimension: 2, min: 0, max: 100, inRange: { color: ['#0ea5e9', '#22C55E', '#f59e0b'] } },
    xAxis3D: { type: 'value' }, yAxis3D: { type: 'value' }, zAxis3D: { type: 'value' },
    grid3D: { ...gridBase, boxWidth: 130, boxDepth: 130 },
    series: [{ type: 'scatter3D', symbolSize: 6, data: sc, itemStyle: { opacity: 0.85 } }]
  }, [460, 320])
  add('map3d-basic', '3D 地图', '3D 地图', '基于 echarts-gl map3D 的示意区域立体地图（内置示意 GeoJSON，可替换为真实地图）', {
    title: { text: '3D 区域示意地图' }, tooltip: {}, legend: noLegend,
    series: [{ type: 'map3D', map: 'chartdesk-demo', regionHeight: 4, shading: 'lambert', itemStyle: { color: '#22C55E', borderColor: '#bbf7d0', borderWidth: 0.6 },
      label: { show: true, textStyle: { color: '#fff', fontSize: 12 } }, emphasis: { itemStyle: { color: '#fde047' } },
      viewControl: { distance: 80, alpha: 50, beta: 10 }, light: { main: { intensity: 1.2 }, ambient: { intensity: 0.4 } } }]
  }, [460, 320])
}

// ---------- write files ----------
for (const p of P) {
  const dir = path.join(ROOT, p.key)
  fs.mkdirSync(dir, { recursive: true })
  const opt = JSON.stringify(p.option, (k, v) => (typeof v === 'function' ? '__FN__' : v), 2)
  // functions (symbolSize) are rewritten as source below
  let optSrc = opt
  const fnMap = {
    'calendar-scatter': [['"symbolSize": "__FN__"', '"symbolSize": (v: number[]) => v[1]']],
    'matrix-scatter': [['"symbolSize": "__FN__"', '"symbolSize": (v: number[]) => v[2] / 3']]
  }
  for (const [a, b] of fnMap[p.key] || []) optSrc = optSrc.replace(a, b)
  const src = `import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: ${JSON.stringify(p.key)},
  name: ${JSON.stringify(p.name)},
  category: 'echarts',
  subCategory: ${JSON.stringify(p.sub)},
  description: ${JSON.stringify(p.description)},
  defaultSize: { width: ${p.size[0]}, height: ${p.size[1]} },
  option: ${optSrc.replace(/\n/g, '\n  ')}
}

export default preset
`
  fs.writeFileSync(path.join(dir, 'index.ts'), src)
}
console.log(`Seeded ${P.length} presets`)
