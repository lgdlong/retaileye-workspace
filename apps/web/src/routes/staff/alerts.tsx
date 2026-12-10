import { createFileRoute } from "@tanstack/react-router"
import { StaffAlertsPage } from "@/features/staff"
import { staffAlertsSearchSchema } from "@/lib/route-search"

export const Route = createFileRoute("/staff/alerts")({
  validateSearch: staffAlertsSearchSchema,
  component: StaffAlertsRouteComponent,
})

function StaffAlertsRouteComponent() {
  const search = Route.useSearch()
  return <StaffAlertsPage {...search} />
}
