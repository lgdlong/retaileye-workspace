import { parseShelfIds, type StaffShift, type StaffShiftStatus } from "@retaileye/shared"
import { useNavigate } from "@tanstack/react-router"
import { Zap } from "lucide-react"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { STAFF_UI } from "@/mock-data/staff/ui"
import { useAcceptSpotAuditMutation } from "../api/use-staff-mutations"
import { useShiftsQuery, useSpotAuditsQuery, useStaffShellQuery } from "../api/use-staff-queries"
import { staffButton } from "./staff-button"

function deriveShiftDisplay(
  shift: StaffShift,
  capturedShelves: Readonly<Record<string, boolean>>,
): { progress: string; status: StaffShiftStatus; badgeClass: string } {
  if (shift.action !== "capture") {
    return {
      progress: shift.progress,
      status: shift.status,
      badgeClass:
        shift.status === "Đã xong"
          ? "bg-[#4BBF73]/10 text-[#4BBF73] border-[#4BBF73]/20"
          : "bg-[#7F838E]/10 text-[#94989B] border-[#7F838E]/18",
    }
  }

  const shelfIds = parseShelfIds(shift.shelves)
  const total = shelfIds.length
  const done = shelfIds.filter((id) => Boolean(capturedShelves[id])).length
  const progress = `${done}/${total} kệ chụp`

  if (done === total && total > 0) {
    return {
      progress,
      status: "Đã xong",
      badgeClass: "bg-[#4BBF73]/10 text-[#4BBF73] border-[#4BBF73]/20",
    }
  }
  if (done > 0) {
    return {
      progress,
      status: "Đang làm",
      badgeClass: "bg-[#CC8B37]/10 text-[#CC8B37] border-[#CC8B37]/20",
    }
  }
  return {
    progress,
    status: "Chưa chụp",
    badgeClass: "bg-[#7F838E]/10 text-[#94989B] border-[#7F838E]/18",
  }
}

