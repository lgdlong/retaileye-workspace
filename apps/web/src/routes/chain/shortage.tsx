import { createFileRoute } from "@tanstack/react-router"
import { ShortagePage } from "@/features/chain-manager"

export const Route = createFileRoute("/chain/shortage")({
  component: ShortagePage,
})
