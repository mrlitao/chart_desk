import type { SelectionStateType } from '../types/schema'

export type { SelectionStateType }

export class SelectionManager {
  public selectedIds: string[] = []

  public get selectionType(): SelectionStateType {
    if (this.selectedIds.length === 0) return 'canvas'
    if (this.selectedIds.length === 1) return 'single'
    return 'multi'
  }

  public isSelected(id: string): boolean {
    return this.selectedIds.includes(id)
  }

  public selectCanvas(): void {
    this.selectedIds = []
  }

  public selectSingle(id: string): void {
    this.selectedIds = id ? [id] : []
  }

  public toggleSelection(id: string): void {
    if (!id) return
    if (this.selectedIds.includes(id)) {
      this.selectedIds = this.selectedIds.filter((item) => item !== id)
    } else {
      this.selectedIds = [...this.selectedIds, id]
    }
  }

  public selectMultiple(ids: string[]): void {
    this.selectedIds = Array.from(new Set(ids.filter(Boolean)))
  }

  public removeId(id: string): void {
    if (this.selectedIds.includes(id)) {
      this.selectedIds = this.selectedIds.filter((item) => item !== id)
    }
  }
}
