import { createFileRoute } from "@tanstack/react-router"
import { adminSearchSchema, ShelvesPage } from "@/features/admin"

export const Route = createFileRoute("/admin/shelves")({
  validateSearch: adminSearchSchema,
  component: ShelvesRouteComponent,
})

function ShelvesRouteComponent() {
  const { q = "" } = Route.useSearch()
  return <ShelvesPage searchQuery={q} />
}
