import { createFileRoute } from "@tanstack/react-router"
import { StoresPage } from "@/features/admin"
import { adminSearchSchema } from "@/lib/route-search"

export const Route = createFileRoute("/admin/stores")({
  validateSearch: adminSearchSchema,
  component: StoresRouteComponent,
})

function StoresRouteComponent() {
  const { q = "" } = Route.useSearch()
  return <StoresPage searchQuery={q} />
}
