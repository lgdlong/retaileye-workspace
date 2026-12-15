export const staffKeys = {
  all: ["staff"] as const,
  shell: () => [...staffKeys.all, "shell"] as const,
  storeInfo: () => [...staffKeys.all, "store-info"] as const,
  shelves: () => [...staffKeys.all, "shelves"] as const,
  shifts: () => [...staffKeys.all, "shifts"] as const,
  capturedShelves: () => [...staffKeys.all, "captured-shelves"] as const,
  shelfCells: (shelfId: string) => [...staffKeys.all, "shelf-cells", shelfId] as const,
  alerts: () => [...staffKeys.all, "alerts"] as const,
  openTasks: () => [...staffKeys.all, "open-tasks"] as const,
  assignedTasks: () => [...staffKeys.all, "assigned-tasks"] as const,
  refillRun: (shiftId?: string, shelfIds?: readonly string[]) =>
    [
      ...staffKeys.all,
      "refill-run",
      shiftId ?? "all",
      shelfIds && shelfIds.length > 0 ? shelfIds.join(",") : "default",
    ] as const,
  spotAudits: () => [...staffKeys.all, "spot-audits"] as const,
}
