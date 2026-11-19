import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "tree-orthogonal",
  name: "正交树图",
  category: 'echarts',
  subCategory: "Tree 树图",
  description: "从左到右展开的组织结构树",
  defaultSize: { width: 420, height: 280 },
  option: {
    "title": {
      "text": "组织结构"
    },
    "tooltip": {
      "trigger": "item"
    },
    "legend": {
      "show": false
    },
    "series": [
      {
        "type": "tree",
        "data": [
          {
            "name": "集团",
            "children": [
              {
                "name": "研发",
                "children": [
                  {
                    "name": "前端"
                  },
                  {
                    "name": "后端"
                  },
                  {
                    "name": "算法"
                  }
                ]
              },
              {
                "name": "产品",
                "children": [
                  {
                    "name": "设计"
                  },
                  {
                    "name": "运营"
                  }
                ]
              },
              {
                "name": "市场",
                "children": [
                  {
                    "name": "销售"
                  },
                  {
                    "name": "客服"
                  }
                ]
              }
            ]
          }
        ],
        "top": "14%",
        "left": "10%",
        "bottom": "6%",
        "right": "22%",
        "symbolSize": 9,
        "orient": "LR",
        "label": {
          "position": "left",
          "verticalAlign": "middle",
          "align": "right",
          "color": "#e4e4e7",
          "fontSize": 12
        },
        "leaves": {
          "label": {
            "position": "right",
            "verticalAlign": "middle",
            "align": "left"
          }
        },
        "expandAndCollapse": true,
        "animationDuration": 400
      }
    ]
  }
}

export default preset
