import type { PresetItem } from '@/core/presets/PresetRegistry'

function buildCalendarPieData() {
  const start = +new Date(2025, 2, 1) // 2025-03-01
  const end = +new Date(2025, 3, 1)   // 2025-04-01
  const dayTime = 3600 * 24 * 1000
  const scatterData: [string, number][] = []
  const pieSeries: Record<string, any>[] = []

  const formatDate = (ts: number) => {
    const d = new Date(ts)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }

  let seed = 17
  const nextRand = (max: number) => {
    seed = (seed * 9301 + 49297) % 233280
    return Math.round((seed / 233280) * max)
  }

  for (let time = start; time < end; time += dayTime) {
    const dateStr = formatDate(time)
    const work = 6 + nextRand(5)
    const entertainment = 2 + nextRand(4)
    const sleep = Math.max(5, 24 - work - entertainment)
    scatterData.push([dateStr, work + entertainment + sleep])
    pieSeries.push({
      type: 'pie',
      id: `pie-${dateStr}`,
      center: dateStr,
      coordinateSystem: 'calendar',
      radius: 17,
      label: {
        formatter: '{c}',
        position: 'inside',
        fontSize: 9,
        color: '#ffffff'
      },
      data: [
        { name: '工作', value: work },
        { name: '娱乐', value: entertainment },
        { name: '睡眠', value: sleep }
      ]
    })
  }

  return { scatterData, pieSeries }
}

const { scatterData, pieSeries } = buildCalendarPieData()

export const preset: PresetItem = {
  key: 'calendar-pie',
  name: '日历饼图',
  category: 'echarts',
  subCategory: 'Calendar 日历坐标系',
  description: '在日历单元格内嵌每日多维构成饼图 (calendar-pie)',
  defaultSize: { width: 520, height: 460 },
  option: {
    title: {
      text: '2025年3月每日时间分配 (Calendar Pie)'
    },
    tooltip: {
      trigger: 'item'
    },
    legend: {
      data: ['工作', '娱乐', '睡眠'],
      bottom: 8
    },
    calendar: {
      top: 68,
      left: 'center',
      orient: 'vertical',
      cellSize: [54, 54],
      yearLabel: {
        show: false,
        fontSize: 24
      },
      dayLabel: {
        margin: 12,
        firstDay: 1,
        nameMap: ['日', '一', '二', '三', '四', '五', '六'],
        color: '#a1a1aa'
      },
      monthLabel: {
        show: false
      },
      range: ['2025-03']
    },
    series: [
      {
        id: 'label',
        type: 'scatter',
        coordinateSystem: 'calendar',
        symbolSize: 0,
        label: {
          show: true,
          formatter: (params: any) => {
            const val = Array.isArray(params?.value) ? String(params.value[0] ?? '') : ''
            return val.slice(-2)
          },
          offset: [-18, -18],
          fontSize: 10,
          color: '#a1a1aa'
        },
        data: scatterData
      },
      ...pieSeries
    ]
  }
}

export default preset
