import { createFileRoute } from "@tanstack/react-router"
import { ShelfAnalysisPage } from "@/features/store-manager"

export const Route = createFileRoute("/manager/shelf-analysis")({
  component: ShelfAnalysisPage,
})
