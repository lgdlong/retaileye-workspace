import { createFileRoute } from "@tanstack/react-router"
import { AlertsPage, managerAlertsSearchSchema } from "@/features/store-manager"

export const Route = createFileRoute("/manager/alerts")({
  validateSearch: managerAlertsSearchSchema,
  component: AlertsRouteComponent,
})

function AlertsRouteComponent() {
  const { q = "" } = Route.useSearch()
  return <AlertsPage searchQuery={q} />
}
