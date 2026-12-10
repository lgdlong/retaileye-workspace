import { createFileRoute } from "@tanstack/react-router"
import { adminSearchSchema, SkusPage } from "@/features/admin"

export const Route = createFileRoute("/admin/skus")({
  validateSearch: adminSearchSchema,
  component: AdminSkusRoute,
})

function AdminSkusRoute() {
  const { q } = Route.useSearch()
  return <SkusPage searchQuery={q ?? ""} />
}
