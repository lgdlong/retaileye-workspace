import { describe, expect, it } from "vitest"
import { parseSkuCsv } from "@/features/admin/lib/csv"
import { INITIAL_SKUS } from "@/mocks/admin/seed"

describe("parseSkuCsv", () => {
  it("strips header containing barcode and skips invalid or duplicate rows", () => {
    const csv = [
      "code,barcode,name,group,volume",
      "SP-010,8938503000055,Red Bull 250ml,Nước tăng lực,250ml",
      "SP-011,8938503000059,Sai Checksum 250ml,Nước tăng lực,250ml",
      "SP-012,8938503000017,Trùng Barcode,Nước tăng lực,330ml",
      "SP-001,8938503000062,Trùng Mã,Nước tăng lực,330ml",
      ",8938503000079,,Nước tăng lực,330ml",
    ].join("\n")

    const result = parseSkuCsv(csv, INITIAL_SKUS)
    expect(result.rows).toEqual([
      {
        code: "SP-010",
        barcode: "8938503000055",
        name: "Red Bull 250ml",
        group: "Nước tăng lực",
        volume: "250ml",
      },
    ])
    expect(result.skipped).toBe(4)
  })

  it("skips duplicate barcodes within the same CSV batch", () => {
    const csv = [
      "SP-020,8938503000055,First SKU,Nước giải khát,330ml",
      "SP-021,8938503000055,Duplicate In Batch,Nước giải khát,330ml",
    ].join("\n")

    const result = parseSkuCsv(csv, INITIAL_SKUS)
    expect(result.rows).toHaveLength(1)
    expect(result.skipped).toBe(1)
  })
})
