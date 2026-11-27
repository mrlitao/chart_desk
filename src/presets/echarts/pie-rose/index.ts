import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'pie-rose',
  name: '南丁格尔玫瑰图',
  category: 'echarts',
  subCategory: 'Pie 饼图',
  description: '半径随数值变化的极坐标玫瑰饼图',
  defaultSize: { width: 380, height: 280 },
  option: {
    title: { text: '告警类型分布玫瑰图' },
    legend: {
      top: 'bottom',
      left: 'center'
    },
    tooltip: { trigger: 'item' },
    series: [
      {
        name: '告警分布',
        type: 'pie',
        radius: ['18%', '62%'],
        center: ['50%', '48%'],
        roseType: 'radius',
        itemStyle: { borderRadius: 5 },
        data: [
          { value: 40, name: '网络抖动' },
          { value: 33, name: '磁盘高水位' },
          { value: 28, name: 'CPU 峰值' },
          { value: 22, name: '连接超时' },
          { value: 15, name: '鉴权拦截' }
        ]
      }
    ]
  }
}

export default preset
