import type { Sku } from "@retaileye/shared"

const VALID_GTIN_LENGTHS = new Set([8, 12, 13, 14])
const DEFAULT_BARCODE_BODY = 893850300001

/** Validate GS1 GTIN-8/12/13/14 format and check digit. */
export function isValidGtin(code: string): boolean {
  if (!/^\d+$/.test(code)) return false
  if (!VALID_GTIN_LENGTHS.has(code.length)) return false

  const body = code.slice(0, -1)
  let sum = 0
  for (let i = body.length - 1, weight = 3; i >= 0; i--, weight = weight === 3 ? 1 : 3) {
    sum += Number(body.charAt(i)) * weight
  }
  const expected = String((10 - (sum % 10)) % 10)
  return expected === code.charAt(code.length - 1)
}

/** Compute an EAN-13 code from a 12-digit numeric body. */
export function makeEan13(body12: string): string {
  let sum = 0
  for (let i = 0; i < 12; i++) {
    sum += Number(body12.charAt(i)) * (i % 2 === 0 ? 1 : 3)
  }
  return `${body12}${String((10 - (sum % 10)) % 10)}`
}

/** Generate the next unique EAN-13 barcode based on existing SKUs. */
export function nextBarcode(skus: readonly Sku[]): string {
  let maxBody = 0
  for (const sku of skus) {
    const body = Number.parseInt(String(sku.barcode || "").slice(0, 12), 10)
    if (!Number.isNaN(body) && body > maxBody) {
      maxBody = body
    }
  }
  if (!maxBody || maxBody < DEFAULT_BARCODE_BODY) {
    maxBody = DEFAULT_BARCODE_BODY
  }
  return makeEan13(String(maxBody + 1))
}
