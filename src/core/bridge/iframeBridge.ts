/**
 * Lightweight postMessage bridge registry connecting ChartDesk host components
 * (e.g. Chart Events, Global Variables) with mounted IframeControlView instances.
 */

export interface IframeBridgeEnvelope {
  channel: string
  source: 'chart-desk'
  type: string
  payload: unknown
  timestamp: number
}

type IframeSender = (type: string, payload: unknown) => void

const registry = new Map<string, IframeSender>()

export function registerIframeBridgeSender(elementId: string, sender: IframeSender): () => void {
  registry.set(elementId, sender)
  return () => {
    if (registry.get(elementId) === sender) {
      registry.delete(elementId)
    }
  }
}

/**
 * Sends a structured bridge message to a specific iframe element by ID,
 * or broadcasts to all mounted iframes when `targetElementId` is `'*'`.
 */
export function dispatchIframeBridgeMessage(
  targetElementId: string,
  payload: unknown,
  type = 'HOST_EVENT'
): boolean {
  if (targetElementId === '*') {
    let sent = false
    for (const sender of registry.values()) {
      sender(type, payload)
      sent = true
    }
    return sent
  }
  const sender = registry.get(targetElementId)
  if (!sender) return false
  sender(type, payload)
  return true
}
