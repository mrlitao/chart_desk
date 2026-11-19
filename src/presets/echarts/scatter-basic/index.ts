import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'scatter-basic',
  name: '散点分布图',
  category: 'echarts',
  subCategory: 'Scatter 散点图',
  description: '二维坐标散点分布，用于相关性与异常点分析',
  defaultSize: { width: 400, height: 280 },
  option: {
    title: { text: '响应耗时与并发关联分布' },
    xAxis: {
      type: 'value',
      name: '并发数',
      splitLine: { show: true, lineStyle: { color: '#27272a', type: 'dashed' } }
    },
    yAxis: {
      type: 'value',
      name: '耗时(ms)',
      splitLine: { show: true, lineStyle: { color: '#27272a', type: 'dashed' } }
    },
    series: [
      {
        name: '采样点',
        type: 'scatter',
        symbol: 'circle',
        symbolSize: 12,
        itemStyle: { color: '#ec4899', opacity: 0.85 },
        data: [
          [10, 18],
          [24, 29],
          [35, 33],
          [50, 48],
          [65, 62],
          [80, 95],
          [92, 118]
        ]
      }
    ]
  }
}

export default preset
