import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useEmployeesQuery, useShiftsQuery } from "../api/use-manager-queries"
import { useAssignDialog } from "./assign-task-dialog"
import { StatusBadge } from "./status-badge"

export function ShiftsPage() {
  const { openAssign } = useAssignDialog()
  const { data: shiftsData } = useShiftsQuery()
  const { data: employees = [] } = useEmployeesQuery()

  const { shifts, coverage, today, heading } = shiftsData
  const missedCount = shifts.filter((s) => s.missed).length
  const [employeeFilter, setEmployeeFilter] = useState("Tất cả")
  const [statusFilter, setStatusFilter] = useState("Tất cả")

  const filtered = shifts.filter((s) => {
    if (employeeFilter !== "Tất cả" && s.employee !== employeeFilter) return false
    if (statusFilter !== "Tất cả" && s.status !== statusFilter) return false
    return true
  })

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Select value={employeeFilter} onValueChange={setEmployeeFilter}>
            <SelectTrigger aria-label="Lọc theo nhân viên" className="w-[210px] bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Tất cả">Nhân viên: Tất cả</SelectItem>
              {employees.map((e) => (
                <SelectItem key={e.name} value={e.name}>
                  {e.name} ({e.shift})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger aria-label="Lọc theo trạng thái" className="w-[180px] bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Tất cả">Trạng thái: Tất cả</SelectItem>
              <SelectItem value="Đã xong">Đã xong</SelectItem>
              <SelectItem value="Đang làm">Đang làm</SelectItem>
              <SelectItem value="Không chụp">Không chụp</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <span className="text-[11px] text-[#94989B]">
          Hôm nay {today} · Độ phủ {coverage.capturedSlots}/{coverage.totalSlots} ô (
          {coverage.coverageLabel})
        </span>
      </div>

      <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
        <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <h2 className="m-0 text-[13.2px] font-medium text-white">{heading}</h2>
          <StatusBadge label={`${missedCount} ca bỏ sót`} variant="danger" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse tabular-nums">
            <thead>
              <tr>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Nhân viên
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Ca
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Giờ
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Kệ
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Trạng thái
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Số ô
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Tuân thủ
                </th>
                <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-white/[0.02]">
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    <strong className="font-medium text-white">{s.employee}</strong>
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {s.shiftName}
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {s.time}
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {s.shelf}
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    <StatusBadge label={s.status} />
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {s.slots}
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {s.missed ? (
                      <StatusBadge label="Ca bỏ sót" variant="danger" />
                    ) : (
                      <span className="text-[#94989B]">Đúng lịch</span>
                    )}
                  </td>
                  <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                    {s.missed ? (
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => toast.success(`Đã gửi nhắc nhở cho ${s.employee}`)}
                        >
                          Nhắc
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openAssign(`${s.shelf} — ${s.shiftName}`)}
                        >
                          Giao việc
                        </Button>
                      </div>
                    ) : (
                      <span className="text-[#94989B]">—</span>
                    )}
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
