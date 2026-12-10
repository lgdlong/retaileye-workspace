export const adminKeys = {
  all: ["admin"] as const,
  stores: () => [...adminKeys.all, "stores"] as const,
  users: () => [...adminKeys.all, "users"] as const,
  shelves: () => [...adminKeys.all, "shelves"] as const,
  skus: () => [...adminKeys.all, "skus"] as const,
  thresholds: () => [...adminKeys.all, "thresholds"] as const,
  logs: () => [...adminKeys.all, "logs"] as const,
  ui: () => [...adminKeys.all, "ui"] as const,
}
