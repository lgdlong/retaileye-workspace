// Shelf ids covered by a shift, e.g. "Kệ 1, 2, 3" -> ["Kệ 1", "Kệ 2", "Kệ 3"].
export function shiftShelfIds(shelvesText: string): string[] {
  return (shelvesText.match(/\d+/g) ?? []).map((n) => `Kệ ${n}`)
}
