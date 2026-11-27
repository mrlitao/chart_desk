import type { EChartsOptionRecord } from '../types/schema'
import { DEFAULT_FONT_FAMILY } from '../presets/fontPresets'

export function createDefaultGlobalOption(): EChartsOptionRecord {
  return {
    color: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'],
    backgroundColor: 'transparent',
    animation: true,
    animationDuration: 600,
    textStyle: {
      fontFamily: DEFAULT_FONT_FAMILY,
      fontSize: 12,
      color: '#d4d4d8'
    },
    title: {
      show: true,
      left: 'left',
      top: 6,
      textStyle: {
        fontSize: 14,
        fontWeight: 600
      },
      subtextStyle: {
        fontSize: 11
      }
    },
    legend: {
      show: true,
      top: 6,
      right: 10
    },
    grid: [
      {
        top: 60,
        left: 16,
        right: 16,
        bottom: 16,
        containLabel: true
      }
    ],
    xAxis: {
      type: 'category',
      axisLine: {
        lineStyle: { color: '#3f3f46' }
      }
    },
    yAxis: {
      type: 'value',
      splitLine: {
        show: true,
        lineStyle: { color: '#27272a', type: 'dashed' }
      }
    },
    tooltip: {
      show: true,
      trigger: 'axis',
      backgroundColor: 'rgba(24, 24, 27, 0.94)',
      borderColor: '#3f3f46',
      borderWidth: 1,
      textStyle: {
        color: '#f4f4f5',
        fontSize: 12
      }
    }
  }
}
