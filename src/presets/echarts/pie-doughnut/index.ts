import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'pie-doughnut',
  name: '环形占比饼图',
  category: 'echarts',
  subCategory: 'Pie 饼图',
  description: '圆角环形图，展示核心业务份额分布',
  defaultSize: { width: 380, height: 280 },
  option: {
    title: { text: '计算集群负载占比' },
    legend: {
      top: 'bottom',
      left: 'center'
    },
    tooltip: { trigger: 'item' },
    series: [
      {
        name: '集群占比',
        type: 'pie',
        radius: ['40%', '66%'],
        center: ['50%', '50%'],
        padAngle: 2,
        itemStyle: {
          borderRadius: 6
        },
        data: [
          { value: 1048, name: 'AI 推理节点' },
          { value: 735, name: '实时流处理' },
          { value: 580, name: 'OLAP 存储' },
          { value: 300, name: '网关接入层' }
        ]
      }
    ]
  }
}

export default preset
