import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "tree-radial",
  name: "辐射树图",
  category: 'echarts',
  subCategory: "Tree 树图",
  description: "以根节点为中心的辐射布局",
  defaultSize: { width: 420, height: 280 },
  option: {
    "title": {
      "text": "组织辐射图"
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
        "layout": "radial",
        "top": "12%",
        "bottom": "4%",
        "left": "8%",
        "right": "8%",
        "symbolSize": 8,
        "label": {
          "color": "#e4e4e7",
          "fontSize": 12
        },
        "initialTreeDepth": 3
      }
    ]
  }
}

export default preset
