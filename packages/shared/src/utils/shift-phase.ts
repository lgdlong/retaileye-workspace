import type { RefillPickRow, RefillRun } from "./refill-run"
import { sortShelfIds } from "./shift-shelves"

export type ShiftRefillPhase = "capturing" | "picking" | "clean"

export type RefillPhaseInput = Pick<RefillRun, "capturedCount" | "shelfCount" | "totalCells">

export function deriveShiftPhase({
  capturedCount,
  shelfCount,
  totalCells,
}: RefillPhaseInput): ShiftRefillPhase {
  if (shelfCount <= 0) return "clean"
  if (capturedCount < shelfCount) return "capturing"
  if (totalCells > 0) return "picking"
  return "clean"
}

export function nextUncapturedShelf(
  shelfIds: readonly string[],
  capturedShelves: Readonly<Record<string, boolean>>,
): string | null {
  return sortShelfIds(shelfIds).find((id) => !capturedShelves[id]) ?? null
}

export function isPickedComplete(
  pickRows: readonly RefillPickRow[],
  picked: Readonly<Record<string, boolean>>,
): boolean {
  return pickRows.length > 0 && pickRows.every((row) => Boolean(picked[row.sku]))
}

export function formatShiftProgress({ capturedCount, shelfCount }: RefillPhaseInput): string {
  return shelfCount > 0 ? `${capturedCount}/${shelfCount} kệ` : ""
}
