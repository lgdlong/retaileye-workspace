const SHELF_COLLATOR = new Intl.Collator("vi", {
  numeric: true,
  sensitivity: "base",
})

export function naturalShelfCompare(a: string, b: string): number {
  return SHELF_COLLATOR.compare(a, b)
}

export function parseShelfIds(text: string): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const raw of text.split(",")) {
    const trimmed = raw.trim()
    if (!trimmed) continue
    const normalized = /^\d+$/.test(trimmed) ? `Kệ ${trimmed}` : trimmed
    if (seen.has(normalized)) continue
    seen.add(normalized)
    result.push(normalized)
  }
  return result
}

export function sortShelfIds(ids: readonly string[]): string[] {
  return [...ids].sort(naturalShelfCompare)
}
