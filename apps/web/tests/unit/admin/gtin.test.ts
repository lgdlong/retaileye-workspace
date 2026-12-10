import { describe, expect, it } from "vitest"
import { isValidGtin, makeEan13, nextBarcode } from "@/features/admin/lib/gtin"
import { INITIAL_SKUS } from "@/mock-data/admin/seed"

describe("gtin helpers", () => {
  it("validates GTIN-8, GTIN-12, GTIN-13, and GTIN-14 check digits", () => {
    expect(isValidGtin("96385074")).toBe(true) // GTIN-8
    expect(isValidGtin("036000291452")).toBe(true) // GTIN-12
    expect(isValidGtin("8938503000017")).toBe(true) // GTIN-13
    expect(isValidGtin("10012345678902")).toBe(true) // GTIN-14
  })

  it("rejects invalid lengths, non-digits, and bad check digits", () => {
    expect(isValidGtin("8938503000018")).toBe(false)
    expect(isValidGtin("1234567")).toBe(false)
    expect(isValidGtin("893850300001a")).toBe(false)
    expect(isValidGtin("")).toBe(false)
  })

  it("validates all seed SKU barcodes", () => {
    for (const sku of INITIAL_SKUS) {
      expect(isValidGtin(sku.barcode)).toBe(true)
    }
  })

  it("generates valid EAN-13 from 12-digit body and increments nextBarcode", () => {
    const generated = makeEan13("893850300005")
    expect(generated).toHaveLength(13)
    expect(isValidGtin(generated)).toBe(true)

    const next = nextBarcode(INITIAL_SKUS)
    expect(next).toBe(makeEan13("893850300022"))
    expect(isValidGtin(next)).toBe(true)
  })
})
