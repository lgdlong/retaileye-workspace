import { createFileRoute } from "@tanstack/react-router"
import { StaffAnalysisPage, staffAnalysisSearchSchema } from "@/features/staff"

export const Route = createFileRoute("/staff/analysis")({
  validateSearch: staffAnalysisSearchSchema,
  component: StaffAnalysisRouteComponent,
})

function StaffAnalysisRouteComponent() {
  const { shelf } = Route.useSearch()
  return <StaffAnalysisPage shelf={shelf} />
}
