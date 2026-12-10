import { createFileRoute } from "@tanstack/react-router"
import { SkusPage } from "@/features/admin"
import { adminSearchSchema } from "@/lib/route-search"

export const Route = createFileRoute("/admin/skus")({
  validateSearch: adminSearchSchema,
  component: AdminSkusRoute,
})

function AdminSkusRoute() {
  const { q } = Route.useSearch()
  return <SkusPage searchQuery={q ?? ""} />
}
