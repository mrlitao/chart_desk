import type {
  AlignDirection,
  DistributeDirection,
  MatchSizeDirection
} from '../types/schema'
import type { AnyElementInstance } from './CanvasModel'
import { pxDeltaToUnit, resolveElementUnitPx } from '../../utils/unit'

export interface UnitResolveContext {
  canvasWidthPx: number
  canvasHeightPx: number
  viewportWidthPx: number
  viewportHeightPx: number
}

interface ElementFramePx {
  x: number
  y: number
  width: number
  height: number
}

export class AlignmentEngine {
  private roundUnitValue(val: number): number {
    return Math.round(val * 100) / 100
  }

  private getFramePx(el: AnyElementInstance, ctx: UnitResolveContext): ElementFramePx {
    return {
      x: resolveElementUnitPx(
        el.frame.x,
        el.frame.xUnit,
        ctx.canvasWidthPx,
        ctx.viewportWidthPx,
        ctx.viewportHeightPx
      ),
      y: resolveElementUnitPx(
        el.frame.y,
        el.frame.yUnit,
        ctx.canvasHeightPx,
        ctx.viewportWidthPx,
        ctx.viewportHeightPx
      ),
      width: resolveElementUnitPx(
        el.frame.width,
        el.frame.widthUnit,
        ctx.canvasWidthPx,
        ctx.viewportWidthPx,
        ctx.viewportHeightPx
      ),
      height: resolveElementUnitPx(
        el.frame.height,
        el.frame.heightUnit,
        ctx.canvasHeightPx,
        ctx.viewportWidthPx,
        ctx.viewportHeightPx
      )
    }
  }

  private pxToElementX(px: number, el: AnyElementInstance, ctx: UnitResolveContext): number {
    return this.roundUnitValue(
      pxDeltaToUnit(px, el.frame.xUnit, ctx.canvasWidthPx, ctx.viewportWidthPx, ctx.viewportHeightPx)
    )
  }

  private pxToElementY(px: number, el: AnyElementInstance, ctx: UnitResolveContext): number {
    return this.roundUnitValue(
      pxDeltaToUnit(px, el.frame.yUnit, ctx.canvasHeightPx, ctx.viewportWidthPx, ctx.viewportHeightPx)
    )
  }

  private pxToElementWidth(px: number, el: AnyElementInstance, ctx: UnitResolveContext): number {
    return this.roundUnitValue(
      pxDeltaToUnit(
        px,
        el.frame.widthUnit,
        ctx.canvasWidthPx,
        ctx.viewportWidthPx,
        ctx.viewportHeightPx
      )
    )
  }

  private pxToElementHeight(px: number, el: AnyElementInstance, ctx: UnitResolveContext): number {
    return this.roundUnitValue(
      pxDeltaToUnit(
        px,
        el.frame.heightUnit,
        ctx.canvasHeightPx,
        ctx.viewportWidthPx,
        ctx.viewportHeightPx
      )
    )
  }

  /**
   * Aligns one or more elements relative to the Canvas boundaries (in resolved canvas pixels).
   */
  public alignToCanvas(
    elements: AnyElementInstance[],
    direction: AlignDirection,
    ctx: UnitResolveContext
  ): void {
    for (const el of elements) {
      if (el.frame.locked) continue
      const f = this.getFramePx(el, ctx)
      switch (direction) {
        case 'left':
          el.setPosition(0, el.frame.y)
          break
        case 'center-horizontal':
          el.setPosition(this.pxToElementX((ctx.canvasWidthPx - f.width) / 2, el, ctx), el.frame.y)
          break
        case 'right':
          el.setPosition(this.pxToElementX(ctx.canvasWidthPx - f.width, el, ctx), el.frame.y)
          break
        case 'top':
          el.setPosition(el.frame.x, 0)
          break
        case 'center-vertical':
          el.setPosition(el.frame.x, this.pxToElementY((ctx.canvasHeightPx - f.height) / 2, el, ctx))
          break
        case 'bottom':
          el.setPosition(el.frame.x, this.pxToElementY(ctx.canvasHeightPx - f.height, el, ctx))
          break
      }
    }
  }

