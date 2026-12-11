import { describe, expect, it } from "bun:test"
import type { StaffShelfCell } from "../types"
import { buildRefillRun, groupLocationsByShelf } from "./refill-run"

function makeCell(overrides: Partial<StaffShelfCell> = {}): StaffShelfCell {
  return {
    pos: "A1",
    row: 0,
    col: 0,
    sku: "Nước suối 500ml",
    facing: "0/4",
    status: "empty",
    conf: 85,
    skuColor: "#3F80EA",
    ...overrides,
  }
}

describe("buildRefillRun", () => {
  it("returns empty run when no shelves are captured", () => {
    const run = buildRefillRun({
      cellsByShelf: {
        "Kệ 1": [makeCell()],
      },
      shelfIds: ["Kệ 1"],
      capturedShelves: {},
    })

    expect(run.pickRows).toEqual([])
    expect(run.shelfRows).toEqual([])
    expect(run.totalCells).toBe(0)
    expect(run.capturedCount).toBe(0)
    expect(run.shelfCount).toBe(1)
  })

  it("excludes uncaptured shelves and non-refill statuses", () => {
    const run = buildRefillRun({
      cellsByShelf: {
        "Kệ 1": [
          makeCell({ pos: "A1", status: "empty", facing: "0/4" }),
          makeCell({ pos: "A2", status: "ok", facing: "4/4" }),
          makeCell({ pos: "A3", status: "unchecked", facing: "—" }),
        ],
        "Kệ 2": [makeCell({ pos: "B1", status: "empty", facing: "0/4" })],
      },
      shelfIds: ["Kệ 1", "Kệ 2"],
      capturedShelves: { "Kệ 1": true, "Kệ 2": false },
    })

    expect(run.capturedCount).toBe(1)
    expect(run.totalCells).toBe(1)
    expect(run.shelfRows).toHaveLength(1)
    expect(run.shelfRows[0]?.shelf).toBe("Kệ 1")
    expect(run.shelfRows[0]?.totalCells).toBe(3)
  })

  it("sorts shelves naturally (Kệ 2 before Kệ 10) and groups duplicate SKUs", () => {
    const run = buildRefillRun({
      cellsByShelf: {
        "Kệ 10": [makeCell({ pos: "B2", sku: "Trà xanh 0 độ", status: "low", facing: "1/4" })],
        "Kệ 2": [
          makeCell({ pos: "A1", sku: "Trà xanh 0 độ", status: "empty", facing: "0/4" }),
          makeCell({ pos: "A2", sku: "Bánh Oreo", status: "wrong", facing: "1/3" }),
        ],
      },
      shelfIds: ["Kệ 10", "Kệ 2"],
      capturedShelves: { "Kệ 10": true, "Kệ 2": true },
    })

    expect(run.shelfRows.map((r) => r.shelf)).toEqual(["Kệ 2", "Kệ 10"])
    expect(run.totalCells).toBe(3)

    const teaRow = run.pickRows.find((r) => r.sku === "Trà xanh 0 độ")
    expect(teaRow).toBeDefined()
    expect(teaRow?.totalNeeded).toBe(7)
    expect(teaRow?.locations).toHaveLength(2)
    expect(teaRow?.locations[0]).toMatchObject({
      shelf: "Kệ 2",
      pos: "A1",
      facing: "0/4",
      neededCount: 4,
    })
    expect(teaRow?.locations[1]).toMatchObject({
      shelf: "Kệ 10",
      pos: "B2",
      facing: "1/4",
      neededCount: 3,
    })
    expect(teaRow?.facingLabel).toBe("0/4 mặt kệ, 1/4 mặt kệ")
  })

  it("groups display locations by shelf and sums needed counts", () => {
    const run = buildRefillRun({
      cellsByShelf: {
        "Kệ 2": [
          makeCell({ pos: "A1", status: "low", facing: "1/4" }),
          makeCell({ pos: "A2", status: "low", facing: "2/4" }),
        ],
      },
      shelfIds: ["Kệ 1", "Kệ 2"],
      capturedShelves: { "Kệ 2": true },
    })

    const row = run.pickRows[0]
    expect(row?.locations).toHaveLength(2)
    expect(groupLocationsByShelf(row?.locations ?? [])).toEqual([{ shelf: "Kệ 2", needed: 5 }])
  })

  it("excludes resolved cells via isCellResolved", () => {
    const run = buildRefillRun({
      cellsByShelf: {
        "Kệ 1": [
          makeCell({ pos: "A1", status: "empty" }),
          makeCell({ pos: "A2", status: "low", facing: "1/4" }),
        ],
      },
      shelfIds: ["Kệ 1"],
      capturedShelves: { "Kệ 1": true },
      isCellResolved: (shelf, pos) => shelf === "Kệ 1" && pos === "A1",
    })

    expect(run.totalCells).toBe(1)
    expect(run.shelfRows[0]?.cells.map((c) => c.pos)).toEqual(["A2"])
  })
})
