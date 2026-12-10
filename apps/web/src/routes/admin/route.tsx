import { createFileRoute } from "@tanstack/react-router"
import { AdminShell } from "@/features/admin"

export const Route = createFileRoute("/admin")({
  beforeLoad: () => {
    // TODO: enforce ADMIN session guard when backend auth is ready
  },
  component: AdminShell,
})
