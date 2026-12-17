/**
 * Reads an image `<input type="file">` selection as a Data URL with type validation
 * and automatic input reset so the same file can be re-selected.
 */
export function readImageFileAsDataUrl(
  event: Event,
  onLoaded: (dataUrl: string) => void
): void {
  const input = event.target as HTMLInputElement | null
  const file = input?.files?.[0]
  if (!input || !file) return

  if (file.type && !file.type.startsWith('image/')) {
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
