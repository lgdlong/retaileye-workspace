import { createFileRoute } from "@tanstack/react-router"
import { UsersPage } from "@/features/admin"
import { usersSearchSchema } from "@/lib/route-search"

export const Route = createFileRoute("/admin/users")({
  validateSearch: usersSearchSchema,
  component: UsersRouteComponent,
})

function UsersRouteComponent() {
  const { q = "", role } = Route.useSearch()
  return <UsersPage searchQuery={q} roleFilter={role} />
}
