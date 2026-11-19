import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "pictorialbar-basic",
  name: "象形柱图",
  category: 'echarts',
  subCategory: "PictorialBar 象形柱图",
  description: "以图形重复填充的象形柱",
  defaultSize: { width: 420, height: 280 },
  option: {
    "title": {
      "text": "各设备在线数量"
    },
    "tooltip": {
      "trigger": "axis",
      "axisPointer": {
        "type": "shadow"
      }
    },
    "xAxis": {
      "type": "category",
      "data": [
        "网关",
        "传感器",
        "摄像头",
        "终端"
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
        "name": "在线",
        "type": "pictorialBar",
        "symbol": "roundRect",
        "symbolRepeat": true,
        "symbolSize": [
          "70%",
          8
        ],
        "symbolMargin": 2,
        "data": [
          24,
          56,
          38,
          17
        ]
      }
    ]
  }
}

export default preset