  /**
   * Aligns multiple selected elements relative to their shared bounding box (in resolved pixels).
   */
  public alignElements(
    elements: AnyElementInstance[],
    direction: AlignDirection,
    ctx: UnitResolveContext
  ): void {
    const unlocked = elements.filter((e) => !e.frame.locked)
    if (unlocked.length < 2) return

    const frames = new Map<string, ElementFramePx>()
    for (const el of unlocked) {
      frames.set(el.id, this.getFramePx(el, ctx))
    }

    const minX = Math.min(...unlocked.map((e) => frames.get(e.id)!.x))
    const maxX = Math.max(...unlocked.map((e) => frames.get(e.id)!.x + frames.get(e.id)!.width))
    const minY = Math.min(...unlocked.map((e) => frames.get(e.id)!.y))
    const maxY = Math.max(...unlocked.map((e) => frames.get(e.id)!.y + frames.get(e.id)!.height))
    const centerX = (minX + maxX) / 2
    const centerY = (minY + maxY) / 2

    for (const el of unlocked) {
      const f = frames.get(el.id)!
      switch (direction) {
        case 'left':
          el.setPosition(this.pxToElementX(minX, el, ctx), el.frame.y)
          break
        case 'center-horizontal':
          el.setPosition(this.pxToElementX(centerX - f.width / 2, el, ctx), el.frame.y)
          break
        case 'right':
          el.setPosition(this.pxToElementX(maxX - f.width, el, ctx), el.frame.y)
          break
        case 'top':
          el.setPosition(el.frame.x, this.pxToElementY(minY, el, ctx))
          break
        case 'center-vertical':
          el.setPosition(el.frame.x, this.pxToElementY(centerY - f.height / 2, el, ctx))
          break
        case 'bottom':
          el.setPosition(el.frame.x, this.pxToElementY(maxY - f.height, el, ctx))
          break
      }
    }
  }

  /**
   * Distributes 3 or more elements with equal spacing along horizontal or vertical axis (in resolved pixels).
   */
  public distributeElements(
    elements: AnyElementInstance[],
    direction: DistributeDirection,
    ctx: UnitResolveContext
  ): void {
    const unlocked = elements.filter((e) => !e.frame.locked)
    if (unlocked.length < 3) return

    const frames = new Map<string, ElementFramePx>()
    for (const el of unlocked) {
      frames.set(el.id, this.getFramePx(el, ctx))
    }

    if (direction === 'horizontal') {
      const sorted = [...unlocked].sort((a, b) => frames.get(a.id)!.x - frames.get(b.id)!.x)
      const minX = frames.get(sorted[0].id)!.x
      const maxRight = Math.max(
        ...sorted.map((e) => frames.get(e.id)!.x + frames.get(e.id)!.width)
      )
      const totalWidth = sorted.reduce((acc, el) => acc + frames.get(el.id)!.width, 0)
      const gap = (maxRight - minX - totalWidth) / (sorted.length - 1)

      let cursor = minX
      for (const el of sorted) {
        el.setPosition(this.pxToElementX(cursor, el, ctx), el.frame.y)
        cursor += frames.get(el.id)!.width + gap
      }
    } else {
      const sorted = [...unlocked].sort((a, b) => frames.get(a.id)!.y - frames.get(b.id)!.y)
      const minY = frames.get(sorted[0].id)!.y
      const maxBottom = Math.max(
        ...sorted.map((e) => frames.get(e.id)!.y + frames.get(e.id)!.height)
      )
      const totalHeight = sorted.reduce((acc, el) => acc + frames.get(el.id)!.height, 0)
      const gap = (maxBottom - minY - totalHeight) / (sorted.length - 1)

      let cursor = minY
      for (const el of sorted) {
        el.setPosition(el.frame.x, this.pxToElementY(cursor, el, ctx))
        cursor += frames.get(el.id)!.height + gap
      }
    }
  }

  /**
   * Matches width, height, or both of all selected elements to the first selected element (in resolved pixels).
   */
  public matchSize(
    elements: AnyElementInstance[],
    direction: MatchSizeDirection,
    ctx: UnitResolveContext
  ): void {
    if (elements.length < 2) return
    const reference = elements[0]
    const refPx = this.getFramePx(reference, ctx)
    for (let i = 1; i < elements.length; i++) {
      const el = elements[i]
      if (el.frame.locked) continue
      const targetWidth =
        direction === 'width' || direction === 'both'
          ? this.pxToElementWidth(refPx.width, el, ctx)
          : el.frame.width
      const targetHeight =
        direction === 'height' || direction === 'both'
          ? this.pxToElementHeight(refPx.height, el, ctx)
          : el.frame.height
      el.setSize(targetWidth, targetHeight)
    }
  }
}
