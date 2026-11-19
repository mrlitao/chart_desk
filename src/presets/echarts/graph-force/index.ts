import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "graph-force",
  name: "力引导关系图",
  category: 'echarts',
  subCategory: "Graph 关系图",
  description: "微服务调用关系的力引导布局",
  defaultSize: { width: 420, height: 280 },
  option: {
    "title": {
      "text": "服务调用关系"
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
        "layout": "force",
        "roam": true,
        "draggable": true,
        "symbolSize": 36,
        "label": {
          "show": true,
          "color": "#e4e4e7",
          "fontSize": 12
        },
        "force": {
          "repulsion": 260,
          "edgeLength": 80
        },
        "lineStyle": {
          "color": "source",
          "curveness": 0.1,
          "width": 1.5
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
