import { useAuditLogsQuery } from "../api/use-admin-queries"
import { matchesSearch } from "../lib/format"
import { EmptyRow } from "./empty-row"
import { PageCard } from "./page-card"
import {
  AdminTable,
  AdminTableBody,
  AdminTableHead,
  AdminTableRow,
  AdminTableTd,
  AdminTableTh,
} from "./table"

interface AuditLogsPageProps {
  readonly searchQuery: string
}

export function AuditLogsPage({ searchQuery }: AuditLogsPageProps) {
  const { data: auditLogs = [] } = useAuditLogsQuery()

  const filteredLogs = auditLogs.filter((log) =>
    matchesSearch([log.time, log.actor, log.action], searchQuery),
  )

  return (
    <PageCard title="Nhật ký thao tác" countLabel={`${filteredLogs.length} bản ghi`}>
      <AdminTable>
        <AdminTableHead>
          <tr>
            <AdminTableTh>Thời gian</AdminTableTh>
            <AdminTableTh>Người</AdminTableTh>
            <AdminTableTh>Hành động</AdminTableTh>
          </tr>
        </AdminTableHead>
        <AdminTableBody>
          {filteredLogs.length === 0 ? (
            <EmptyRow colSpan={3} message="Không có nhật ký phù hợp" />
          ) : (
            filteredLogs.map((log, idx) => (
              <AdminTableRow key={`${log.time}-${log.actor}-${idx}`}>
                <AdminTableTd>{log.time}</AdminTableTd>
                <AdminTableTd className="font-medium text-white">{log.actor}</AdminTableTd>
                <AdminTableTd>{log.action}</AdminTableTd>
              </AdminTableRow>
            ))
          )}
        </AdminTableBody>
      </AdminTable>
    </PageCard>
  )
}
