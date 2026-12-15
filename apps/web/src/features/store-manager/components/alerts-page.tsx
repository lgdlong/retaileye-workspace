import {
  type Alert,
  countsAsChecked,
  deriveQueueTab,
  findOpenTaskForCell,
  isAuditAttentionAlert,
  type StoreSlotStatus,
} from "@retaileye/shared"
import { useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { ShelfPhoto } from "@/components/shelf-photo"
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
import { cn } from "@/lib/utils"
import { useAcceptAlertMutation, useOverturnAlertMutation } from "../api/use-manager-mutations"
import {
  useManagerAlertsQuery,
  usePlanogramQuery,
  useShelfAnalysisQuery,
  useTasksQuery,
} from "../api/use-manager-queries"
import { useAssignDialog } from "./assign-task-dialog"
import { DismissAlertDialog } from "./dismiss-alert-dialog"
import { StatusBadge } from "./status-badge"
import { UpdateAlertDialog } from "./update-alert-dialog"

const FILTER_PILLS = ["Tất cả", "Trống", "Sắp hết", "Sai SKU"] as const
type FilterPill = (typeof FILTER_PILLS)[number]
type QueueTab = "needs_action" | "resolved"

const ALERT_TO_SLOT_STATUS: Record<Alert["type"], StoreSlotStatus> = {
  Trống: "empty",
  "Sắp hết": "low",
  "Sai SKU": "wrong",
}

const SLOT_STATUS_LABEL: Record<StoreSlotStatus, string> = {
  ok: "Đủ",
  low: "Sắp hết",
  empty: "Trống",
  wrong: "Sai SKU",
  unchecked: "Không rõ",
}

const SLOT_STATUS_CLASS: Record<StoreSlotStatus, string> = {
  ok: "bg-success/35",
  low: "bg-warning/55",
  empty: "bg-destructive/65",
  wrong: "bg-destructive/65",
  unchecked: "bg-secondary",
}

const SLOT_STATUS_LEGEND = [
  { cls: "bg-success/35", label: "Đủ" },
  { cls: "bg-warning/55", label: "Sắp hết" },
  { cls: "bg-destructive/65", label: "Trống/Sai SKU" },
  { cls: "bg-secondary", label: "Không rõ" },
] as const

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
  const { data: planogramData } = usePlanogramQuery()
  const { data: tasksData } = useTasksQuery()
  const { data: shelfAnalysisData } = useShelfAnalysisQuery()
  const { alerts, defaultAlertId, today } = alertsData
  const { grid: planogramGrid, publishedVersion: planogramVersion } = planogramData
  const { tasks } = tasksData
  const { slotsByShelf } = shelfAnalysisData
  const acceptAlert = useAcceptAlertMutation()
  const overturnAlert = useOverturnAlertMutation()

  const [activeTab, setActiveTab] = useState<QueueTab>("needs_action")
  const [auditOnly, setAuditOnly] = useState(true)
  const [activeFilter, setActiveFilter] = useState<FilterPill>("Tất cả")
  const [search, setSearch] = useState(searchQuery)
  const [selectedId, setSelectedId] = useState<string>(defaultAlertId)
  const [dismissTarget, setDismissTarget] = useState<Alert | null>(null)
  const [updateTarget, setUpdateTarget] = useState<Alert | null>(null)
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
  const planogramByCode = useMemo(
    () => new Map(planogramGrid.map((cell) => [cell.code, cell])),
    [planogramGrid],
  )
  const selectedPlanogramCell = selected ? planogramByCode.get(selected.slot) : undefined
  const linkedTask = selected
    ? findOpenTaskForCell(tasks, selected.shelf, selected.slot)
    : undefined
  const photoCells = useMemo<StoreSlotStatus[]>(() => {
    if (!selected) return Array.from({ length: 12 }, () => "unchecked")
    const shelfSlots = slotsByShelf[selected.shelf]
    return Array.from({ length: 12 }, (_, i) => {
      if (i === selected.slotIdx) return ALERT_TO_SLOT_STATUS[selected.type]
      const code = `H${Math.floor(i / 4) + 1}·C${(i % 4) + 1}`
      return shelfSlots?.find((slot) => slot.code === code)?.status ?? "unchecked"
    })
  }, [selected, slotsByShelf])

  const currentFacing = selected?.facing.split("/")[0]?.trim() || selected?.facing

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

      <div className="sr-only" aria-live="polite">
        {selected ? `Đang xem cảnh báo ${selected.shelf} ${selected.slot}` : ""}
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
                    Trạng thái kệ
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
                        onClick={() => setSelectedId(a.id)}
                        className={cn(
                          "cursor-pointer hover:bg-white/[0.02]",
                          isSelected && "bg-primary/10",
                        )}
                      >
                        <td
                          className={cn(
                            "border-b border-border-subtle p-3 text-[13.2px] font-normal",
                            isSelected && "border-l-2 border-l-primary",
                          )}
                        >
                          <button
                            type="button"
                            aria-current={isSelected ? "true" : undefined}
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedId(a.id)
                            }}
                            className="cursor-pointer text-left"
                          >
                            <strong className="font-medium text-white">{a.shelf}</strong>
                            <span className="block text-[11px] text-[#94989B]">
                              {a.slot} · {a.time}
                            </span>
                          </button>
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
                          <StatusBadge
                            label={
                              a.resolutionStatus === "hệ thống nhận diện sai"
                                ? "Hệ thống nhận diện sai"
                                : a.resolutionStatus
                            }
                          />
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
          className="flex max-h-[calc(100vh-215px)] w-[420px] flex-col overflow-hidden rounded-[4px] border-l border-border bg-card"
        >
          {selected ? (
            <>
              <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
                <div className="flex flex-col gap-2 rounded-[4px] border border-border bg-background p-3">
                  <div className="flex justify-between text-[11px] text-[#94989B]">
                    <span>
                      Ảnh mô phỏng lúc {selected.time} · {today}
                    </span>
                  </div>
                  <ShelfPhoto cells={photoCells} label={`Ảnh mô phỏng ${selected.shelf}`} />
                  <span className="text-[11px] text-[#94989B]">Chưa có ảnh thật.</span>
                </div>

                <div className="flex flex-col gap-2 rounded-[4px] border border-border bg-background p-3">
                  <div className="flex justify-between text-[11px] text-[#94989B]">
                    <span>Sơ đồ đối chiếu</span>
                    <span>Planogram v{planogramVersion}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {Array.from({ length: 12 }, (_, i) => {
                      const r = Math.floor(i / 4) + 1
                      const c = (i % 4) + 1
                      const code = `H${r}·C${c}`
                      const planogramCell = planogramByCode.get(code)
                      const status = photoCells[i] ?? "unchecked"
                      const isTarget = i === selected.slotIdx || code === selected.slot
                      return (
                        <div
                          key={code}
                          title={`${code} · ${SLOT_STATUS_LABEL[status]}${
                            planogramCell
                              ? ` · ${planogramCell.sku} · Số lượng tối thiểu: ${planogramCell.min} · Số lượng tối đa: ${planogramCell.cap}`
                              : ""
                          }`}
                          className={cn(
                            "flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-[3px] border border-white/25 px-0.5 py-1.5 text-center leading-tight",
                            SLOT_STATUS_CLASS[status],
                            isTarget && "ring-2 ring-white",
                          )}
                        >
                          <span className="text-[10px] font-medium text-white">
                            {SLOT_STATUS_LABEL[status]}
                          </span>
                          <span className="text-[10px] font-medium text-white">{code}</span>
                          {!planogramCell ? (
                            <span className="text-[9.5px] text-white/90">Chưa có planogram</span>
                          ) : null}
                        </div>
                      )
                    })}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#A9ACB3]">
                    {SLOT_STATUS_LEGEND.map((entry) => (
                      <span key={entry.label} className="inline-flex items-center gap-1.5">
                        <span
                          className={cn(
                            "inline-block size-2.5 rounded-[2px] border border-white/25",
                            entry.cls,
                          )}
                        />
                        {entry.label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                    <span className="text-[#94989B]">Kệ</span>
                    <span className="text-right font-medium text-white">{selected.shelf}</span>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                    <span className="text-[#94989B]">Vị trí</span>
                    <span className="text-right font-medium text-white">{selected.slot}</span>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                    <span className="text-[#94989B]">Trạng thái kệ</span>
                    <StatusBadge label={selected.type} />
                  </div>
                  <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                    <span className="text-[#94989B]">SKU dự kiến</span>
                    <span className="text-right font-medium text-white">{selected.sku}</span>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                    <span className="text-[#94989B]">SKU planogram</span>
                    <span className="text-right font-medium text-white">
                      {selectedPlanogramCell?.sku ?? "Chưa có trong planogram"}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                    <span className="text-[#94989B]">Số lượng hiện tại</span>
                    <span className="text-right font-medium text-white">{currentFacing}</span>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                    <span className="text-[#94989B]">Số lượng tối thiểu</span>
                    <span className="text-right font-medium text-white">
                      {selectedPlanogramCell?.min ?? "—"}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                    <span className="text-[#94989B]">Số lượng tối đa</span>
                    <span className="text-right font-medium text-white">
                      {selectedPlanogramCell?.cap ?? "—"}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                    <span className="text-[#94989B]">Trạng thái xử lý</span>
                    <span className="text-right font-medium text-white">
                      {selected.resolutionStatus === "hệ thống nhận diện sai"
                        ? "Hệ thống nhận diện sai"
                        : selected.resolutionStatus}
                    </span>
                  </div>
                  {selected.reviewStatus === "confirmed" ||
                  selected.reviewStatus === "pending_review" ? (
                    <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                      <span className="text-[#94989B]">Xác nhận</span>
                      <span className="text-right font-medium text-white">
                        {selected.reviewStatus === "confirmed" ? "Đã chấp nhận" : "Chờ xác nhận"}
                      </span>
                    </div>
                  ) : null}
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
                  {linkedTask ? (
                    <div className="rounded-[3.2px] border border-info/35 bg-info/10 px-2.5 py-2 text-[11.5px] text-foreground">
                      <div className="flex justify-between gap-2">
                        <span className="font-medium text-white">Việc đang mở</span>
                        <span>
                          {linkedTask.employee} · {linkedTask.deadline}
                        </span>
                      </div>
                      <span className="mt-1 block text-[11px] text-[#94989B]">
                        Ưu tiên: {linkedTask.priority}
                      </span>
                      {linkedTask.note ? (
                        <p className="m-0 mt-1 text-[11px] text-[#A9ACB3]">{linkedTask.note}</p>
                      ) : null}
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
              </div>

              <div className="flex flex-wrap gap-2 border-t border-border-subtle bg-card px-5 py-3">
                {deriveQueueTab(selected) === "needs_action" &&
                selected.reviewStatus !== "confirmed" ? (
                  <Button
                    type="button"
                    disabled={acceptAlert.isPending}
                    onClick={() => {
                      acceptAlert.mutate(selected.id, {
                        onSuccess: (res) => {
                          if (!res) return
                          toast.success(
                            res.closed
                              ? "Đã chấp nhận & đóng cảnh báo"
                              : "Đã chấp nhận cảnh báo — vẫn cần xử lý",
                          )
                        },
                      })
                    }}
                  >
                    Chấp nhận cảnh báo
                  </Button>
                ) : selected.reviewStatus === "confirmed" ? (
                  <span className="inline-flex items-center rounded-[3.2px] border border-success/40 bg-success/10 px-2.5 py-1 text-[11.5px] font-medium text-success">
                    {deriveQueueTab(selected) === "needs_action"
                      ? "Đã chấp nhận · vẫn cần xử lý"
                      : "Đã chấp nhận cảnh báo"}
                  </span>
                ) : null}
                <Button type="button" variant="outline" onClick={() => setUpdateTarget(selected)}>
                  Cập nhật cảnh báo
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    openAssign(`${selected.shelf} · ${selected.slot} — ${selected.sku}`, {
                      alertId: selected.id,
                      shelf: selected.shelf,
                      slot: selected.slot,
                    })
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

      <UpdateAlertDialog
        open={updateTarget !== null}
        alert={updateTarget}
        onOpenChange={(open) => {
          if (!open) setUpdateTarget(null)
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
