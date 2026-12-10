import { createFileRoute } from "@tanstack/react-router"
import { StaffAlertsPage, staffAlertsSearchSchema } from "@/features/staff"

export const Route = createFileRoute("/staff/alerts")({
  validateSearch: staffAlertsSearchSchema,
  component: StaffAlertsRouteComponent,
})

function StaffAlertsRouteComponent() {
  const search = Route.useSearch()
  return <StaffAlertsPage {...search} />
}
