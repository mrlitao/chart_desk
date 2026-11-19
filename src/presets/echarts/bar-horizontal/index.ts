import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'bar-horizontal',
  name: '横向排行条形图',
  category: 'echarts',
  subCategory: 'Bar 柱状图',
  description: '横向柱状条形图，常用于 TOP 排行榜对比',
  defaultSize: { width: 420, height: 280 },
  option: {
    title: { text: '各区域算力消耗排行' },
    xAxis: {
      type: 'value',
      splitLine: { show: true, lineStyle: { color: '#27272a', type: 'dashed' } }
    },
    yAxis: {
      type: 'category',
      data: ['华南区', '西南区', '华北区', '华东区', '核心区']
    },
    series: [
      {
        name: '算力节点数',
        type: 'bar',
        barWidth: '45%',
        itemStyle: { color: '#06b6d4', borderRadius: 4 },
        label: { show: true, position: 'right', color: '#e4e4e7' },
        data: [180, 240, 310, 420, 560]
      }
    ]
  }
}

export default preset
