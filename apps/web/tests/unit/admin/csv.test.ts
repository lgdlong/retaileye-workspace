import { describe, expect, it } from "vitest"
import { parseSkuCsv } from "@/features/admin/lib/csv"
import { INITIAL_SKUS } from "@/mock-data/admin/seed"

describe("parseSkuCsv", () => {
  it("strips header containing barcode and skips invalid or duplicate rows", () => {
    const csv = [
      "code,barcode,name,group,volume",
      "SP-101,8938503001014,Red Bull 250ml,Nước tăng lực,250ml",
      "SP-102,8938503001018,Sai Checksum 250ml,Nước tăng lực,250ml",
      "SP-103,8938503000017,Trùng Barcode,Nước tăng lực,330ml",
      "SP-001,8938503000062,Trùng Mã,Nước tăng lực,330ml",
      ",8938503001038,,Nước tăng lực,330ml",
    ].join("\n")

    const result = parseSkuCsv(csv, INITIAL_SKUS)
    expect(result.rows).toEqual([
      {
        code: "SP-101",
        barcode: "8938503001014",
        name: "Red Bull 250ml",
        group: "Nước tăng lực",
        volume: "250ml",
      },
    ])
    expect(result.skipped).toBe(4)
  })

  it("skips duplicate barcodes within the same CSV batch", () => {
    const csv = [
      "SP-120,8938503001052,First SKU,Nước giải khát,330ml",
      "SP-121,8938503001052,Duplicate In Batch,Nước giải khát,330ml",
    ].join("\n")

    const result = parseSkuCsv(csv, INITIAL_SKUS)
    expect(result.rows).toHaveLength(1)
    expect(result.skipped).toBe(1)
  })
})
