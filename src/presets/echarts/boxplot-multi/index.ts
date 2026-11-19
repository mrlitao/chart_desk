import type { PresetItem } from '@/core/presets/PresetRegistry'

export const preset: PresetItem = {
  key: "boxplot-multi",
  name: "多组对比盒须图",
  category: 'echarts',
  subCategory: "Boxplot 盒须图",
  description: "两个版本的耗时分布对比",
  defaultSize: { width: 420, height: 280 },
  option: {
    "title": {
      "text": "版本 A / B 耗时对比"
    },
    "tooltip": {
      "trigger": "item"
    },
    "xAxis": {
      "type": "category",
      "data": [
        "P1",
        "P2",
        "P3",
        "P4"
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
        "name": "版本 A",
        "type": "boxplot",
        "data": [
          [
            620,
            750,
            830,
            900,
            1010
          ],
          [
            700,
            780,
            850,
            920,
            980
          ],
          [
            680,
            760,
            820,
            890,
            990
          ],
          [
            710,
            790,
            860,
            910,
            1000
          ]
        ]
      },
      {
        "name": "版本 B",
        "type": "boxplot",
        "data": [
          [
            560,
            680,
            760,
            840,
            940
          ],
          [
            600,
            700,
            780,
            850,
            920
          ],
          [
            590,
            690,
            770,
            830,
            930
          ],
          [
            610,
            710,
            790,
            860,
            950
          ]
        ]
      }
    ]
  }
}

export default preset
