import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'

export default defineConfig(({ mode }) => {
  const isLib = mode === 'lib'

  return {
    plugins: [
      vue(),
      ...(isLib
        ? [
            dts({
              include: ['src/**/*.ts', 'src/**/*.vue'],
              exclude: ['src/playground/**', 'src/main.ts', 'src/App.vue'],
              rollupTypes: false
            })
          ]
        : [])
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src')
      },
      dedupe: ['echarts']
    },
    optimizeDeps: {
      include: ['echarts', 'echarts-gl']
    },
    ...(isLib
      ? {
          build: {
            lib: {
              entry: resolve(__dirname, 'src/index.ts'),
              name: 'ChartDesk',
              fileName: (format) => (format === 'es' ? 'chart-desk.js' : 'chart-desk.cjs'),
              formats: ['es', 'cjs']
            },
            rollupOptions: {
              external: (id) =>
                ['vue', 'vue-router', 'monaco-editor', 'mqtt', '@microsoft/fetch-event-source'].includes(id) ||
                id === 'echarts' ||
                id.startsWith('echarts/'),
              output: {
                exports: 'named',
                globals: {
                  vue: 'Vue',
                  echarts: 'echarts'
                }
              }
            }
          }
        }
      : {
          server: {
            port: 5173
          }
        })
  }
})
