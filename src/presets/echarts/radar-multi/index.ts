import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'radar-multi',
  name: '多维能力雷达图',
  category: 'echarts',
  subCategory: 'Radar 雷达图',
  description: '多维评估雷达图，对比不同版本或集群表现',
  defaultSize: { width: 380, height: 280 },
  option: {
    title: { text: '架构健康度多维评分' },
    tooltip: { trigger: 'item' },
    radar: {
      shape: 'polygon',
      radius: '60%',
      center: ['50%', '56%'],
      splitNumber: 4,
      indicator: [
        { name: '吞吐量', max: 100 },
        { name: '可用性', max: 100 },
        { name: '安全性', max: 100 },
        { name: '扩展性', max: 100 },
        { name: '成本控制', max: 100 }
      ],
      axisName: { color: '#a1a1aa', fontSize: 12 },
      splitArea: { show: false },
      splitLine: { lineStyle: { color: '#27272a' } },
      axisLine: { lineStyle: { color: '#3f3f46' } }
    },
    series: [
      {
        name: '健康度',
        type: 'radar',
        symbol: 'circle',
        symbolSize: 6,
        lineStyle: { width: 2, color: '#8b5cf6' },
        areaStyle: { color: 'rgba(139, 92, 246, 0.25)', opacity: 0.25 },
        data: [{ value: [92, 98, 90, 86, 84], name: '生产集群 A' }]
      }
    ]
  }
}

export default preset
