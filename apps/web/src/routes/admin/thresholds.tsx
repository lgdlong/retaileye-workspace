import { createFileRoute } from "@tanstack/react-router"
import { adminSearchSchema, ThresholdsPage } from "@/features/admin"

export const Route = createFileRoute("/admin/thresholds")({
  validateSearch: adminSearchSchema,
  component: AdminThresholdsRoute,
})

function AdminThresholdsRoute() {
  return <ThresholdsPage />
}
