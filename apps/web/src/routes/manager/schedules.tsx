import { createFileRoute } from "@tanstack/react-router"
import { SchedulesPage } from "@/features/store-manager"

export const Route = createFileRoute("/manager/schedules")({
  component: SchedulesPage,
})
