import { Camera } from "@phosphor-icons/react"
import { parseShelfIds, type StaffShift, type StaffShiftStatus } from "@retaileye/shared"
import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"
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

  const currentStaff = shellData.storeInfo.staff
  const visibleSpotAudits = spotAudits.filter(
    (task) => task.status === "Mở" || task.status === "Đã nhận",
  )
  const items = segment === "today" ? data.shifts.today : data.shifts.week

  function handleShiftClick(shift: StaffShift) {
    if (shift.action === "capture") {
      const firstShelfId = parseShelfIds(shift.shelves)[0] ?? STAFF_UI.defaultShelfId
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

      {visibleSpotAudits.length > 0 ? (
        <div className="mt-4 flex flex-col gap-2">
          <div className="text-[12px] font-medium text-[#94989B]">Nhiệm vụ đột xuất</div>
          {visibleSpotAudits.map((task) => {
            const shelfLabel =
              task.shelves && task.shelves.length > 0 ? task.shelves.join(", ") : task.shelf
            const isMine = task.assignee === currentStaff
            return (
              <div
                key={task.id}
                className="rounded-[6px] border border-primary/40 bg-card px-3.5 py-3 shadow-[0_2px_8px_rgba(0,0,0,0.2)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-medium text-white">{shelfLabel}</span>
                  <span
                    className={cn(
                      "shrink-0 rounded-[4px] border px-2 py-0.5 text-[10.5px] font-medium",
                      task.status === "Mở"
                        ? "border-primary/30 bg-primary/10 text-primary"
                        : "border-[#CC8B37]/25 bg-[#CC8B37]/10 text-[#CC8B37]",
                    )}
                  >
                    {task.status}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 text-[12px] text-[#94989B]">
                  <span>Khung {task.timeSlot}</span>
                  <span>Hạn {task.deadline}</span>
                </div>
                {task.note ? (
                  <p className="mt-1 mb-0 text-[11.5px] text-foreground">{task.note}</p>
                ) : null}
                <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/60 pt-2">
                  {task.status === "Mở" ? (
                    <button
                      type="button"
                      disabled={acceptSpotAudit.isPending}
                      onClick={() => {
                        acceptSpotAudit.mutate(task.id, {
                          onSuccess: (res) => {
                            if (!res.ok) {
                              toast.error(res.reason)
                              return
                            }
                            toast.success("Đã nhận nhiệm vụ đột xuất")
                            void navigate({
                              to: "/staff/capture",
                              search: { taskId: task.id },
                            })
                          },
                        })
                      }}
                      className={staffButton({
                        variant: "primary",
                        size: "sm",
                        className: "w-full",
                      })}
                    >
                      Nhận
                    </button>
                  ) : (
                    <>
                      <span className="text-[11.5px] text-[#94989B]">
                        Người nhận: {task.assignee ?? "—"}
                      </span>
                      {isMine ? (
                        <button
                          type="button"
                          onClick={() => {
                            void navigate({
                              to: "/staff/capture",
                              search: { taskId: task.id },
                            })
                          }}
                          className={staffButton({ variant: "primary", size: "sm" })}
                        >
                          Chụp kiểm tra
                        </button>
                      ) : null}
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : null}

      {/* S1 Floating Action Button */}
      <button
        type="button"
        aria-label="Chụp nhanh"
        onClick={() => {
          void navigate({
            to: "/staff/capture",
            search: { mode: "qr", free: true },
          })
        }}
        className="fixed right-4 bottom-[calc(72px+max(0px,env(safe-area-inset-bottom)))] z-20 inline-flex h-[52px] w-[52px] items-center justify-center rounded-full bg-primary-fill text-white shadow-[0_6px_18px_rgba(0,0,0,0.4)] transition-colors hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Camera size={22} weight="thin" />
      </button>
    </section>
  )
}
