import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "chord-ordered",
  name: "分组和弦图",
  category: 'echarts',
  subCategory: "Chord 和弦图",
  description: "扇区之间留有间隙的和弦图",
  defaultSize: { width: 380, height: 300 },
  option: {
    "title": {
      "text": "区域流量（分组）"
    },
    "tooltip": {
      "trigger": "item"
    },
    "legend": {
      "show": false
    },
    "series": [
      {
        "type": "chord",
        "center": [
          "50%",
          "56%"
        ],
        "radius": [
          "54%",
          "66%"
        ],
        "padAngle": 4,
        "label": {
          "color": "#e4e4e7"
        },
        "lineStyle": {
          "color": "source",
          "opacity": 0.45
        },
        "data": [
          {
            "name": "华东"
          },
          {
            "name": "华南"
          },
          {
            "name": "华北"
          },
          {
            "name": "西南"
          },
          {
            "name": "西北"
          }
        ],
        "links": [
          {
            "source": "华东",
            "target": "华南",
            "value": 30
          },
          {
            "source": "华东",
            "target": "华北",
            "value": 22
          },
          {
            "source": "华南",
            "target": "西南",
            "value": 18
          },
          {
            "source": "华北",
            "target": "西北",
            "value": 14
          },
          {
            "source": "西南",
            "target": "华东",
            "value": 12
          },
          {
            "source": "西北",
            "target": "华南",
            "value": 9
          }
        ]
      }
    ]
  }
}

export default preset
