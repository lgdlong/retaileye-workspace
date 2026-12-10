import { createFileRoute } from "@tanstack/react-router"
import { StaffTasksPage } from "@/features/staff"
import { staffTasksSearchSchema } from "@/lib/route-search"

export const Route = createFileRoute("/staff/tasks")({
  validateSearch: staffTasksSearchSchema,
  component: StaffTasksRouteComponent,
})

function StaffTasksRouteComponent() {
  const search = Route.useSearch()
  return <StaffTasksPage {...search} />
}
