import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'bar-stacked',
  name: '堆叠对比柱状图',
  category: 'echarts',
  subCategory: 'Bar 柱状图',
  description: '多系列堆叠柱状图，展示总量与结构占比',
  defaultSize: { width: 420, height: 280 },
  option: {
    title: { text: '多渠道流量构成' },
    xAxis: {
      type: 'category',
      data: ['周一', '周二', '周三', '周四', '周五']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '自然流量',
        type: 'bar',
        stack: 'total',
        barWidth: '40%',
        data: [320, 302, 301, 334, 390]
      },
      {
        name: '推广流量',
        type: 'bar',
        stack: 'total',
        barWidth: '40%',
        data: [120, 132, 101, 134, 90]
      }
    ]
  }
}

export default preset
