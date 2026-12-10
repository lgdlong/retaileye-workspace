import { createFileRoute } from "@tanstack/react-router"
import { StaffTasksPage, staffTasksSearchSchema } from "@/features/staff"

export const Route = createFileRoute("/staff/tasks")({
  validateSearch: staffTasksSearchSchema,
  component: StaffTasksRouteComponent,
})

function StaffTasksRouteComponent() {
  const search = Route.useSearch()
  return <StaffTasksPage {...search} />
}
