import { computeNeededCount } from "@retaileye/shared"
import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { STAFF_STATUS_META } from "@/mock-data/staff/ui"
import { useRefillRunQuery } from "../api/use-staff-queries"
import { staffButton } from "./staff-button"

export interface StaffRefillRunPageProps {
  shiftId?: string
  view?: "pick" | "shelf"
}

export function StaffRefillRunPage({
  shiftId,
  view: initialTab = "pick",
}: StaffRefillRunPageProps) {
  const navigate = useNavigate()
  const { data: run } = useRefillRunQuery(shiftId)
  const [tab, setTab] = useState<"pick" | "shelf">(initialTab)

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
        shelf: queue[0]?.shelf,
        queue: JSON.stringify(queue),
        back: "s3",
      },
    })
  }

  return (
    <section aria-label="Lượt châm của ca" className="flex flex-col gap-3 pb-20">
      <div className="flex items-center justify-between gap-2 rounded-[4px] border border-border bg-card px-3.5 py-2.5">
        <span className="text-[12.5px] font-normal text-foreground">
          Đã chụp {run.capturedCount}/{run.shelfCount} kệ
        </span>
        <span className="text-[12.5px] font-medium text-white">{run.totalCells} ô cần châm</span>
      </div>

      <div
        role="tablist"
        aria-label="Chế độ xem lượt châm"
        className="grid grid-cols-2 gap-[3px] rounded-[3.2px] border border-border bg-card p-[3px]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "pick"}
          onClick={() => setTab("pick")}
          className={cn(
            "rounded-[2.5px] px-2.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
            tab === "pick"
              ? "bg-primary-fill text-white"
              : "bg-transparent text-foreground hover:text-white",
          )}
        >
          Lấy hàng ({run.pickRows.length})
        </button>
        <button
          type="button"
          role="tab"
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
            {run.capturedCount === 0
              ? "Hãy chụp các kệ trong ca trước khi mở lượt châm."
              : "Tất cả ô trên các kệ đã chụp đều đạt chuẩn."}
          </p>
        </div>
      ) : tab === "pick" ? (
        <div className="flex flex-col gap-2">
          {run.pickRows.map((row) => (
            <div
              key={row.sku}
              className="rounded-[4px] border border-border bg-card px-3.5 py-3 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: row.skuColor }}
                    aria-hidden="true"
                  />
                  <span className="truncate text-[13.5px] font-medium text-white">{row.sku}</span>
                </div>
                <span className="shrink-0 text-[12px] font-medium text-[#94989B]">
                  {row.locations.length} vị trí
                </span>
              </div>
              <div className="mt-1 text-[12px] font-normal text-white">
                Cần lấy: {row.totalNeeded} món
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {row.locations.map((loc) => (
                  <span
                    key={`${loc.shelf}-${loc.pos}`}
                    className="inline-flex items-center rounded-[3.2px] border border-border bg-[#343A4B] px-2 py-0.5 text-[11.5px] font-normal text-foreground"
                  >
                    {loc.shelf} · {loc.pos} (thiếu {loc.neededCount}, hiện {loc.facing})
                  </span>
                ))}
              </div>
            </div>
          ))}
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
                          Thiếu {computeNeededCount(cell.facing, cell.status)} món ({cell.facing})
                        </div>
                      </div>
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                          meta.badgeClass,
                        )}
                      >
                        {meta.label}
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
            onClick={handleStartRefill}
            className={staffButton({ className: "w-full" })}
          >
            Bắt đầu châm ({run.totalCells} ô)
          </button>
        </div>
      ) : null}
    </section>
  )
}
