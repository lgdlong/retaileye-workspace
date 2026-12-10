import { createFileRoute } from "@tanstack/react-router"
import { AlertsPage } from "@/features/store-manager"
import { managerAlertsSearchSchema } from "@/lib/route-search"

export const Route = createFileRoute("/manager/alerts")({
  validateSearch: managerAlertsSearchSchema,
  component: AlertsRouteComponent,
})

function AlertsRouteComponent() {
  const { q = "" } = Route.useSearch()
  return <AlertsPage searchQuery={q} />
}
