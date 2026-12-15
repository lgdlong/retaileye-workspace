import { parseShelfIds, type StaffShift, type StaffShiftStatus } from "@retaileye/shared"
import { useNavigate } from "@tanstack/react-router"
import { Zap } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { useAcceptSpotAuditMutation } from "../api/use-staff-mutations"
import { useShiftsQuery, useSpotAuditsQuery, useStaffShellQuery } from "../api/use-staff-queries"
import { staffButton } from "./staff-button"

function shiftPillClass(status: StaffShiftStatus): string {
  if (status === "Đã xong") return "bg-[#4BBF73]/10 text-[#4BBF73] border-[#4BBF73]/20"
  if (status === "Đang làm") return "bg-[#CC8B37]/10 text-[#CC8B37] border-[#CC8B37]/20"
  return "bg-[#7F838E]/10 text-[#94989B] border-[#7F838E]/20"
}

export function StaffShiftsPage() {
  const navigate = useNavigate()
  const { data } = useShiftsQuery()
  const { data: shellData } = useStaffShellQuery()
  const { data: spotAudits } = useSpotAuditsQuery()
  const acceptSpotAudit = useAcceptSpotAuditMutation()
  const [segment, setSegment] = useState<"today" | "week">("today")
  const [spotError, setSpotError] = useState<string | null>(null)

  const currentStaff = shellData.storeInfo.staff
  const visibleSpotAudits = spotAudits.filter(
    (task) => task.status === "Mở" || task.status === "Đã nhận",
  )
  const items = segment === "today" ? data.shifts.today : data.shifts.week

  function openCapture(shift?: StaffShift) {
    const shelfIds = shift ? parseShelfIds(shift.shelves) : []
    const shelfId = shelfIds.find((id) => !data.capturedShelves[id]) ?? shelfIds[0]
    void navigate({
      to: "/staff/capture",
      search: {
        ...(shift ? { shiftId: shift.id } : {}),
        ...(shelfId ? { shelf: shelfId } : {}),
      },
    })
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
        {items.length === 0 ? (
          <div className="mt-12 flex flex-col items-center gap-2.5 text-center">
            <p className="m-0 text-[14px] text-[#A9ACB3]">Hôm nay chưa có ca nào được giao</p>
            <button
              type="button"
              onClick={() => {
                void navigate({
                  to: "/staff/capture",
                  search: { mode: "qr", free: true },
                })
              }}
              className={staffButton({ variant: "secondary" })}
            >
              Chụp tự do
            </button>
          </div>
        ) : (
          items.map((shift) => (
            <div
              key={shift.id}
              className={cn(
                "w-full rounded-[4px] border bg-card px-3.5 py-3 shadow-sm transition-colors",
                shift.urgent ? "border-primary" : "border-border",
              )}
            >
              <button
                type="button"
                onClick={() => openCapture(shift)}
                aria-label={`${shift.title ?? shift.titlePrefix ?? "Ca"} ${shift.shelves}`}
                className="w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5 text-[13.5px] font-medium text-white">
                    {shift.urgent ? (
                      <Zap size={16} color="#CC8B37" strokeWidth={2} className="shrink-0" />
                    ) : null}
                    <span>
                      {shift.title ?? `${shift.titlePrefix ?? ""}${shift.countdown ?? ""}`}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                      shiftPillClass(shift.status),
                    )}
                  >
                    {shift.status}
                  </span>
                </div>

                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="text-[12px] text-[#94989B]">{shift.shelves}</span>
                  <span className="text-[12px] text-[#94989B]">{shift.progress}</span>
                </div>
              </button>

              {shift.status === "Đang làm" ? (
                <div className="mt-2.5 border-t border-border/60 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      void navigate({
                        to: "/staff/refill-run",
                        search: { shiftId: shift.id },
                      })
                    }}
                    aria-label={`Lượt châm của ca ${shift.id}`}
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
          ))
        )}

        {visibleSpotAudits.length > 0 ? (
          <div className="mt-4 flex flex-col gap-2">
            <div className="text-[12px] font-medium text-[#94989B]">Nhiệm vụ đột xuất</div>
            {spotError ? <p className="m-0 text-[12px] text-[#D9534F]">{spotError}</p> : null}
            {visibleSpotAudits.map((task) => {
              const shelfLabel =
                task.shelves && task.shelves.length > 0 ? task.shelves.join(", ") : task.shelf
              const isOpen = task.status === "Mở"
              const isMine = task.assignee === currentStaff
              const rawFirstShelf = task.shelves?.[0] ?? task.shelf
              const firstShelfId = rawFirstShelf
                .replace(/\s*\(.*\)$/, "")
                .split(",")[0]
                ?.trim()
              return (
                <div
                  key={task.id}
                  className="rounded-[6px] border border-primary/40 bg-card px-3.5 py-3 shadow-[0_2px_8px_rgba(0,0,0,0.2)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0 flex-1 text-[13.5px] font-medium text-white">
                      {shelfLabel}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium",
                        isOpen
                          ? "border-primary/30 bg-primary/10 text-primary"
                          : "border-[#CC8B37]/25 bg-[#CC8B37]/10 text-[#CC8B37]",
                      )}
                    >
                      {task.status}
                    </span>
                  </div>
                  <div className="mt-1.5 text-[12px] text-[#94989B]">
                    Khung {task.timeSlot} · Hạn {task.deadline}
                  </div>
                  {isOpen ? (
                    <button
                      type="button"
                      disabled={acceptSpotAudit.isPending}
                      onClick={() => {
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
                      }}
                      aria-label={`Nhận nhiệm vụ ${task.id}`}
                      className={staffButton({
                        variant: "primary",
                        size: "sm",
                        className: "mt-2.5 w-full",
                      })}
                    >
                      Nhận
                    </button>
                  ) : (
                    <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/60 pt-2">
                      <span className="text-[12px] text-[#94989B]">
                        Người nhận: {task.assignee ?? "—"}
                      </span>
                      {isMine ? (
                        <button
                          type="button"
                          onClick={() => {
                            void navigate({
                              to: "/staff/capture",
                              search: {
                                taskId: task.id,
                                ...(firstShelfId ? { shelf: firstShelfId } : {}),
                              },
                            })
                          }}
                          aria-label={`Chụp kiểm tra ${task.id}`}
                          className={staffButton({ variant: "primary", size: "sm" })}
                        >
                          Chụp kiểm tra
                        </button>
                      ) : null}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ) : null}
      </div>
    </section>
  )
}
