import type { PresetItem } from '@/core/types/schema'

export const preset: PresetItem = {
  key: 'media-video',
  name: '视频播放器',
  category: 'video',
  subCategory: '媒体与嵌入',
  description: '支持本地上传视频或配置 MP4/WebM 地址，支持自动循环播放、静音与封面图',
  defaultSize: { width: 420, height: 240 },
  defaultStyle: {
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.25)',
    padding: 0
  },
  videoConfig: {
    src: '',
    poster: '',
    fit: 'cover',
    autoplay: true,
    loop: true,
    muted: true,
    controls: true,
    playbackRate: 1
  }
}

export default preset
