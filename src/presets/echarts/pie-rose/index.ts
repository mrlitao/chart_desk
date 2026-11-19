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
    tooltip: { trigger: 'item' },
    series: [
      {
        name: '告警分布',
        type: 'pie',
        radius: ['20%', '68%'],
        center: ['50%', '56%'],
        roseType: 'radius',
        itemStyle: { borderRadius: 5 },
        label: { show: true, color: '#d4d4d8', fontSize: 12 },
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
