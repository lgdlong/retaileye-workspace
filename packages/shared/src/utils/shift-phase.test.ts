import { describe, expect, it } from "bun:test"
import type { RefillPickRow } from "./refill-run"
import {
  deriveShiftPhase,
  formatShiftProgress,
  isPickedComplete,
  nextUncapturedShelf,
} from "./shift-phase"

function makeRow(sku: string): RefillPickRow {
  return { sku, skuColor: "#3F80EA", facingLabel: "0/4 mặt kệ", totalNeeded: 4, locations: [] }
}

describe("deriveShiftPhase", () => {
  it("returns clean when there is no shift", () => {
    expect(deriveShiftPhase({ capturedCount: 0, shelfCount: 0, totalCells: 0 })).toBe("clean")
  })

  it("returns capturing when no shelf is captured", () => {
    expect(deriveShiftPhase({ capturedCount: 0, shelfCount: 5, totalCells: 7 })).toBe("capturing")
  })

  it("returns capturing when only part of the shift is captured", () => {
    expect(deriveShiftPhase({ capturedCount: 2, shelfCount: 5, totalCells: 7 })).toBe("capturing")
  })

  it("returns picking when every shelf is captured and cells remain", () => {
    expect(deriveShiftPhase({ capturedCount: 5, shelfCount: 5, totalCells: 7 })).toBe("picking")
  })

  it("returns clean when every shelf is captured and nothing remains", () => {
    expect(deriveShiftPhase({ capturedCount: 5, shelfCount: 5, totalCells: 0 })).toBe("clean")
  })
})

describe("nextUncapturedShelf", () => {
  it("picks the first shelf in natural order", () => {
    expect(nextUncapturedShelf(["Kệ 10", "Kệ 2", "Kệ 3"], {})).toBe("Kệ 2")
  })

  it("skips captured shelves", () => {
    expect(nextUncapturedShelf(["Kệ 1", "Kệ 2"], { "Kệ 1": true })).toBe("Kệ 2")
  })

  it("returns null when every shelf is captured", () => {
    expect(nextUncapturedShelf(["Kệ 1"], { "Kệ 1": true })).toBeNull()
  })
})

describe("isPickedComplete", () => {
  it("is true when every row is picked", () => {
    expect(isPickedComplete([makeRow("A"), makeRow("B")], { A: true, B: true })).toBe(true)
  })

  it("is false when a row is missing", () => {
    expect(isPickedComplete([makeRow("A"), makeRow("B")], { A: true })).toBe(false)
  })

  it("is false when there are no rows", () => {
    expect(isPickedComplete([], {})).toBe(false)
  })
})

describe("formatShiftProgress", () => {
  it("formats captured over total", () => {
    expect(formatShiftProgress({ capturedCount: 2, shelfCount: 5, totalCells: 0 })).toBe("2/5 kệ")
  })

  it("is empty without a shift", () => {
    expect(formatShiftProgress({ capturedCount: 0, shelfCount: 0, totalCells: 0 })).toBe("")
  })
})
