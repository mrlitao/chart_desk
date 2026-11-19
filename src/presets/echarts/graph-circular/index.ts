import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "graph-circular",
  name: "环形关系图",
  category: 'echarts',
  subCategory: "Graph 关系图",
  description: "节点沿圆环排布的关系图",
  defaultSize: { width: 420, height: 280 },
  option: {
    "title": {
      "text": "服务环形拓扑"
    },
    "tooltip": {
      "trigger": "item"
    },
    "legend": {
      "show": false
    },
    "series": [
      {
        "type": "graph",
        "layout": "circular",
        "circular": {
          "rotateLabel": true
        },
        "symbolSize": 26,
        "label": {
          "show": true,
          "position": "right",
          "color": "#e4e4e7"
        },
        "edgeSymbol": [
          "none",
          "arrow"
        ],
        "edgeSymbolSize": 6,
        "lineStyle": {
          "color": "source",
          "curveness": 0.3
        },
        "data": [
          {
            "name": "网关"
          },
          {
            "name": "鉴权"
          },
          {
            "name": "订单"
          },
          {
            "name": "支付"
          },
          {
            "name": "库存"
          },
          {
            "name": "消息"
          },
          {
            "name": "缓存"
          },
          {
            "name": "数据库"
          }
        ],
        "links": [
          {
            "source": "网关",
            "target": "鉴权"
          },
          {
            "source": "网关",
            "target": "订单"
          },
          {
            "source": "订单",
            "target": "支付"
          },
          {
            "source": "订单",
            "target": "库存"
          },
          {
            "source": "支付",
            "target": "消息"
          },
          {
            "source": "库存",
            "target": "缓存"
          },
          {
            "source": "订单",
            "target": "数据库"
          },
          {
            "source": "库存",
            "target": "数据库"
          },
          {
            "source": "鉴权",
            "target": "缓存"
          }
        ]
      }
    ]
  }
}

export default preset
