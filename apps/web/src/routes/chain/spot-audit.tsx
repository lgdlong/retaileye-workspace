import { createFileRoute } from "@tanstack/react-router"
import { validateChainSearch } from "@/lib/route-search"
import { SpotAuditPage } from "@/features/chain-manager"

export const Route = createFileRoute("/chain/spot-audit")({
  validateSearch: validateChainSearch,
  component: SpotAuditPage,
})
