import { createFileRoute } from "@tanstack/react-router"
import { UsersPage, usersSearchSchema } from "@/features/admin"

export const Route = createFileRoute("/admin/users")({
  validateSearch: usersSearchSchema,
  component: UsersRouteComponent,
})

function UsersRouteComponent() {
  const { q = "", role } = Route.useSearch()
  return <UsersPage searchQuery={q} roleFilter={role} />
}
