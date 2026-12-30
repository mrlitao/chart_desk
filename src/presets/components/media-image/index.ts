import type { PresetItem } from '@/core/types/schema'

export const preset: PresetItem = {
  key: 'media-image',
  name: '图片展示',
  category: 'image',
  subCategory: '媒体与嵌入',
  description: '支持本地上传图片或配置图片 URL，支持填充模式与数据协议动态换图',
  defaultSize: { width: 320, height: 200 },
  defaultStyle: {
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.25)',
    padding: 0
  },
  imageConfig: {
    src: '',
    alt: '展示图片',
    fit: 'cover'
  }
}

export default preset
