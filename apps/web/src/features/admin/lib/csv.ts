import type { Sku } from "@retaileye/shared"
import { isValidGtin } from "./gtin"

export interface SkuCsvRow {
  readonly code: string
  readonly barcode: string
  readonly name: string
  readonly group: string
  readonly volume: string
}

/** Parse CSV text (`code,barcode,name,group,volume`) and skip invalid or duplicate rows. */
export function parseSkuCsv(
  text: string,
  existingSkus: readonly Sku[] = [],
): { rows: SkuCsvRow[]; skipped: number } {
  const lines = String(text)
    .split(/\r?\n/)
    .filter((line) => line.trim())

  if (lines.length > 0 && lines[0]!.toLowerCase().includes("barcode")) {
    lines.shift()
  }

  const seenCodes = new Set(existingSkus.map((sku) => sku.code))
  const seenBarcodes = new Set(existingSkus.map((sku) => sku.barcode))
  const rows: SkuCsvRow[] = []
  let skipped = 0

  for (const line of lines) {
    const cells = line.split(",").map((cell) => cell.trim().replace(/^"|"$/g, ""))
    const code = cells[0] ?? ""
    const barcode = cells[1] ?? ""
    const name = cells[2] ?? ""
    const group = cells[3] ?? ""
    const volume = cells[4] ?? ""

    if (!name || !group || !isValidGtin(barcode)) {
      skipped++
      continue
    }
    if (code && seenCodes.has(code)) {
      skipped++
      continue
    }
    if (seenBarcodes.has(barcode)) {
      skipped++
      continue
    }

    if (code) seenCodes.add(code)
    seenBarcodes.add(barcode)
    rows.push({ code, barcode, name, group, volume })
  }

  return { rows, skipped }
}
