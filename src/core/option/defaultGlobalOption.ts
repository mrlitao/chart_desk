import type { EChartsOptionRecord } from '../types/schema'

export function createDefaultGlobalOption(): EChartsOptionRecord {
  return {
    color: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'],
    backgroundColor: 'transparent',
    animation: true,
    animationDuration: 600,
    textStyle: {
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      fontSize: 12,
      color: '#d4d4d8'
    },
    title: {
      show: true,
      left: 'left',
      top: 6,
      textStyle: {
        color: '#f4f4f5',
        fontSize: 14,
        fontWeight: 600
      },
      subtextStyle: {
        color: '#a1a1aa',
        fontSize: 11
      }
    },
    legend: {
      show: true,
      top: 6,
      right: 10,
      textStyle: {
        color: '#a1a1aa',
        fontSize: 11
      }
    },
    grid: {
      top: 44,
      left: 16,
      right: 16,
      bottom: 16,
      containLabel: true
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
