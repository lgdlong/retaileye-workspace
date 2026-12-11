export const staffKeys = {
  all: ["staff"] as const,
  shell: () => [...staffKeys.all, "shell"] as const,
  shifts: () => [...staffKeys.all, "shifts"] as const,
  shelfCells: (shelfId: string) => [...staffKeys.all, "shelf-cells", shelfId] as const,
  alerts: () => [...staffKeys.all, "alerts"] as const,
  openTasks: () => [...staffKeys.all, "open-tasks"] as const,
  refillRun: (shiftId?: string) => [...staffKeys.all, "refill-run", shiftId ?? "all"] as const,
}
