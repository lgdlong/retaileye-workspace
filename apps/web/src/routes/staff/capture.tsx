import { createFileRoute } from "@tanstack/react-router"
import { StaffCapturePage, staffCaptureSearchSchema } from "@/features/staff"

export const Route = createFileRoute("/staff/capture")({
  validateSearch: staffCaptureSearchSchema,
  component: StaffCaptureRouteComponent,
})

function StaffCaptureRouteComponent() {
  const { shelf, mode, free } = Route.useSearch()
  return <StaffCapturePage shelf={shelf} mode={mode} free={free} />
}
