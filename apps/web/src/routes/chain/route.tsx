import { createFileRoute } from "@tanstack/react-router"
import { ChainShell } from "@/features/chain-manager"
import { validateChainSearch } from "@/lib/route-search"

export const Route = createFileRoute("/chain")({
  validateSearch: validateChainSearch,
  beforeLoad: () => {
    // TODO: enforce CHAIN_MANAGER session guard when backend auth is ready
  },
  component: ChainShell,
})
