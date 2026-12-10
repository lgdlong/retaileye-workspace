import { createFileRoute } from "@tanstack/react-router"
import { SpotAuditPage } from "@/features/chain-manager"

export const Route = createFileRoute("/chain/spot-audit")({
  component: SpotAuditPage,
})
