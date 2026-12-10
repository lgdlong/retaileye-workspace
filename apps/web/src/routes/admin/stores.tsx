import { createFileRoute } from "@tanstack/react-router"
import { adminSearchSchema, StoresPage } from "@/features/admin"

export const Route = createFileRoute("/admin/stores")({
  validateSearch: adminSearchSchema,
  component: StoresRouteComponent,
})

function StoresRouteComponent() {
  const { q = "" } = Route.useSearch()
  return <StoresPage searchQuery={q} />
}
