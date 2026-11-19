import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: 'funnel-conversion',
  name: '业务转化漏斗图',
  category: 'echarts',
  subCategory: 'Funnel 漏斗图',
  description: '多阶段漏斗分析，展示访问、激活到成交转化率',
  defaultSize: { width: 380, height: 280 },
  option: {
    title: { text: '全链路转化率漏斗' },
    tooltip: { trigger: 'item', formatter: '{a} <br/>{b} : {c}%' },
    series: [
      {
        name: '转化率',
        type: 'funnel',
        left: '12%',
        top: 52,
        bottom: 18,
        width: '76%',
        min: 0,
        max: 100,
        minSize: '15%',
        maxSize: '100%',
        sort: 'descending',
        gap: 3,
        label: { show: true, position: 'inside', color: '#ffffff', fontSize: 12 },
        itemStyle: { borderColor: '#18181b', borderWidth: 1 },
        data: [
          { value: 100, name: '网关请求接入' },
          { value: 82, name: '鉴权校验通过' },
          { value: 64, name: '业务规则命中' },
          { value: 45, name: '事务落库完成' }
        ]
      }
    ]
  }
}

export default preset
