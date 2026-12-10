import type { Sku } from "@retaileye/shared"

export const SKU_PALETTE: readonly string[] = [
  "#3F80EA",
  "#4BBF73",
  "#1F9BCF",
  "#CC8B37",
  "#D9534F",
]

/** Build a 2-letter uppercase abbreviation from a SKU name. */
export function getAbbr(name: string): string {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return "SK"
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]!.charAt(0)}${parts[1]!.charAt(0)}`.toUpperCase()
}

/** Extract volume/weight token (ml, l, g, kg) from a SKU name, defaulting to 330ml. */
export function extractVolume(name: string): string {
  const match = String(name || "").match(/\b\d+\s?(ml|l|g|kg)\b/i)
  return match ? match[0].replace(/\s+/g, "") : "330ml"
}

/** Compute the next SP-XXX SKU code and its numeric index. */
export function nextSkuCodeInfo(skus: readonly Sku[]): { code: string; num: number } {
  let nextNum = skus.reduce((max, sku) => {
    const match = String(sku.code || "").match(/^SP-(\d+)$/)
    const parsed = match ? Number.parseInt(match[1]!, 10) : 0
    return parsed > max ? parsed : max
  }, 0)

  let code = ""
  do {
    nextNum++
    code = `SP-${String(nextNum).padStart(3, "0")}`
  } while (skus.some((sku) => sku.code === code))

  return { code, num: nextNum }
}
