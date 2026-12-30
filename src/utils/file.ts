/**
 * Reads an image `<input type="file">` selection as a Data URL with type validation
 * and automatic input reset so the same file can be re-selected.
 */
export function readImageFileAsDataUrl(
  event: Event,
  onLoaded: (dataUrl: string) => void,
  maxSizeBytes = 10 * 1024 * 1024
): void {
  const input = event.target as HTMLInputElement | null
  const file = input?.files?.[0]
  if (!input || !file) return

  if (file.type && !file.type.startsWith('image/')) {
    input.value = ''
    return
  }

  if (maxSizeBytes > 0 && file.size > maxSizeBytes) {
    console.warn(
      `[ChartDesk] Image file "${file.name}" exceeds ${(maxSizeBytes / (1024 * 1024)).toFixed(1)}MB limit.`
    )
    input.value = ''
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    const result = String(reader.result || '')
    if (result) {
      onLoaded(result)
    }
  }
  reader.onerror = () => {
    console.warn('[ChartDesk] Failed to read uploaded image file:', file.name)
  }
  reader.readAsDataURL(file)
  input.value = ''
}

const VIDEO_EXT_REGEX = /\.(mp4|webm|ogg|ogv|mov|m4v)$/i

/**
 * Reads a video `<input type="file">` selection.
 * Small clips (<= inlineDataUrlLimitBytes, default 8MB) are read as Data URLs so they
 * survive JSON Schema export; larger local videos fall back to an Object URL for smooth playback.
 */
export function readVideoFileAsUrl(
  event: Event,
  onLoaded: (url: string, meta: { name: string; size: number; isObjectUrl: boolean }) => void,
  maxSizeBytes = 100 * 1024 * 1024,
  inlineDataUrlLimitBytes = 8 * 1024 * 1024
): void {
  const input = event.target as HTMLInputElement | null
  const file = input?.files?.[0]
  if (!input || !file) return

  const isVideo =
    (file.type && file.type.startsWith('video/')) || VIDEO_EXT_REGEX.test(file.name)
  if (!isVideo) {
    input.value = ''
    return
  }

  if (maxSizeBytes > 0 && file.size > maxSizeBytes) {
    console.warn(
      `[ChartDesk] Video file "${file.name}" exceeds ${(maxSizeBytes / (1024 * 1024)).toFixed(1)}MB limit.`
    )
    input.value = ''
    return
  }

  if (file.size <= inlineDataUrlLimitBytes) {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || '')
      if (result) {
        onLoaded(result, { name: file.name, size: file.size, isObjectUrl: false })
      }
    }
    reader.onerror = () => {
      console.warn('[ChartDesk] Failed to read uploaded video file:', file.name)
    }
    reader.readAsDataURL(file)
  } else {
    const objectUrl = URL.createObjectURL(file)
    onLoaded(objectUrl, { name: file.name, size: file.size, isObjectUrl: true })
  }
  input.value = ''
}
