import { createFileRoute } from "@tanstack/react-router"
import { OverviewPage } from "@/features/store-manager"

export const Route = createFileRoute("/manager/overview")({
  component: OverviewPage,
})
