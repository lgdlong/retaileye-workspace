import { createFileRoute } from "@tanstack/react-router"
import { RestockPage } from "@/features/store-manager"

export const Route = createFileRoute("/manager/restock")({
  component: RestockPage,
})
