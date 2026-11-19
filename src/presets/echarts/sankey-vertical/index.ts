import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "sankey-vertical",
  name: "纵向桑基图",
  category: 'echarts',
  subCategory: "Sankey 桑基图",
  description: "自上而下的垂直桑基图",
  defaultSize: { width: 380, height: 320 },
  option: {
    "title": {
      "text": "转化流向（纵向）"
    },
    "tooltip": {
      "trigger": "item"
    },
    "legend": {
      "show": false
    },
    "series": [
      {
        "type": "sankey",
        "orient": "vertical",
        "top": 56,
        "left": 20,
        "right": 20,
        "bottom": 16,
        "emphasis": {
          "focus": "adjacency"
        },
        "lineStyle": {
          "color": "target",
          "curveness": 0.5
        },
        "label": {
          "color": "#e4e4e7",
          "fontSize": 11
        },
        "data": [
          {
            "name": "访问"
          },
          {
            "name": "注册"
          },
          {
            "name": "浏览"
          },
          {
            "name": "加购"
          },
          {
            "name": "下单"
          },
          {
            "name": "支付"
          },
          {
            "name": "流失"
          }
        ],
        "links": [
          {
            "source": "访问",
            "target": "注册",
            "value": 60
          },
          {
            "source": "访问",
            "target": "浏览",
            "value": 120
          },
          {
            "source": "注册",
            "target": "加购",
            "value": 40
          },
          {
            "source": "浏览",
            "target": "加购",
            "value": 70
          },
          {
            "source": "浏览",
            "target": "流失",
            "value": 50
          },
          {
            "source": "加购",
            "target": "下单",
            "value": 80
          },
          {
            "source": "加购",
            "target": "流失",
            "value": 30
          },
          {
            "source": "下单",
            "target": "支付",
            "value": 65
          },
          {
            "source": "下单",
            "target": "流失",
            "value": 15
          }
        ]
      }
    ]
  }
}

export default preset
