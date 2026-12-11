import { createFileRoute } from "@tanstack/react-router"
import { StaffAnalysisPage } from "@/features/staff"
import { staffAnalysisSearchSchema } from "@/lib/route-search"

export const Route = createFileRoute("/staff/analysis")({
  validateSearch: staffAnalysisSearchSchema,
  component: StaffAnalysisRouteComponent,
})

function StaffAnalysisRouteComponent() {
  const { shelf, taskId, shiftId } = Route.useSearch()
  return <StaffAnalysisPage shelf={shelf} taskId={taskId} shiftId={shiftId} />
}
