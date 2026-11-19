import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "boxplot-basic",
  name: "基础盒须图",
  category: 'echarts',
  subCategory: "Boxplot 盒须图",
  description: "展示数据分布的最小值、四分位数与最大值",
  defaultSize: { width: 420, height: 280 },
  option: {
    "title": {
      "text": "接口响应耗时分布"
    },
    "tooltip": {
      "trigger": "item"
    },
    "legend": {
      "show": false
    },
    "xAxis": {
      "type": "category",
      "data": [
        "网关",
        "鉴权",
        "订单",
        "支付",
        "推送"
      ],
      "axisLine": {
        "show": true,
        "lineStyle": {
          "color": "#52525b"
        }
      }
    },
    "yAxis": {
      "type": "value",
      "splitLine": {
        "show": true,
        "lineStyle": {
          "color": "#27272a",
          "type": "dashed"
        }
      }
    },
    "series": [
      {
        "name": "耗时(ms)",
        "type": "boxplot",
        "itemStyle": {
          "borderWidth": 1.5
        },
        "data": [
          [
            655,
            850,
            940,
            980,
            1175
          ],
          [
            760,
            800,
            845,
            885,
            960
          ],
          [
            780,
            840,
            855,
            880,
            940
          ],
          [
            720,
            767,
            865,
            891,
            1020
          ],
          [
            740,
            807,
            810,
            870,
            950
          ]
        ]
      }
    ]
  }
}

export default preset
