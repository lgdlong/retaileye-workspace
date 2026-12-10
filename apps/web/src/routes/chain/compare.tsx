import { createFileRoute } from "@tanstack/react-router"
import { ComparePage } from "@/features/chain-manager"

export const Route = createFileRoute("/chain/compare")({
  component: ComparePage,
})
