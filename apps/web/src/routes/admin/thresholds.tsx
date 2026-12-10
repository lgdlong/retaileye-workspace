import { createFileRoute } from "@tanstack/react-router"
import { ThresholdsPage } from "@/features/admin"
import { adminSearchSchema } from "@/lib/route-search"

export const Route = createFileRoute("/admin/thresholds")({
  validateSearch: adminSearchSchema,
  component: AdminThresholdsRoute,
})

function AdminThresholdsRoute() {
  return <ThresholdsPage />
}
