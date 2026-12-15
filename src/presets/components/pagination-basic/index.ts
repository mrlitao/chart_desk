import type { PresetItem } from '@/core/types/schema'

const preset: PresetItem = {
  key: 'pagination-basic',
  name: '分页器',
  category: 'pagination',
  subCategory: '分页器',
  description: 'shadcn/ui 风格分页组件，自动绑定当前页码全局变量供数据协议请求传参使用',
  defaultSize: { width: 420, height: 42 },
  defaultStyle: {
    backgroundColor: 'transparent',
    borderRadius: 6,
    borderWidth: 0,
    borderColor: 'transparent',
    padding: 0
  },
  paginationConfig: {
    currentPage: 1,
    total: 100,
    pageSize: 10,
    siblingCount: 1,
    inheritGlobalTheme: true,
    textColor: '#e2e8f0',
    fontSize: 13
  }
}

export default preset
