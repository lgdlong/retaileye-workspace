import { createFileRoute } from "@tanstack/react-router"
import { StoreDetailPage } from "@/features/chain-manager"

export const Route = createFileRoute("/chain/store-detail")({
  component: StoreDetailPage,
})
