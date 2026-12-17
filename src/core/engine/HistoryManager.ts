import type { ChartDeskSchema } from '../types/schema'
import { clampNumber } from '../../utils/unit'

/**
 * Snapshot based undo/redo history. Stores serialized schema strings and
 * de-duplicates consecutive identical states (drag / typing bursts are
 * coalesced by `commit` throttle in the caller).
 */
export class HistoryManager {
  private stack: string[] = []
  private index = -1
  private readonly limit: number
  public version = 0

  constructor(limit = 100) {
    this.limit = Math.floor(clampNumber(limit, 1, 500, 100))
  }

  public reset(schema: ChartDeskSchema): void {
    this.stack = [HistoryManager.snapshot(schema)]
    this.index = 0
    this.version++
  }

  public static snapshot(schema: ChartDeskSchema): string {
    // updatedAt changes on every serialize call; strip it so equal states compare equal.
    return JSON.stringify({ ...schema, updatedAt: '' })
  }

  public commit(schema: ChartDeskSchema): boolean {
    const snap = HistoryManager.snapshot(schema)
    if (this.index >= 0 && this.stack[this.index] === snap) return false
    this.stack = this.stack.slice(0, this.index + 1)
    this.stack.push(snap)
    if (this.stack.length > this.limit) this.stack.shift()
    this.index = this.stack.length - 1
    this.version++
    return true
  }

  public get canUndo(): boolean {
    return this.index > 0
  }

  public get canRedo(): boolean {
    return this.index >= 0 && this.index < this.stack.length - 1
  }

  public undo(): ChartDeskSchema | null {
    if (!this.canUndo) return null
    this.index--
    this.version++
    return JSON.parse(this.stack[this.index]) as ChartDeskSchema
  }

  public redo(): ChartDeskSchema | null {
    if (!this.canRedo) return null
    this.index++
    this.version++
    return JSON.parse(this.stack[this.index]) as ChartDeskSchema
  }
}
