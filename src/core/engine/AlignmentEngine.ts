import type {
  AlignDirection,
  DistributeDirection,
  MatchSizeDirection
} from '../types/schema'
import type { AnyElementInstance } from './CanvasModel'

export class AlignmentEngine {
  /**
   * Aligns one or more elements relative to the Canvas boundaries.
   */
  public alignToCanvas(
    elements: AnyElementInstance[],
    direction: AlignDirection,
    canvasWidth: number,
    canvasHeight: number
  ): void {
    for (const el of elements) {
      if (el.frame.locked) continue
      switch (direction) {
        case 'left':
          el.setPosition(0, el.frame.y)
          break
        case 'center-horizontal':
          el.setPosition(el.frame.x, (canvasHeight - el.frame.height) / 2)
          break
        case 'right':
          el.setPosition(canvasWidth - el.frame.width, el.frame.y)
          break
        case 'top':
          el.setPosition(el.frame.x, 0)
          break
        case 'center-vertical':
          el.setPosition((canvasWidth - el.frame.width) / 2, el.frame.y)
          break
        case 'bottom':
          el.setPosition(el.frame.x, canvasHeight - el.frame.height)
          break
      }
    }
  }

  /**
   * Aligns multiple selected elements relative to their shared bounding box.
   */
  public alignElements(elements: AnyElementInstance[], direction: AlignDirection): void {
    const unlocked = elements.filter((e) => !e.frame.locked)
    if (unlocked.length < 2) return

    const minX = Math.min(...unlocked.map((e) => e.frame.x))
    const maxX = Math.max(...unlocked.map((e) => e.frame.x + e.frame.width))
    const minY = Math.min(...unlocked.map((e) => e.frame.y))
    const maxY = Math.max(...unlocked.map((e) => e.frame.y + e.frame.height))
    const centerX = (minX + maxX) / 2
    const centerY = (minY + maxY) / 2

    for (const el of unlocked) {
      switch (direction) {
        case 'left':
          el.setPosition(minX, el.frame.y)
          break
        case 'center-horizontal':
          el.setPosition(el.frame.x, centerY - el.frame.height / 2)
          break
        case 'right':
          el.setPosition(maxX - el.frame.width, el.frame.y)
          break
        case 'top':
          el.setPosition(el.frame.x, minY)
          break
        case 'center-vertical':
          el.setPosition(centerX - el.frame.width / 2, el.frame.y)
          break
        case 'bottom':
          el.setPosition(el.frame.x, maxY - el.frame.height)
          break
      }
    }
  }

  /**
   * Distributes 3 or more elements with equal spacing along horizontal or vertical axis.
   * For 2 elements, aligns their gap evenly across their span.
   */
  public distributeElements(
    elements: AnyElementInstance[],
    direction: DistributeDirection
  ): void {
    const unlocked = elements.filter((e) => !e.frame.locked)
    if (unlocked.length < 3) return

    if (direction === 'horizontal') {
      const sorted = [...unlocked].sort((a, b) => a.frame.x - b.frame.x)
      const minX = sorted[0].frame.x
      const maxRight = Math.max(...sorted.map((e) => e.frame.x + e.frame.width))
      const totalWidth = sorted.reduce((acc, el) => acc + el.frame.width, 0)
      const gap = (maxRight - minX - totalWidth) / (sorted.length - 1)

      let cursor = minX
      for (const el of sorted) {
        el.setPosition(cursor, el.frame.y)
        cursor += el.frame.width + gap
      }
    } else {
      const sorted = [...unlocked].sort((a, b) => a.frame.y - b.frame.y)
      const minY = sorted[0].frame.y
      const maxBottom = Math.max(...sorted.map((e) => e.frame.y + e.frame.height))
      const totalHeight = sorted.reduce((acc, el) => acc + el.frame.height, 0)
      const gap = (maxBottom - minY - totalHeight) / (sorted.length - 1)

      let cursor = minY
      for (const el of sorted) {
        el.setPosition(el.frame.x, cursor)
        cursor += el.frame.height + gap
      }
    }
  }

  /**
   * Matches width, height, or both of all selected elements to the first selected element.
   */
  public matchSize(elements: AnyElementInstance[], direction: MatchSizeDirection): void {
    if (elements.length < 2) return
    const reference = elements[0]
    for (let i = 1; i < elements.length; i++) {
      const el = elements[i]
      if (el.frame.locked) continue
      if (direction === 'width') {
        el.setSize(reference.frame.width, el.frame.height)
      } else if (direction === 'height') {
        el.setSize(el.frame.width, reference.frame.height)
      } else {
        el.setSize(reference.frame.width, reference.frame.height)
      }
    }
  }
}
