import { createFileRoute } from "@tanstack/react-router"
import { ChainShell, validateChainSearch } from "@/features/chain-manager"

export const Route = createFileRoute("/chain")({
  validateSearch: validateChainSearch,
  beforeLoad: () => {
    // TODO: enforce CHAIN_MANAGER session guard when backend auth is ready
  },
  component: ChainShell,
})
