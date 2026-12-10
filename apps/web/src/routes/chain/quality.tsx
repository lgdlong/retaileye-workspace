import { createFileRoute } from "@tanstack/react-router"
import { QualityPage } from "@/features/chain-manager"

export const Route = createFileRoute("/chain/quality")({
  component: QualityPage,
})
