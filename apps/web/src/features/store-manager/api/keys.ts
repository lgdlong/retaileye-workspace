import { ALERT_RESOLUTIONS_QUERY_KEY } from "@/mock-data/alert-resolutions"

export const storeManagerKeys = {
  all: ["store-manager"] as const,
  overview: () => [...storeManagerKeys.all, "overview"] as const,
  alerts: () => ALERT_RESOLUTIONS_QUERY_KEY,
  shelfAnalysis: () => [...storeManagerKeys.all, "shelf-analysis"] as const,
  shifts: () => [...storeManagerKeys.all, "shifts"] as const,
  tasks: () => [...storeManagerKeys.all, "tasks"] as const,
  employees: () => [...storeManagerKeys.all, "employees"] as const,
  restock: () => [...storeManagerKeys.all, "restock"] as const,
  planogram: () => [...storeManagerKeys.all, "planogram"] as const,
  schedules: () => [...storeManagerKeys.all, "schedules"] as const,
}
