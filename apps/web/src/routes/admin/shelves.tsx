import { createFileRoute } from "@tanstack/react-router"
import { ShelvesPage } from "@/features/admin"
import { adminSearchSchema } from "@/lib/route-search"

export const Route = createFileRoute("/admin/shelves")({
  validateSearch: adminSearchSchema,
  component: ShelvesRouteComponent,
})

function ShelvesRouteComponent() {
  const { q = "" } = Route.useSearch()
  return <ShelvesPage searchQuery={q} />
}
