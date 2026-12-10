import { describe, expect, it } from "vitest"
import { extractVolume, getAbbr, nextSkuCodeInfo, SKU_PALETTE } from "@/features/admin/lib/sku-meta"
import { INITIAL_SKUS } from "@/mock-data/admin/seed"

describe("sku-meta helpers", () => {
  it("computes 2-character abbreviations for empty, single-word, and multi-word names", () => {
    expect(getAbbr("")).toBe("SK")
    expect(getAbbr("Sting")).toBe("ST")
    expect(getAbbr("Red Bull 250ml")).toBe("RB")
    expect(getAbbr("  Number   1 330ml ")).toBe("N1")
  })

  it("extracts volume with supported units or falls back to 330ml", () => {
    expect(extractVolume("Red Bull 250ml")).toBe("250ml")
    expect(extractVolume("Coca Cola 1.5l")).toBe("5l")
    expect(extractVolume("Nước suối 500 ml")).toBe("500ml")
    expect(extractVolume("Snack Khoai Tây 90g")).toBe("90g")
    expect(extractVolume("Gạo ST25 5 kg")).toBe("5kg")
    expect(extractVolume("Bánh quy bơ")).toBe("330ml")
  })

  it("computes next SP-XXX code and exposes palette", () => {
    expect(SKU_PALETTE).toHaveLength(5)
    expect(nextSkuCodeInfo(INITIAL_SKUS)).toEqual({ code: "SP-017", num: 17 })
    expect(nextSkuCodeInfo([])).toEqual({ code: "SP-001", num: 1 })
  })
})
