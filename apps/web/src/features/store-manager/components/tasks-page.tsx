import { Button } from "@/components/ui/button"
import { useTasksQuery } from "../api/use-manager-queries"
import { useAssignDialog } from "./assign-task-dialog"
import { StatusBadge } from "./status-badge"

export function TasksPage() {
  const { openAssign } = useAssignDialog()
  const { data: tasksData } = useTasksQuery()
  const { tasks, defaultTarget } = tasksData

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-[11px] text-[#94989B]">
          Điều phối nhân viên châm hàng &amp; kiểm tra lại kệ
        </span>
        <Button type="button" onClick={() => openAssign(tasks[0]?.target ?? defaultTarget)}>
          + Giao việc mới
        </Button>
      </div>

      <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <h2 className="m-0 text-[13.2px] font-medium text-white">
            Danh sách việc đang mở ({tasks.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse tabular-nums">
            <thead>
              <tr>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Đối tượng
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Nhân viên
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Hạn hoàn thành
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Ưu tiên
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Trạng thái
                </th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id} className="hover:bg-white/[0.02]">
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    <strong className="font-medium text-white">{t.target}</strong>
                    {t.note ? (
                      <span className="mt-0.5 block text-[11px] text-[#94989B]">{t.note}</span>
                    ) : null}
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {t.employee}
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {t.deadline}
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {t.priority === "Gấp" ? (
                      <StatusBadge label="Gấp" variant="danger" />
                    ) : (
                      <StatusBadge label="Bình thường" variant="info" />
                    )}
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    <StatusBadge label={t.status} variant="warning" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}
