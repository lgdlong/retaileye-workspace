import { describe, expect, it } from "bun:test"
import { naturalShelfCompare, parseShelfIds, sortShelfIds } from "./shift-shelves"

describe("shift-shelves", () => {
  it("returns empty array for empty or whitespace string", () => {
    expect(parseShelfIds("")).toEqual([])
    expect(parseShelfIds("   ,  ")).toEqual([])
  })

  it("parses single shelf id", () => {
    expect(parseShelfIds("Kệ 3")).toEqual(["Kệ 3"])
    expect(parseShelfIds("3")).toEqual(["Kệ 3"])
  })

  it("parses multiple shelf ids and normalizes numbers", () => {
    expect(parseShelfIds("Kệ 1, 2, 3")).toEqual(["Kệ 1", "Kệ 2", "Kệ 3"])
    expect(parseShelfIds("Kệ 10, Kệ 2, 1")).toEqual(["Kệ 10", "Kệ 2", "Kệ 1"])
  })

  it("deduplicates repeated shelf ids preserving order", () => {
    expect(parseShelfIds("Kệ 2, 2, Kệ 1")).toEqual(["Kệ 2", "Kệ 1"])
  })

  it("sorts shelves naturally so Kệ 2 comes before Kệ 10", () => {
    expect(naturalShelfCompare("Kệ 2", "Kệ 10")).toBeLessThan(0)
    expect(sortShelfIds(["Kệ 10", "Kệ 2", "Kệ 1", "Kệ 20"])).toEqual([
      "Kệ 1",
      "Kệ 2",
      "Kệ 10",
      "Kệ 20",
    ])
  })
})
