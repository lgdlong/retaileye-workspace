import { createFileRoute } from "@tanstack/react-router"
import { StaffCapturePage } from "@/features/staff"
import { staffCaptureSearchSchema } from "@/lib/route-search"

export const Route = createFileRoute("/staff/capture")({
  validateSearch: staffCaptureSearchSchema,
  component: StaffCaptureRouteComponent,
})

function StaffCaptureRouteComponent() {
  const { shelf, mode, free, taskId, shiftId } = Route.useSearch()
  return (
    <StaffCapturePage shelf={shelf} mode={mode} free={free} taskId={taskId} shiftId={shiftId} />
  )
}
