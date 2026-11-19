import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "funnel-compare",
  name: "对比漏斗图",
  category: 'echarts',
  subCategory: "Funnel 漏斗图",
  description: "左右两侧对比的漏斗",
  defaultSize: { width: 420, height: 280 },
  option: {
    "title": {
      "text": "渠道转化对比"
    },
    "tooltip": {
      "trigger": "item"
    },
    "series": [
      {
        "type": "funnel",
        "name": "渠道 A",
        "left": "4%",
        "width": "42%",
        "top": 60,
        "bottom": 16,
        "label": {
          "position": "inside",
          "color": "#fff"
        },
        "data": [
          {
            "value": 100,
            "name": "曝光"
          },
          {
            "value": 72,
            "name": "点击"
          },
          {
            "value": 40,
            "name": "下单"
          }
        ]
      },
      {
        "type": "funnel",
        "name": "渠道 B",
        "left": "54%",
        "width": "42%",
        "top": 60,
        "bottom": 16,
        "label": {
          "position": "inside",
          "color": "#fff"
        },
        "data": [
          {
            "value": 100,
            "name": "曝光"
          },
          {
            "value": 58,
            "name": "点击"
          },
          {
            "value": 26,
            "name": "下单"
          }
        ]
      }
    ]
  }
}

export default preset
