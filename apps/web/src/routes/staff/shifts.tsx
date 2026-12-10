import { createFileRoute } from "@tanstack/react-router"
import { StaffShiftsPage } from "@/features/staff"

export const Route = createFileRoute("/staff/shifts")({
  component: StaffShiftsPage,
})
