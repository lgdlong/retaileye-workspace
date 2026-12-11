import { createFileRoute } from "@tanstack/react-router"
import { StaffRefillRunPage } from "@/features/staff"
import { staffRefillRunSearchSchema } from "@/lib/route-search"

export const Route = createFileRoute("/staff/refill-run")({
  validateSearch: staffRefillRunSearchSchema,
  component: StaffRefillRunRouteComponent,
})

function StaffRefillRunRouteComponent() {
  const search = Route.useSearch()
  return <StaffRefillRunPage {...search} />
}
