import { createFileRoute } from "@tanstack/react-router"
import { adminSearchSchema, AuditLogsPage } from "@/features/admin"

export const Route = createFileRoute("/admin/audit-logs")({
  validateSearch: adminSearchSchema,
  component: AdminAuditLogsRoute,
})

function AdminAuditLogsRoute() {
  const { q } = Route.useSearch()
  return <AuditLogsPage searchQuery={q ?? ""} />
}
