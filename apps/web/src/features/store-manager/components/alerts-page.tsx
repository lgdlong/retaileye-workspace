import {
  type Alert,
  countsAsChecked,
  deriveQueueTab,
  isAuditAttentionAlert,
} from "@retaileye/shared"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { useConfirmAlertMutation, useOverturnAlertMutation } from "../api/use-manager-mutations"
import { useManagerAlertsQuery } from "../api/use-manager-queries"
import { useAssignDialog } from "./assign-task-dialog"
import { DismissAlertDialog } from "./dismiss-alert-dialog"
import { StatusBadge } from "./status-badge"

const FILTER_PILLS = ["Tất cả", "Trống", "Sắp hết", "Sai SKU"] as const
type FilterPill = (typeof FILTER_PILLS)[number]
type QueueTab = "needs_action" | "resolved"

function filterAlerts(
  alerts: readonly Alert[],
  tab: QueueTab,
  auditOnly: boolean,
  filter: FilterPill,
  search: string,
): Alert[] {
  const q = search.trim().toLowerCase()
  return alerts.filter((a) => {
    if (deriveQueueTab(a) !== tab) return false
    if (tab === "resolved" && auditOnly && !isAuditAttentionAlert(a)) return false
    if (filter !== "Tất cả" && a.type !== filter) return false
    if (q) {
      const hay = `${a.shelf} ${a.slot} ${a.sku} ${a.type} ${a.resolutionStatus}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export function AlertsPage({ searchQuery = "" }: { searchQuery?: string }) {
  const { openAssign } = useAssignDialog()
  const { data: alertsData } = useManagerAlertsQuery()
  const { alerts, defaultAlertId, defaultPlanogramVersion, planogramVersions, today } = alertsData
  const confirmAlert = useConfirmAlertMutation()
  const overturnAlert = useOverturnAlertMutation()

  const [activeTab, setActiveTab] = useState<QueueTab>("needs_action")
  const [auditOnly, setAuditOnly] = useState(true)
  const [activeFilter, setActiveFilter] = useState<FilterPill>("Tất cả")
  const [search, setSearch] = useState(searchQuery)
  const [version, setVersion] = useState<string>(defaultPlanogramVersion)
  const [selectedId, setSelectedId] = useState<string>(defaultAlertId)
  const [dismissTarget, setDismissTarget] = useState<Alert | null>(null)
  const [overturnTarget, setOverturnTarget] = useState<Alert | null>(null)
  const [overturnReason, setOverturnReason] = useState("")

  useEffect(() => {
    setSearch(searchQuery)
  }, [searchQuery])

  const needsActionCount = useMemo(
    () => alerts.filter((a) => deriveQueueTab(a) === "needs_action").length,
    [alerts],
  )
  const resolvedCount = useMemo(
    () => alerts.filter((a) => deriveQueueTab(a) === "resolved").length,
    [alerts],
  )

  const tabAlerts = useMemo(
    () =>
      alerts.filter((a) => {
        if (deriveQueueTab(a) !== activeTab) return false
        if (activeTab === "resolved" && auditOnly && !isAuditAttentionAlert(a)) return false
        return true
      }),
    [alerts, activeTab, auditOnly],
  )

  const filtered = useMemo(
    () => filterAlerts(alerts, activeTab, auditOnly, activeFilter, search),
    [alerts, activeTab, auditOnly, activeFilter, search],
  )

  const selected = filtered.find((a) => a.id === selectedId) ?? filtered[0] ?? null

  const handleRowKeyDown = (e: React.KeyboardEvent, alertId: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      setSelectedId(alertId)
    }
  }

  const handleOverturnSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!overturnTarget) return
    const trimmed = overturnReason.trim()
    if (!trimmed) {
      toast.error("Vui lòng nhập lý do lật lại kết quả")
      return
    }
    overturnAlert.mutate(
      { alertId: overturnTarget.id, reason: trimmed },
      {
        onSuccess: () => {
          toast.success("Đã lật lại kết quả xử lý")
          setOverturnTarget(null)
          setOverturnReason("")
        },
      },
    )
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Hàng đợi cảnh báo"
          className="inline-flex gap-1 rounded-[4px] border border-border bg-card p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "needs_action"}
            onClick={() => setActiveTab("needs_action")}
            className={cn(
              "cursor-pointer rounded-[3px] px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors",
              activeTab === "needs_action"
                ? "bg-primary-fill text-white"
                : "text-foreground hover:text-white",
            )}
          >
            Cần xử lý ({needsActionCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "resolved"}
            onClick={() => setActiveTab("resolved")}
            className={cn(
              "cursor-pointer rounded-[3px] px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors",
              activeTab === "resolved"
                ? "bg-primary-fill text-white"
                : "text-foreground hover:text-white",
            )}
          >
            Đã xử lý ({resolvedCount})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {activeTab === "resolved" ? (
            <button
              type="button"
              onClick={() => setAuditOnly((prev) => !prev)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors",
                auditOnly
                  ? "border-warning bg-warning/15 text-warning"
                  : "border-border bg-transparent text-foreground hover:text-white",
              )}
            >
              {auditOnly ? "Đang lọc: Cần xem lại" : "Hiện tất cả đã xử lý"}
            </button>
          ) : null}

          <Input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kệ, ô, SKU..."
            aria-label="Tìm cảnh báo"
            className="w-[200px] bg-card"
          />

          <Select value={version} onValueChange={setVersion}>
            <SelectTrigger aria-label="Chọn phiên bản Planogram" className="w-[185px] bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {planogramVersions.map((v) => (
                <SelectItem key={v.value} value={v.value}>
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {FILTER_PILLS.map((pill) => {
          const count = tabAlerts.filter((a) => (pill === "Tất cả" ? true : a.type === pill)).length
          const isActive = activeFilter === pill
          return (
            <button
              key={pill}
              type="button"
              onClick={() => setActiveFilter(pill)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] font-medium transition-colors",
                isActive
                  ? "border-primary bg-primary-fill text-white"
                  : "border-border bg-transparent text-foreground hover:border-primary hover:text-white",
              )}
            >
              {pill} <span>({count})</span>
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_420px] items-start gap-4">
        <div className="rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
            <h2 className="m-0 text-[13.2px] font-medium text-white">
              Danh sách cảnh báo ({filtered.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse tabular-nums">
              <thead>
                <tr>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    Vị trí
                  </th>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    SKU
                  </th>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    Loại lỗi
                  </th>
                  <th className="border-b border-border bg-card p-3 text-right text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    Tin cậy
                  </th>
                  <th className="border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground">
                    Xử lý
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.length > 0 ? (
                  filtered.map((a) => {
                    const isSelected = selected?.id === a.id
                    return (
                      <tr
                        key={a.id}
                        tabIndex={0}
                        role="button"
                        onClick={() => setSelectedId(a.id)}
                        onKeyDown={(e) => handleRowKeyDown(e, a.id)}
                        className={cn(
                          "cursor-pointer hover:bg-white/[0.02]",
                          isSelected && "bg-primary/10",
                        )}
                      >
                        <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                          <strong className="font-medium text-white">{a.shelf}</strong>
                          <br />
                          <span className="text-[11px] text-[#94989B]">
                            {a.slot} · {a.time}
                          </span>
                        </td>
                        <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                          {a.sku}
                        </td>
                        <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                          <StatusBadge label={a.type} />
                        </td>
                        <td className="border-b border-border-subtle p-3 text-right text-[13.2px] font-normal">
                          {a.confidence}%
                        </td>
                        <td className="border-b border-border-subtle p-3 text-[13.2px] font-normal">
                          <StatusBadge label={a.resolutionStatus} />
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-[#94989B]">
                      Không có cảnh báo nào phù hợp bộ lọc hiện tại.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <aside
          aria-label="Chi tiết cảnh báo"
          className="flex max-h-[calc(100vh-150px)] w-[420px] flex-col gap-4 overflow-y-auto rounded-[4px] border-l border-border bg-card p-5"
        >
          {selected ? (
            <>
              <div className="flex items-center justify-between">
                <strong className="text-[15px] font-medium text-white">
                  {selected.shelf} · {selected.slot}
                </strong>
                <StatusBadge label={selected.type} />
              </div>

              <div className="flex flex-col gap-2 rounded-[4px] border border-border bg-background p-3">
                <div className="flex justify-between text-[11px] text-[#94989B]">
                  <span>
                    Ảnh chụp lúc {selected.time} · {today}
                  </span>
                  <span>Planogram {version}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {Array.from({ length: 12 }, (_, i) => {
                    const r = Math.floor(i / 4) + 1
                    const c = (i % 4) + 1
                    const code = `H${r}·C${c}`
                    const isTarget = i === selected.slotIdx
                    if (isTarget) {
                      const highlightClass =
                        selected.type === "Trống"
                          ? "border-2 border-destructive bg-destructive/16 text-white"
                          : selected.type === "Sắp hết"
                            ? "border-2 border-warning bg-warning/16 text-white"
                            : "border-2 border-info bg-info/16 text-white"
                      return (
                        <div
                          key={code}
                          className={cn(
                            "flex h-[52px] flex-col items-center justify-center rounded-[3px] p-1 text-center text-[10.56px]",
                            highlightClass,
                          )}
                        >
                          <strong className="font-medium">{code}</strong>
                          <span>{selected.type}</span>
                        </div>
                      )
                    }
                    return (
                      <div
                        key={code}
                        className="flex h-[52px] flex-col items-center justify-center rounded-[3px] border border-success/35 bg-success/8 p-1 text-center text-[10.56px] text-foreground"
                      >
                        <span>{code}</span>
                        <span>Đạt</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                  <span className="text-[#94989B]">SKU dự kiến</span>
                  <span className="text-right font-medium text-white">{selected.sku}</span>
                </div>
                <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                  <span className="text-[#94989B]">Số lượng hiện tại / chuẩn</span>
                  <span className="text-right font-medium text-white">{selected.facing}</span>
                </div>
                <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                  <span className="text-[#94989B]">Trạng thái xử lý</span>
                  <span className="text-right font-medium text-white">
                    {selected.resolutionStatus}
                  </span>
                </div>
                {selected.resolvedBy ? (
                  <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                    <span className="text-[#94989B]">Người xử lý</span>
                    <span className="text-right font-normal text-white">
                      {selected.resolvedBy}
                      {selected.resolvedAt ? ` · ${selected.resolvedAt}` : ""}
                    </span>
                  </div>
                ) : null}
                {selected.resolutionReason ? (
                  <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                    <span className="text-[#94989B]">Lý do</span>
                    <span className="max-w-[240px] text-right font-normal text-white">
                      {selected.resolutionReason}
                    </span>
                  </div>
                ) : null}
                {!countsAsChecked(selected) ? (
                  <div className="rounded-[3.2px] border border-warning/35 bg-warning/10 px-2.5 py-1.5 text-[11.5px] text-warning">
                    Ô này không tính là đã kiểm trong OSA.
                  </div>
                ) : null}
                <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                  <span className="text-[#94989B]">Ghi chú AI</span>
                  <span className="max-w-[240px] text-right font-normal text-white">
                    {selected.note}
                  </span>
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between">
                  <span className="text-[12px] text-[#94989B]">Độ tin cậy AI</span>
                  <span className="font-medium text-white">{selected.confidence}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      selected.confidence < 50
                        ? "bg-destructive"
                        : selected.confidence < 75
                          ? "bg-warning"
                          : "bg-success",
                    )}
                    style={{ width: `${selected.confidence}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {selected.reviewStatus === "pending_review" ? (
                  <Button
                    type="button"
                    disabled={confirmAlert.isPending}
                    onClick={() => {
                      confirmAlert.mutate(selected.id, {
                        onSuccess: (res) => {
                          if (!res) return
                          if (res.autoClosed) {
                            toast.success("Đã xác nhận & đóng task ngay (đã có after-photo đạt)")
                          } else if (res.taskCreated) {
                            toast.success("Đã xác nhận & tạo task châm hàng mới")
                          } else {
                            toast.success("Đã xác nhận (gắn vào task đang mở của ô)")
                          }
                        },
                      })
                    }}
                  >
                    Xác nhận
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    openAssign(`${selected.shelf} · ${selected.slot} — ${selected.sku}`)
                  }
                >
                  Giao việc
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="border-destructive/45 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => setDismissTarget(selected)}
                >
                  Bỏ qua
                </Button>
                {deriveQueueTab(selected) === "resolved" ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setOverturnTarget(selected)
                      setOverturnReason("")
                    }}
                  >
                    Lật lại
                  </Button>
                ) : null}
              </div>
            </>
          ) : (
            <div className="px-5 py-8 text-center text-[#94989B]">
              Chọn một cảnh báo trong danh sách để xem chi tiết.
            </div>
          )}
        </aside>
      </div>

      <DismissAlertDialog
        open={dismissTarget !== null}
        alert={dismissTarget}
        onOpenChange={(open) => {
          if (!open) setDismissTarget(null)
        }}
      />

      <Dialog
        open={overturnTarget !== null}
        onOpenChange={(open) => {
          if (!open) {
            setOverturnTarget(null)
            setOverturnReason("")
          }
        }}
      >
        <DialogContent className="max-w-[460px]">
          <DialogHeader>
            <DialogTitle>Lật lại kết quả xử lý</DialogTitle>
            <DialogDescription className="text-[13.2px] text-foreground">
              {overturnTarget
                ? `${overturnTarget.shelf} · ${overturnTarget.slot} (${overturnTarget.sku}). Ô bị lật lại sẽ chuyển về Cần xử lý và không tính là đã kiểm.`
                : "Nhập lý do lật lại kết quả."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleOverturnSubmit}>
            <div className="px-5 py-4">
              <textarea
                rows={3}
                value={overturnReason}
                onChange={(e) => setOverturnReason(e.target.value)}
                placeholder="Nhập lý do lật lại (bắt buộc)..."
                aria-label="Lý do lật lại"
                className="min-h-[80px] w-full resize-y rounded-[3.2px] border border-[#94989B] bg-card px-[11.2px] py-2 text-[13.2px] font-normal text-input-text outline-none focus:border-primary"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setOverturnTarget(null)
                  setOverturnReason("")
                }}
              >
                Hủy
              </Button>
              <Button type="submit">Xác nhận lật lại</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
