export interface StaffQueueItem {
  shelf: string
  pos: string
  sku?: string
  facing?: string
}

export function parseStaffTaskQueue(
  queue: string | undefined,
  fallbackShelf: string,
): StaffQueueItem[] {
  const raw = (queue ?? "").trim()
  if (!raw) return []
  if (raw.startsWith("[")) {
    try {
      const parsed = JSON.parse(raw) as unknown
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is StaffQueueItem =>
            typeof item === "object" &&
            item !== null &&
            typeof (item as StaffQueueItem).shelf === "string" &&
            typeof (item as StaffQueueItem).pos === "string",
        )
      }
    } catch {
      return []
    }
  }
  return raw
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((pos) => ({ shelf: fallbackShelf, pos }))
}
