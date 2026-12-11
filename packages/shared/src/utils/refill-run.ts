import type { SlotStatus, StaffShelfCell } from "../types"
import { sortShelfIds } from "./shift-shelves"

const REFILL_STATUSES = new Set<SlotStatus>(["low", "empty", "wrong"])

export interface RefillPickLocation {
  shelf: string
  pos: string
  facing: string
  facingLabel: string
  neededCount: number
  status: SlotStatus
}

export interface RefillPickRow {
  sku: string
  skuColor: string
  facingLabel: string
  totalNeeded: number
  locations: RefillPickLocation[]
}

export interface RefillShelfRow {
  shelf: string
  cells: StaffShelfCell[]
  count: number
  totalCells: number
}

export interface RefillShelfLocation {
  shelf: string
  needed: number
}

export interface RefillRun {
  pickRows: RefillPickRow[]
  shelfRows: RefillShelfRow[]
  shelfIds: string[]
  totalCells: number
  capturedCount: number
  shelfCount: number
}

export interface BuildRefillRunInput {
  cellsByShelf: Readonly<Record<string, readonly StaffShelfCell[]>>
  shelfIds: readonly string[]
  capturedShelves: Readonly<Record<string, boolean>>
  isCellResolved?: (shelf: string, pos: string) => boolean
}

/**
 * Gộp location theo kệ cho phần hiển thị "Hàng cần lấy".
 * Không dùng ở `buildRefillRun`/`shelfRows`: màn Lượt châm tick theo từng ô.
 */
export function groupLocationsByShelf(
  locations: readonly RefillPickLocation[],
): RefillShelfLocation[] {
  const byShelf = new Map<string, number>()
  for (const loc of locations) {
    byShelf.set(loc.shelf, (byShelf.get(loc.shelf) ?? 0) + loc.neededCount)
  }
  return Array.from(byShelf, ([shelf, needed]) => ({ shelf, needed }))
}

export function computeNeededCount(facing: string, status: SlotStatus): number {
  const parts = facing.split("/")
  if (parts.length !== 2) return 0
  const current = Number.parseInt(parts[0]?.trim() ?? "", 10)
  const full = Number.parseInt(parts[1]?.trim() ?? "", 10)
  if (Number.isNaN(current) || Number.isNaN(full) || full <= 0) return 0
  if (status === "wrong") return full
  return Math.max(0, full - current)
}

export function formatFacingLabel(facing: string): string {
  const trimmed = facing.trim()
  if (!trimmed || trimmed === "—") return "—"
  if (/\d/.test(trimmed) && !trimmed.toLowerCase().includes("mặt kệ")) {
    return `${trimmed} mặt kệ`
  }
  return trimmed
}

export function buildRefillRun({
  cellsByShelf,
  shelfIds,
  capturedShelves,
  isCellResolved,
}: BuildRefillRunInput): RefillRun {
  const uniqueShiftShelves = sortShelfIds(Array.from(new Set(shelfIds.filter(Boolean))))
  const capturedShiftShelves = uniqueShiftShelves.filter((id) => Boolean(capturedShelves[id]))

  const pickMap = new Map<string, { skuColor: string; locations: RefillPickLocation[] }>()
  const shelfRows: RefillShelfRow[] = []
  let totalCells = 0

  for (const shelf of capturedShiftShelves) {
    const allCells = cellsByShelf[shelf] ?? []
    const refillCells = allCells.filter(
      (cell) => REFILL_STATUSES.has(cell.status) && !isCellResolved?.(shelf, cell.pos),
    )

    if (refillCells.length === 0) continue

    totalCells += refillCells.length
    shelfRows.push({
      shelf,
      cells: refillCells.map((c) => ({ ...c })),
      count: refillCells.length,
      totalCells: allCells.length,
    })

    for (const cell of refillCells) {
      const facingLabel = formatFacingLabel(cell.facing)
      const neededCount = computeNeededCount(cell.facing, cell.status)
      const loc: RefillPickLocation = {
        shelf,
        pos: cell.pos,
        facing: cell.facing,
        facingLabel,
        neededCount,
        status: cell.status,
      }
      const existing = pickMap.get(cell.sku)
      if (existing) {
        existing.locations.push(loc)
      } else {
        pickMap.set(cell.sku, {
          skuColor: cell.skuColor,
          locations: [loc],
        })
      }
    }
  }

  const pickRows: RefillPickRow[] = Array.from(pickMap.entries())
    .sort(([a], [b]) => a.localeCompare(b, "vi"))
    .map(([sku, group]) => {
      const uniqueFacings = Array.from(
        new Set(group.locations.map((l) => l.facingLabel).filter((f) => f !== "—")),
      )
      const totalNeeded = group.locations.reduce((sum, l) => sum + l.neededCount, 0)
      return {
        sku,
        skuColor: group.skuColor,
        facingLabel: uniqueFacings.length > 0 ? uniqueFacings.join(", ") : "—",
        totalNeeded,
        locations: group.locations,
      }
    })

  return {
    pickRows,
    shelfRows,
    shelfIds: uniqueShiftShelves,
    totalCells,
    capturedCount: capturedShiftShelves.length,
    shelfCount: uniqueShiftShelves.length,
  }
}
