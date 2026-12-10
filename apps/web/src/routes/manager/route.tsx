import { createFileRoute } from "@tanstack/react-router"
import { ManagerShell } from "@/features/store-manager"

export const Route = createFileRoute("/manager")({
  beforeLoad: () => {
    // TODO: enforce STORE_MANAGER session guard when backend auth is ready
  },
  component: ManagerShell,
})
