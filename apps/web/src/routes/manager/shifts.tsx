import { createFileRoute } from "@tanstack/react-router"
import { ShiftsPage } from "@/features/store-manager"

export const Route = createFileRoute("/manager/shifts")({
  component: ShiftsPage,
})
