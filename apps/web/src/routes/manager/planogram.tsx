import { createFileRoute } from "@tanstack/react-router"
import { PlanogramPage } from "@/features/store-manager"

export const Route = createFileRoute("/manager/planogram")({
  component: PlanogramPage,
})
