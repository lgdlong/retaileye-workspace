import { ArrowsClockwise } from "@phosphor-icons/react"
import { countsAsChecked, deriveQueueTab } from "@retaileye/shared"
import { Link, useNavigate } from "@tanstack/react-router"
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
import { cn } from "@/lib/utils"
import { useManagerAlertsQuery, useManagerOverviewQuery } from "../api/use-manager-queries"
import { useAssignDialog } from "./assign-task-dialog"
import { StatusBadge } from "./status-badge"

export function OverviewPage() {
  const navigate = useNavigate()
  const { openAssign } = useAssignDialog()
  const { data: overview } = useManagerOverviewQuery()
  const { data: alertsData } = useManagerAlertsQuery()

  const [dateRange, setDateRange] = useState("7d")
  const [lastUpdated, setLastUpdated] = useState<string>(overview.defaultLastUpdated)

  const { shelves, osa7Days, ui, storeName, refreshToast } = overview
  const alerts = alertsData.alerts
  const pendingCount = alerts.filter((a) => deriveQueueTab(a) === "needs_action").length
  const uncheckedAlerts = alerts.filter((a) => !countsAsChecked(a)).length
  const effectiveOsa =
    uncheckedAlerts > 0
      ? Math.max(0, Number((ui.osaToday - uncheckedAlerts * 0.5).toFixed(1)))
      : ui.osaToday
  const effectiveOsaLabel = `${effectiveOsa.toFixed(1).replace(".", ",")}%`

  const handleDateChange = (value: string) => {
    setDateRange(value)
    toast.success("Đã cập nhật dữ liệu kỳ đã chọn")
  }

  const handleRefresh = () => {
    const now = new Date()
    const hh = String(now.getHours()).padStart(2, "0")
    const mm = String(now.getMinutes()).padStart(2, "0")
    setLastUpdated(`${hh}:${mm}`)
    toast.success(refreshToast)
  }

  const handleCardKeyDown = (e: React.KeyboardEvent, to: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      void navigate({ to: to as never })
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Select value={dateRange} onValueChange={handleDateChange}>
            <SelectTrigger aria-label="Chọn kỳ thống kê" className="w-[254px] bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ui.dateRangeOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button type="button" variant="outline" title="Làm mới dữ liệu" onClick={handleRefresh}>
            <ArrowsClockwise aria-hidden="true" />
            Làm mới
          </Button>

          <span className="text-[11px] text-[#94989B]">
            Cập nhật lúc {lastUpdated} · {storeName}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Button asChild>
            <Link to="/manager/alerts">Duyệt cảnh báo ({pendingCount})</Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div
          role="button"
          tabIndex={0}
          onClick={() => void navigate({ to: "/manager/shelf-analysis" })}
          onKeyDown={(e) => handleCardKeyDown(e, "/manager/shelf-analysis")}
          className="flex cursor-pointer flex-col gap-1.5 rounded-[4px] border border-transparent bg-card px-5 py-[18px] shadow-[0_0_14px_0_rgba(41,48,66,0.05)] transition-colors hover:border-border"
        >
          <span className="text-[11px] font-medium tracking-[0.03em] text-[#94989B] uppercase">
            OSA hôm nay
          </span>
          <span className="text-[26.4px] leading-[1.2] font-medium text-white">
            {effectiveOsaLabel}
          </span>
          <span className="text-[11px] font-medium text-success">
            {uncheckedAlerts > 0
              ? `${ui.osaDeltaLabel} · ${uncheckedAlerts} ô chưa kiểm`
              : ui.osaDeltaLabel}
          </span>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => void navigate({ to: "/manager/shifts" })}
          onKeyDown={(e) => handleCardKeyDown(e, "/manager/shifts")}
          className="flex cursor-pointer flex-col gap-1.5 rounded-[4px] border border-transparent bg-card px-5 py-[18px] shadow-[0_0_14px_0_rgba(41,48,66,0.05)] transition-colors hover:border-border"
        >
          <span className="text-[11px] font-medium tracking-[0.03em] text-[#94989B] uppercase">
            Độ phủ
          </span>
          <span className="text-[26.4px] leading-[1.2] font-medium text-white">
            {ui.coverage.coverageLabel}
          </span>
          <span className="text-[11px] font-medium text-success">
            {ui.coverage.capturedSlots}/{ui.coverage.totalSlots} ô đã chụp
          </span>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => void navigate({ to: "/manager/alerts" })}
          onKeyDown={(e) => handleCardKeyDown(e, "/manager/alerts")}
          className="flex cursor-pointer flex-col gap-1.5 rounded-[4px] border border-transparent bg-card px-5 py-[18px] shadow-[0_0_14px_0_rgba(41,48,66,0.05)] transition-colors hover:border-border"
        >
          <span className="text-[11px] font-medium tracking-[0.03em] text-[#94989B] uppercase">
            Cảnh báo chờ duyệt
          </span>
          <span className="text-[26.4px] leading-[1.2] font-medium text-white">{pendingCount}</span>
          <span className="text-[11px] font-medium text-warning">Cần duyệt trong ca hôm nay</span>
        </div>

        <div
          role="button"
          tabIndex={0}
          onClick={() => void navigate({ to: "/manager/shifts" })}
          onKeyDown={(e) => handleCardKeyDown(e, "/manager/shifts")}
          className="flex cursor-pointer flex-col gap-1.5 rounded-[4px] border border-transparent bg-card px-5 py-[18px] shadow-[0_0_14px_0_rgba(41,48,66,0.05)] transition-colors hover:border-border"
        >
          <span className="text-[11px] font-medium tracking-[0.03em] text-[#94989B] uppercase">
            Ca bỏ sót
          </span>
          <span className="text-[26.4px] leading-[1.2] font-medium text-white">
            {ui.missedCount}
          </span>
          <span className="text-[11px] font-medium text-destructive">{ui.missedSummary}</span>
        </div>
      </div>

      <div className="rounded-[4px] bg-card p-5 shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div>
            <strong className="font-medium text-white">{ui.chainCompareHeading}</strong>
            <span className="ml-2.5 text-[#94989B]">{ui.chainStoresSummary}</span>
          </div>
          <StatusBadge
            label={ui.targetStatusLabel}
            variant={ui.meetsTarget ? "success" : "warning"}
          />
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-success" style={{ width: `${ui.osaToday}%` }} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2 className="m-0 text-[13.2px] font-medium text-white">{ui.chartTitle}</h2>
            <StatusBadge label={ui.targetBadgeLabel} variant="info" />
          </div>
          <div className="p-5">
            <div className="relative flex h-[200px] items-end gap-4 border-b border-border px-3 pt-6 pb-7">
              <div
                className="pointer-events-none absolute right-0 left-0 flex justify-end border-t border-dashed border-warning"
                style={{ bottom: `calc(28px + 150px * ${ui.targetOsa / 100})` }}
              >
                <span className="-translate-y-1/2 bg-card px-1.5 text-[10.56px] text-warning">
                  {ui.targetBadgeLabel}
                </span>
              </div>
              {osa7Days.map((d, idx) => {
                const h = Math.round((d.val / 100) * 150)
                const isBelow = d.val < ui.targetOsa
                const isToday = idx === osa7Days.length - 1
                return (
                  <div
                    key={d.day}
                    className="relative flex h-full flex-1 flex-col items-center justify-end"
                  >
                    <span className="mb-1.5 text-[11px] font-medium text-white">{d.val}%</span>
                    <div
                      className={cn(
                        "w-[34px] rounded-t-[3px] transition-[height] duration-200",
                        isBelow ? "bg-warning" : isToday ? "bg-success" : "bg-primary-fill",
                      )}
                      style={{ height: `${h}px` }}
                    />
                    <span className="absolute -bottom-6 text-[11px] text-[#94989B]">{d.day}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2 className="m-0 text-[13.2px] font-medium text-white">{ui.shelvesHeading}</h2>
            <Link to="/manager/shelf-analysis" className="text-[12px] text-info hover:underline">
              Phân tích chi tiết →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse tabular-nums">
              <thead>
                <tr>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    Tên kệ
                  </th>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    Loại
                  </th>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    Ô đã chụp
                  </th>
                  <th className="border-b border-border bg-card p-3 text-right text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    OSA
                  </th>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    Cảnh báo
                  </th>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody>
                {shelves.map((s) => (
                  <tr key={s.id} className="hover:bg-white/[0.02]">
                    <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                      <strong className="font-medium text-white">{s.name}</strong>
                    </td>
                    <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                      {s.type}
                    </td>
                    <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                      {s.captured}
                    </td>
                    <td className="border-b border-border-subtle p-3 text-right text-[13.2px] font-normal">
                      <span className={s.osa >= ui.targetOsa ? "text-success" : "text-warning"}>
                        {String(s.osa).replace(".", ",")}%
                      </span>
                    </td>
                    <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                      <StatusBadge
                        label={`${s.alerts} cảnh báo`}
                        variant={s.alerts > 1 ? "danger" : "warning"}
                      />
                    </td>
                    <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-auto px-2 py-0.5 text-[11px]"
                        onClick={() => openAssign(s.name)}
                      >
                        Giao việc
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  )
}
