import { computeNeededCount, parseTaskCell, type Task } from "@retaileye/shared"
import { useNavigate } from "@tanstack/react-router"
import { CheckCircle2, Search, X } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { STAFF_STATUS_META } from "@/mock-data/staff/ui"
import type { StaffAlertsSearch } from "@/lib/route-search"
import { staffStore } from "../api/staff-store"
import { useAlertsQuery, useAssignedTasksQuery, useShelfCellsQuery } from "../api/use-staff-queries"
import { BackroomSheet, type BackroomTarget } from "./backroom-sheet"
import { ShelfGrid } from "./shelf-grid"
import { staffButton } from "./staff-button"

export type StaffAlertsPageProps = StaffAlertsSearch

type AlertFilter = NonNullable<StaffAlertsSearch["filter"]>

const FILTER_CHIPS: ReadonlyArray<{ key: AlertFilter; label: string }> = [
  { key: "all", label: "Tất cả" },
  { key: "empty", label: "Trống" },
  { key: "wrong", label: "Sai SKU" },
  { key: "pending_approval", label: "Chờ duyệt" },
]

export function StaffAlertsPage({
  view = "pending",
  filter = "all",
  q = "",
  alert: alertId,
}: StaffAlertsPageProps) {
  const navigate = useNavigate()
  const { data: alertsData } = useAlertsQuery()
  const alerts = alertsData.alerts
  const { data: assignedTasksData } = useAssignedTasksQuery()
  const assignedTasks = assignedTasksData?.tasks ?? []

  const [backroomTarget, setBackroomTarget] = useState<BackroomTarget | null>(null)

  const selectedAlert = alertId ? alerts.find((a) => a.id === alertId) : undefined
  const detailShelfId = selectedAlert?.shelf ?? "Kệ 3"
  const { data: shelfData } = useShelfCellsQuery(detailShelfId)

  const pendingCount = alerts.filter((a) => a.tab === "pending").length

  function openAssignedTask(task: Task) {
    const cell = parseTaskCell(task)
    if (!cell) return
    const shelfCell = staffStore.cellsFor(cell.shelfId).find((c) => c.pos === cell.pos)
    void navigate({
      to: "/staff/tasks",
      search: {
        shelf: cell.shelfId,
        queue: JSON.stringify([
          {
            shelf: cell.shelfId,
            pos: cell.pos,
            sku: shelfCell?.sku ?? task.target.split("—")[1]?.trim() ?? "",
            facing: shelfCell?.facing ?? "0/4",
          },
        ]),
        back: "s3",
      },
    })
  }

  if (alertId && !selectedAlert) {
    return (
      <section
        aria-label="Chi tiết cảnh báo"
        className="flex flex-1 flex-col items-center justify-center py-16 text-center"
      >
        <p className="m-0 text-[14px] text-[#A9ACB3]">Không tìm thấy cảnh báo</p>
      </section>
    )
  }

  if (selectedAlert) {
    const meta = STAFF_STATUS_META[selectedAlert.status]
    const StatusIcon = meta.icon
    const isDone = selectedAlert.status === "ok"
    const needed = computeNeededCount(selectedAlert.facing, selectedAlert.status)
    return (
      <section aria-label="Chi tiết cảnh báo" className="flex flex-col gap-3 pb-4">
        <ShelfGrid cells={shelfData.cells} highlightPos={selectedAlert.pos} />

        <div className="rounded-[4px] border border-border bg-card px-3.5 py-3 shadow-sm">
          <div className="text-[13.5px] font-medium text-white">
            {selectedAlert.sku} · số lượng {selectedAlert.facing}
          </div>
          <div className="mt-1.5 flex items-center gap-1">
            <StatusIcon size={13} color={meta.color} strokeWidth={2.5} />
            <span className="text-[13.5px] font-medium" style={{ color: meta.color }}>
              {meta.label}
            </span>
          </div>
          {!isDone && needed > 0 ? (
            <div className="mt-1.5 text-[13.5px] font-medium text-white">
              Cần lấy: {needed} món ({selectedAlert.sku})
            </div>
          ) : null}
          <div className="mt-1.5 text-[12px] text-[#94989B]">{selectedAlert.duration}</div>
        </div>

        <div className="rounded-[4px] border border-border bg-card px-3.5 py-3 shadow-sm">
          <div className="text-[13.5px] font-medium text-white">Lịch sử ô này</div>
          <div className="mt-1 flex flex-col">
            {selectedAlert.history.map((h, idx) => {
              const hMeta = STAFF_STATUS_META[h.status]
              const HistoryIcon = hMeta.icon
              return (
                <div
                  key={`${h.time}-${idx}`}
                  className="flex items-center justify-between py-1 text-[12.5px]"
                >
                  <span className="text-[12px] text-[#94989B]">{h.time}</span>
                  <span className="inline-flex items-center gap-1">
                    <HistoryIcon size={12} color={hMeta.color} strokeWidth={2.5} />
                    <span className="font-medium" style={{ color: hMeta.color }}>
                      {h.label}
                    </span>
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {!isDone ? (
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => {
                const shiftId = staffStore.activeShiftId(selectedAlert.shelf)
                void navigate({
                  to: "/staff/refill-run",
                  search: shiftId ? { shiftId } : {},
                })
              }}
              className={staffButton({ className: "w-full" })}
            >
              {needed > 0 ? `Chuẩn bị hàng (${needed} món)` : "Chuẩn bị hàng"}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  void navigate({
                    to: "/staff/capture",
                    search: {
                      shelf: selectedAlert.shelf,
                      mode: "camera",
                    },
                  })
                }}
                className={staffButton({ variant: "secondary" })}
              >
                Chụp Before
              </button>
              <button
                type="button"
                onClick={() =>
                  setBackroomTarget({
                    shelf: selectedAlert.shelf,
                    pos: selectedAlert.pos,
                    sku: selectedAlert.sku,
                  })
                }
                className={staffButton({ variant: "secondary" })}
              >
                Báo hết kho
              </button>
            </div>
          </div>
        ) : null}

        <BackroomSheet
          open={Boolean(backroomTarget)}
          onOpenChange={(open) => {
            if (!open) setBackroomTarget(null)
          }}
          target={backroomTarget}
          onSubmitted={(sku, qty) => toast.success(`Đã báo hết kho ${sku} (${qty})`)}
        />
      </section>
    )
  }

  const normalizedQuery = q.trim().toLowerCase()
  const filtered = alerts.filter((a) => {
    if (a.tab !== view) return false
    if (filter === "empty" && a.status !== "empty") return false
    if (filter === "wrong" && a.status !== "wrong") return false
    if (filter === "pending_approval" && !a.pendingApproval) return false
    if (normalizedQuery) {
      const hay = `${a.shelf} ${a.pos} ${a.sku}`.toLowerCase()
      if (!hay.includes(normalizedQuery)) return false
    }
    return true
  })

  return (
    <section aria-label="Cảnh báo" className="flex flex-col gap-3 pb-4">
      <div className="relative">
        <Search
          size={16}
          color="#7F838E"
          strokeWidth={2}
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
        />
        <input
          type="text"
          value={q}
          onChange={(e) => {
            const next = e.target.value
            void navigate({
              to: "/staff/alerts",
              search: {
                view,
                filter,
                q: next || undefined,
              },
              replace: true,
            })
          }}
          placeholder="Tìm SKU hoặc tên kệ..."
          aria-label="Tìm SKU hoặc tên kệ"
          className="h-9 w-full rounded-[4px] border border-border bg-card py-1.5 pr-9 pl-9 text-[13.2px] text-white outline-none placeholder:text-[#7F838E] focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
        />
        {q ? (
          <button
            type="button"
            aria-label="Xóa tìm kiếm"
            onClick={() => {
              void navigate({
                to: "/staff/alerts",
                search: { view, filter, q: undefined },
                replace: true,
              })
            }}
            className="absolute top-1/2 right-2 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#A9ACB3] hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X size={16} color="#A9ACB3" strokeWidth={2} />
          </button>
        ) : null}
      </div>

      <div
        className="grid grid-cols-2 gap-1 rounded-[4px] border border-border bg-card p-1"
        role="tablist"
        aria-label="Trạng thái"
      >
        <button
          type="button"
          role="tab"
          aria-selected={view === "pending"}
          onClick={() => {
            void navigate({
              to: "/staff/alerts",
              search: { view: "pending", filter, q: q || undefined },
            })
          }}
          className={cn(
            "cursor-pointer rounded-[3px] py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
            view === "pending"
              ? "bg-primary-fill text-white"
              : "bg-transparent text-[#94989B] hover:text-foreground",
          )}
        >
          Cần xử lý ({pendingCount})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "done"}
          onClick={() => {
            void navigate({
              to: "/staff/alerts",
              search: { view: "done", filter, q: q || undefined },
            })
          }}
          className={cn(
            "cursor-pointer rounded-[3px] py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
            view === "done"
              ? "bg-primary-fill text-white"
              : "bg-transparent text-[#94989B] hover:text-foreground",
          )}
        >
          Đã xong
        </button>
      </div>

      <div
        className="flex gap-1.5 overflow-x-auto pb-0.5"
        role="group"
        aria-label="Bộ lọc cảnh báo"
      >
        {FILTER_CHIPS.map((chip) => {
          const active = filter === chip.key
          return (
            <button
              key={chip.key}
              type="button"
              aria-pressed={active}
              onClick={() => {
                void navigate({
                  to: "/staff/alerts",
                  search: { view, filter: chip.key, q: q || undefined },
                })
              }}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center rounded-full border px-2.5 text-[11.5px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                active
                  ? "border-primary bg-primary/16 text-white"
                  : "border-border bg-card text-foreground hover:border-[#94989B]",
              )}
            >
              {chip.label}
            </button>
          )
        })}
      </div>

      {view === "pending" && assignedTasks.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="text-[12px] font-medium text-[#94989B]">
            Việc được giao ({assignedTasks.length})
          </div>
          {assignedTasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => openAssignedTask(task)}
              aria-label={`Việc được giao ${task.target}`}
              className="flex w-full cursor-pointer flex-col gap-1 rounded-[4px] border border-primary/40 bg-card px-3.5 py-3 text-left shadow-sm transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[13.5px] font-medium text-white">{task.target}</span>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                    task.priority === "Gấp"
                      ? "bg-[#D9534F]/20 text-[#D9534F]"
                      : "bg-[#1F9BCF]/20 text-[#1F9BCF]",
                  )}
                >
                  {task.priority}
                </span>
              </div>
              {task.note ? <span className="text-[12px] text-[#94989B]">{task.note}</span> : null}
              <span className="text-[12px] text-[#94989B]">Hạn {task.deadline}</span>
            </button>
          ))}
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        {filtered.length === 0 ? (
          <div className="mt-12 flex flex-col items-center gap-2.5 text-center">
            <CheckCircle2 size={32} color="#4BBF73" strokeWidth={2} />
            <p className="m-0 text-[14px] text-[#A9ACB3]">
              {view === "pending"
                ? "Không còn cảnh báo nào"
                : "Chưa có việc nào hoàn thành hôm nay"}
            </p>
          </div>
        ) : (
          filtered.map((a) => {
            const meta = STAFF_STATUS_META[a.status]
            const StatusIcon = meta.icon
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => {
                  void navigate({
                    to: "/staff/alerts",
                    search: { view, filter, q: q || undefined, alert: a.id },
                  })
                }}
                aria-label={`${a.shelf} ${a.pos} ${a.sku}`}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-[4px] border border-border bg-card px-3.5 py-3 text-left shadow-sm transition-colors hover:border-[#94989B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[6px] border-[1.5px] bg-[#151922]"
                  style={{ borderColor: meta.color }}
                >
                  <StatusIcon size={16} color={meta.color} strokeWidth={2.5} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[13.5px] font-medium text-white">
                      {a.shelf} · {a.pos}
                    </span>
                    {a.pendingApproval ? (
                      <span className="shrink-0 rounded-full bg-[#CC8B37]/20 px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-[#CC8B37]">
                        Chờ duyệt
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-0.5 truncate text-[12px] text-[#94989B]">{a.sku}</div>
                  <div className="mt-0.5 text-[12px] font-medium" style={{ color: meta.color }}>
                    {meta.label} · {a.time}
                  </div>
                </div>
              </button>
            )
          })
        )}
      </div>
    </section>
  )
}
