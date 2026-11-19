import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "funnel-pyramid",
  name: "金字塔漏斗图",
  category: 'echarts',
  subCategory: "Funnel 漏斗图",
  description: "升序排列的金字塔式漏斗",
  defaultSize: { width: 380, height: 280 },
  option: {
    "title": {
      "text": "用户层级金字塔"
    },
    "tooltip": {
      "trigger": "item"
    },
    "legend": {
      "show": false
    },
    "series": [
      {
        "type": "funnel",
        "sort": "ascending",
        "left": "12%",
        "top": 52,
        "bottom": 16,
        "width": "76%",
        "gap": 3,
        "minSize": "12%",
        "label": {
          "show": true,
          "position": "inside",
          "color": "#fff"
        },
        "itemStyle": {
          "borderColor": "#0b1220",
          "borderWidth": 1
        },
        "data": [
          {
            "value": 100,
            "name": "潜在用户"
          },
          {
            "value": 70,
            "name": "注册用户"
          },
          {
            "value": 45,
            "name": "活跃用户"
          },
          {
            "value": 20,
            "name": "付费用户"
          }
        ]
      }
    ]
  }
}

export default preset
