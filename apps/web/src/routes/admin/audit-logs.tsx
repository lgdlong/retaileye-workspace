import { createFileRoute } from "@tanstack/react-router"
import { AuditLogsPage } from "@/features/admin"
import { adminSearchSchema } from "@/lib/route-search"

export const Route = createFileRoute("/admin/audit-logs")({
  validateSearch: adminSearchSchema,
  component: AdminAuditLogsRoute,
})

function AdminAuditLogsRoute() {
  const { q } = Route.useSearch()
  return <AuditLogsPage searchQuery={q ?? ""} />
}
