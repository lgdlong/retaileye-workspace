import { createFileRoute } from "@tanstack/react-router"
import { validateChainSearch } from "@/lib/route-search"
import { ComparePage } from "@/features/chain-manager"

export const Route = createFileRoute("/chain/compare")({
  validateSearch: validateChainSearch,
  component: ComparePage,
})
