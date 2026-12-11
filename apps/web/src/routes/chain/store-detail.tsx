import { createFileRoute } from "@tanstack/react-router"
import { validateChainSearch } from "@/lib/route-search"
import { StoreDetailPage } from "@/features/chain-manager"

export const Route = createFileRoute("/chain/store-detail")({
  validateSearch: validateChainSearch,
  component: StoreDetailPage,
})
