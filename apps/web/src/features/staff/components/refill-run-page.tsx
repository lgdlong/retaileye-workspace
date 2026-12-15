import { computeNeededCount, deriveShiftPhase, nextUncapturedShelf } from "@retaileye/shared"
import { useNavigate } from "@tanstack/react-router"
import { RotateCcw } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { STAFF_STATUS_META } from "@/mock-data/staff/ui"
import { staffStore } from "../api/staff-store"
import { useRefillRunQuery, useSpotAuditsQuery } from "../api/use-staff-queries"
import { staffButton } from "./staff-button"

export interface StaffRefillRunPageProps {
  shiftId?: string
  taskId?: string
  view?: "pick" | "shelf"
}

export function StaffRefillRunPage({
  shiftId,
  taskId,
  view: initialTab = "pick",
}: StaffRefillRunPageProps) {
  const navigate = useNavigate()
  const effectiveShiftId = shiftId ?? staffStore.activeShiftId()
  const { data: spotAudits } = useSpotAuditsQuery()
  const activeTask = taskId ? spotAudits.find((t) => t.id === taskId) : undefined
  const {
    data: run,
    isRefetching,
    refetch,
  } = useRefillRunQuery(effectiveShiftId ?? undefined, activeTask?.shelves)
  const captured = staffStore.listCapturedShelves()
  const [tab, setTab] = useState<"pick" | "shelf">(initialTab)
  const [picked, setPicked] = useState<Record<string, boolean>>(() =>
    staffStore.listPicked(effectiveShiftId ?? ""),
  )

  const phase = deriveShiftPhase(run)
  const nextShelf = nextUncapturedShelf(run.shelfIds, captured)
  const remainingShelves = run.shelfIds.filter((id) => !captured[id])
  const pickedCount = run.pickRows.filter((row) => picked[row.sku]).length

  function togglePicked(sku: string) {
    const id = effectiveShiftId ?? ""
    const next = !picked[sku]
    setPicked((prev) => {
      const copy = { ...prev }
      if (next) copy[sku] = true
      else delete copy[sku]
      return copy
    })
    staffStore.setPicked(id, sku, next)
  }

  function handleStartRefill() {
    const queue = run.shelfRows.flatMap((row) =>
      row.cells.map((cell) => ({
        shelf: row.shelf,
        pos: cell.pos,
        sku: cell.sku,
        facing: cell.facing,
      })),
    )
    if (queue.length === 0) return
    void navigate({
      to: "/staff/tasks",
      search: {
        queue: JSON.stringify(queue),
        back: "s3",
        ...(effectiveShiftId ? { shiftId: effectiveShiftId } : {}),
        ...(activeTask && activeTask.status !== "Hoàn tất" ? { taskId: activeTask.id } : {}),
      },
    })
  }

  function handleCaptureNext() {
    if (!nextShelf) return
    void navigate({
      to: "/staff/capture",
      search: {
        shelf: nextShelf,
        mode: "camera",
        ...(effectiveShiftId ? { shiftId: effectiveShiftId } : {}),
        ...(activeTask && activeTask.status !== "Hoàn tất" ? { taskId: activeTask.id } : {}),
      },
    })
  }

  return (
    <section aria-label="Lượt châm của ca" className="flex flex-col gap-3 pb-20">
      <div className="flex items-center justify-between gap-2 rounded-[4px] border border-border bg-card px-3.5 py-2.5">
        <span className="text-[12.5px] font-normal text-foreground">
          Đã chụp {run.capturedCount}/{run.shelfCount} kệ
        </span>
        <div className="flex items-center gap-2.5">
          <span className="text-[12.5px] font-medium text-white">{run.totalCells} ô cần châm</span>
          <button
            type="button"
            aria-label="Làm mới lượt châm"
            disabled={isRefetching}
            onClick={() => void refetch()}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#94989B] transition-colors hover:bg-secondary hover:text-white disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <RotateCcw
              size={14}
              strokeWidth={2}
              className={cn(isRefetching && "animate-spin")}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {phase === "capturing" ? (
        <div className="flex flex-col gap-2 rounded-[4px] border border-[#CC8B37] bg-card px-3.5 py-3">
          <div className="text-[14px] font-medium text-white">
            Còn {remainingShelves.length} kệ chưa chụp
          </div>
          <p className="m-0 text-[12.5px] font-normal text-[#94989B]">
            {remainingShelves.join(", ")} vẫn được giữ lại. Chụp tiếp để gộp đủ hàng và chỉ đi kho
            một lần.
          </p>
          <button
            type="button"
            aria-label={`Chụp ${nextShelf ?? ""}`}
            onClick={handleCaptureNext}
            className={staffButton({ className: "w-full" })}
          >
            Chụp tiếp
          </button>
        </div>
      ) : (
        <>
          <div
            role="tablist"
            aria-label="Chế độ xem lượt châm"
            className="grid grid-cols-2 gap-[3px] rounded-[3.2px] border border-border bg-card p-[3px]"
          >
            <button
              type="button"
              role="tab"
              aria-label="Lấy hàng"
              aria-selected={tab === "pick"}
              onClick={() => setTab("pick")}
              className={cn(
                "rounded-[2.5px] px-2.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                tab === "pick"
                  ? "bg-primary-fill text-white"
                  : "bg-transparent text-foreground hover:text-white",
              )}
            >
              Lấy hàng ({pickedCount}/{run.pickRows.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-label="Theo kệ"
              aria-selected={tab === "shelf"}
              onClick={() => setTab("shelf")}
              className={cn(
                "rounded-[2.5px] px-2.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                tab === "shelf"
                  ? "bg-primary-fill text-white"
                  : "bg-transparent text-foreground hover:text-white",
              )}
            >
              Theo kệ ({run.shelfRows.length})
            </button>
          </div>

          {run.totalCells === 0 ? (
            <div className="rounded-[4px] border border-border bg-card px-4 py-6 text-center">
              <div className="text-[14px] font-medium text-white">Chưa có ô nào cần châm</div>
              <p className="mt-1 mb-0 text-[12.5px] font-normal text-[#94989B]">
                Tất cả ô trên các kệ đã chụp đều đạt chuẩn.
              </p>
            </div>
          ) : tab === "pick" ? (
            <div className="flex flex-col gap-2">
              {run.pickRows.map((row) => {
                const isPicked = Boolean(picked[row.sku])
                return (
                  <button
                    key={row.sku}
                    type="button"
                    role="checkbox"
                    aria-checked={isPicked}
                    aria-label={`${row.sku}, cần ${row.totalNeeded} món`}
                    onClick={() => togglePicked(row.sku)}
                    className="rounded-[4px] border border-border bg-card px-3.5 py-3 text-left shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: row.skuColor }}
                          aria-hidden="true"
                        />
                        <span
                          className={cn(
                            "truncate text-[13.5px] font-medium",
                            isPicked ? "text-[#7F838E] line-through" : "text-white",
                          )}
                        >
                          {row.sku}
                        </span>
                      </div>
                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] border text-[13px] font-medium",
                          isPicked
                            ? "border-[#4BBF73] bg-[#4BBF73] text-white"
                            : "border-border text-transparent",
                        )}
                        aria-hidden="true"
                      >
                        ✓
                      </span>
                    </div>
                    <div
                      className={cn(
                        "mt-1 text-[12px] font-normal",
                        isPicked ? "text-[#7F838E] line-through" : "text-white",
                      )}
                    >
                      Cần lấy: {row.totalNeeded} món
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {row.locations.map((loc) => (
                        <span
                          key={`${loc.shelf}-${loc.pos}`}
                          className={cn(
                            "inline-flex items-center rounded-[3.2px] border border-border bg-[#343A4B] px-2 py-0.5 text-[11.5px] font-normal",
                            isPicked ? "text-[#7F838E] line-through" : "text-foreground",
                          )}
                        >
                          {loc.shelf} · {loc.pos} (thiếu {loc.neededCount}, hiện {loc.facing})
                        </span>
                      ))}
                    </div>
                  </button>
                )
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {run.shelfRows.map((row) => (
                <div
                  key={row.shelf}
                  className="rounded-[4px] border border-border bg-card px-3.5 py-3 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-medium text-white">{row.shelf}</span>
                    <span className="text-[12px] font-normal text-[#94989B]">
                      {row.count}/{row.totalCells} ô cần châm
                    </span>
                  </div>
                  <div className="mt-2 flex flex-col gap-1.5">
                    {row.cells.map((cell) => {
                      const meta = STAFF_STATUS_META[cell.status]
                      return (
                        <div
                          key={`${row.shelf}-${cell.pos}`}
                          className="flex items-center justify-between gap-2 rounded-[3.2px] border border-border/60 bg-[#202634] px-2.5 py-2"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-[13px] font-medium text-white">
                              {cell.pos} · {cell.sku}
                            </div>
                            <div className="text-[11.5px] font-normal text-[#94989B]">
                              Thiếu {computeNeededCount(cell.facing, cell.status)} món (
                              {cell.facing})
                            </div>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium">
                            <meta.icon
                              size={12}
                              strokeWidth={2.5}
                              style={{ color: meta.color }}
                              aria-hidden="true"
                            />
                            <span style={{ color: meta.color }}>{meta.label}</span>
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {run.totalCells > 0 ? (
            <div className="fixed inset-x-0 bottom-[calc(56px+max(0px,env(safe-area-inset-bottom)))] z-10 border-t border-border bg-background/95 px-3.5 py-2.5 backdrop-blur">
              <button
                type="button"
                aria-label={`Châm kệ ${run.totalCells} ô`}
                onClick={handleStartRefill}
                className={staffButton({ className: "w-full" })}
              >
                Châm kệ ({run.totalCells} ô)
              </button>
            </div>
          ) : null}
        </>
      )}
    </section>
  )
}