export function StaffShiftsPage() {
  const navigate = useNavigate()
  const { data } = useShiftsQuery()
  const { data: shellData } = useStaffShellQuery()
  const { data: spotAudits } = useSpotAuditsQuery()
  const acceptSpotAudit = useAcceptSpotAuditMutation()
  const [segment, setSegment] = useState<"today" | "week">("today")
  const [spotError, setSpotError] = useState<string | null>(null)
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30_000)
    return () => clearInterval(timer)
  }, [])

  function formatCountdown(deadlineIso: string | null | undefined): string | null {
    if (!deadlineIso) return null
    const target = new Date(deadlineIso).getTime()
    if (Number.isNaN(target)) return null
    const diffSec = Math.max(0, Math.floor((target - nowMs) / 1000))
    if (diffSec === 0) return "Hết hạn"
    if (diffSec >= 86_400) return null
    const hrs = Math.floor(diffSec / 3600)
    const mins = Math.floor((diffSec % 3600) / 60)
    return hrs > 0 ? `còn ${hrs}g${String(mins).padStart(2, "0")}p` : `còn ${mins}p`
  }

  const currentStaff = shellData.storeInfo.staff
  const visibleSpotAudits = spotAudits.filter(
    (task) => task.status === "Mở" || task.status === "Đã nhận",
  )
  const items = segment === "today" ? data.shifts.today : data.shifts.week
  const spotCards = segment === "today" ? visibleSpotAudits : []

  function acceptAndOpen(task: (typeof visibleSpotAudits)[number], firstShelfId: string | null) {
    setSpotError(null)
    acceptSpotAudit.mutate(task.id, {
      onSuccess: (res) => {
        if (!res.ok) {
          setSpotError(res.reason)
          return
        }
        void navigate({
          to: "/staff/capture",
          search: {
            taskId: task.id,
            ...(firstShelfId ? { shelf: firstShelfId } : {}),
          },
        })
      },
    })
  }

  function handleShiftClick(shift: StaffShift) {
    if (shift.action === "capture") {
      const shelfIds = parseShelfIds(shift.shelves)
      const firstShelfId =
        shelfIds.find((id) => !data.capturedShelves[id]) ?? shelfIds[0] ?? STAFF_UI.defaultShelfId
      void navigate({
        to: "/staff/capture",
        search: { shelf: firstShelfId, mode: "qr", free: false },
      })
      return
    }
    toast.success(STAFF_UI.toasts.shiftDone)
  }

  return (
    <section aria-label="Ca kiểm tra" className="flex flex-col gap-3 pb-16">
      <div
        role="tablist"
        aria-label="Lọc theo thời gian"
        className="grid grid-cols-2 gap-[3px] rounded-[3.2px] border border-border bg-card p-[3px]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={segment === "today"}
          onClick={() => setSegment("today")}
          className={cn(
            "rounded-[2.5px] px-2.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
            segment === "today"
              ? "bg-primary-fill text-white"
              : "bg-transparent text-foreground hover:text-white",
          )}
        >
          Hôm nay
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={segment === "week"}
          onClick={() => setSegment("week")}
          className={cn(
            "rounded-[2.5px] px-2.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
            segment === "week"
              ? "bg-primary-fill text-white"
              : "bg-transparent text-foreground hover:text-white",
          )}
        >
          Tuần này
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        {spotError ? <p className="m-0 text-[12px] text-[#D9534F]">{spotError}</p> : null}
        {spotCards.map((task) => {
          const shelfLabel =
            task.shelves && task.shelves.length > 0 ? task.shelves.join(", ") : task.shelf
          const isOpen = task.status === "Mở"
          const isMine = task.assignee === currentStaff
          const rawFirstShelf = task.shelves?.[0] ?? task.shelf
          const firstShelfId =
            rawFirstShelf
              .replace(/\s*\(.*\)$/, "")
              .split(",")[0]
              ?.trim() ?? null
          const totalShelves = task.shelves?.length ?? 0
          const capturedCount = task.capturedShelves?.length ?? 0
          const countdown = formatCountdown(task.deadlineIso)
          return (
            <div
              key={task.id}
              className="w-full rounded-[4px] border border-primary bg-card px-3.5 py-3 shadow-sm transition-colors"
            >
              <button
                type="button"
                disabled={isOpen || !isMine}
                onClick={() => {
                  if (!isMine) return
                  void navigate({
                    to: "/staff/capture",
                    search: {
                      taskId: task.id,
                      ...(firstShelfId ? { shelf: firstShelfId } : {}),
                    },
                  })
                }}
                aria-label={`Đột xuất ${shelfLabel}`}
                className="w-full cursor-pointer text-left disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5 text-[13.5px] font-medium text-white">
                    <Zap size={16} color="#CC8B37" strokeWidth={2} className="shrink-0" />
                    <span>Đột xuất · {countdown ?? task.deadline}</span>
                  </div>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                      isOpen
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : "border-[#CC8B37]/25 bg-[#CC8B37]/10 text-[#CC8B37]",
                    )}
                  >
                    {isOpen ? "Chưa chụp" : "Đang làm"}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="text-[12px] text-[#94989B]">{shelfLabel}</span>
                  <span className="text-[12px] text-[#94989B]">
                    {capturedCount}/{totalShelves} kệ chụp
                  </span>
                </div>
              </button>
              {isOpen ? (
                <button
                  type="button"
                  disabled={acceptSpotAudit.isPending}
                  onClick={() => acceptAndOpen(task, firstShelfId)}
                  aria-label={`Nhận nhiệm vụ ${task.id}`}
                  className={staffButton({
                    variant: "primary",
                    size: "sm",
                    className: "mt-2.5 w-full",
                  })}
                >
                  Nhận
                </button>
              ) : !isMine ? (
                <div className="mt-2.5 border-t border-border/60 pt-2 text-[12px] text-[#94989B]">
                  Người nhận: {task.assignee ?? "—"}
                </div>
              ) : null}
            </div>
          )
        })}
        {items.map((shift) => {
          const display = deriveShiftDisplay(shift, data.capturedShelves)
          return (
            <div
              key={shift.id}
              className={cn(
                "w-full rounded-[4px] border bg-card px-3.5 py-3 shadow-sm transition-colors",
                shift.urgent ? "border-primary" : "border-border",
              )}
            >
              <button
                type="button"
                onClick={() => handleShiftClick(shift)}
                className="w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[13.5px] font-medium text-white">
                    {shift.urgent && shift.titlePrefix && shift.countdown ? (
                      <span>
                        {shift.titlePrefix}
                        <span className="font-medium text-warning">{shift.countdown}</span>
                      </span>
                    ) : (
                      <span>{shift.title}</span>
                    )}
                  </div>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                      display.badgeClass,
                    )}
                  >
                    {display.status}
                  </span>
                </div>

                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="text-[12px] text-[#94989B]">{shift.shelves}</span>
                  <span className="text-[12px] text-[#94989B]">{display.progress}</span>
                </div>
              </button>

              {display.status === "Đang làm" ? (
                <div className="mt-2.5 border-t border-border/60 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      void navigate({
                        to: "/staff/refill-run",
                        search: { shiftId: shift.id },
                      })
                    }}
                    className={staffButton({
                      variant: "secondary",
                      size: "sm",
                      className: "w-full",
                    })}
                  >
                    Lượt châm của ca
                  </button>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
    </section>
  )
}
