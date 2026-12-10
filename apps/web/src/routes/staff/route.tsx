import { createFileRoute } from "@tanstack/react-router"
import { StaffShell } from "@/features/staff"

export const Route = createFileRoute("/staff")({
  beforeLoad: () => {
    // TODO: enforce STORE_STAFF session guard when backend auth is ready
  },
  component: StaffShell,
})
