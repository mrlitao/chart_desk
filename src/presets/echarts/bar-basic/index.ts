import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'bar-basic',
  name: '基础柱状图',
  category: 'echarts',
  subCategory: 'Bar 柱状图',
  description: '经典分类柱状图，适合对比各区域或品类指标',
  defaultSize: { width: 420, height: 280 },
  option: {
    title: { text: '月度核心营收对比', subtext: '单位：万元' },
    xAxis: {
      type: 'category',
      data: ['1月', '2月', '3月', '4月', '5月', '6月'],
      axisLine: { show: true, lineStyle: { color: '#52525b' } },
      axisLabel: { show: true, color: '#a1a1aa', fontSize: 12 }
    },
    yAxis: {
      type: 'value',
      name: '万元',
      splitLine: { show: true, lineStyle: { color: '#27272a', type: 'dashed' } },
      axisLabel: { show: true, color: '#a1a1aa', fontSize: 12 }
    },
    series: [
      {
        name: '营收额',
        type: 'bar',
        barWidth: '42%',
        showBackground: true,
        backgroundStyle: { color: 'rgba(161, 161, 170, 0.08)' },
        itemStyle: { borderRadius: 4 },
        label: { show: false, position: 'top', color: '#e4e4e7', fontSize: 12 },
        data: [120, 200, 150, 80, 170, 240]
      }
    ]
  }
}

export default preset
