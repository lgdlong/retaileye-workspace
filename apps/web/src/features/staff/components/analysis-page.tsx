import type { SlotStatus, StaffShelfCell } from "@retaileye/shared"
import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet"
import { cn } from "@/lib/utils"
import { STAFF_STATUS_META, STAFF_UI } from "@/mock-data/staff/ui"
import { useShelfCellsQuery } from "../api/use-staff-queries"
import { BackroomSheet } from "./backroom-sheet"
import { ShelfGrid } from "./shelf-grid"

export interface StaffAnalysisPageProps {
  shelf?: string
}

const LEGEND_ORDER: readonly SlotStatus[] = ["ok", "low", "empty", "wrong", "unchecked"]

export function StaffAnalysisPage({ shelf = STAFF_UI.defaultShelfId }: StaffAnalysisPageProps) {
  const navigate = useNavigate()
  const shelfId = shelf.trim() || STAFF_UI.defaultShelfId
  const { data } = useShelfCellsQuery(shelfId)
  const { cells, storeInfo } = data

  const [selectedCell, setSelectedCell] = useState<StaffShelfCell | null>(null)
  const [backroomSku, setBackroomSku] = useState<string | null>(null)

  const counts: Record<SlotStatus, number> = {
    ok: 0,
    low: 0,
    empty: 0,
    wrong: 0,
    unchecked: 0,
  }
  for (const c of cells) {
    counts[c.status]++
  }

  const issueItems = cells.filter((c) => c.status === "empty" || c.status === "wrong")
  const unreadCount = counts.unchecked

  const selectedMeta = selectedCell ? STAFF_STATUS_META[selectedCell.status] : null

  return (
    <section aria-label="Kết quả phân tích" className="flex flex-col gap-3 pb-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] text-[#94989B]">
          Planogram: {storeInfo.planogram} · {storeInfo.store}
        </span>
        <span className="text-[12px] text-[#94989B]">Chạm ô để xem</span>
      </div>

      <ShelfGrid cells={cells} interactive onCellClick={(cell) => setSelectedCell(cell)} />

      <div className="flex flex-wrap gap-1.5">
        {LEGEND_ORDER.map((statusKey) => {
          const meta = STAFF_STATUS_META[statusKey]
          return (
            <span
              key={statusKey}
              className="inline-flex items-center gap-[5px] rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-medium text-foreground"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: meta.color }}
                aria-hidden="true"
              />
              {meta.label} {counts[statusKey]}
            </span>
          )
        })}
      </div>

      <h2 className="m-0 text-[14px] font-medium text-white">
        {issueItems.length} ô cần xử lý
        {unreadCount > 0 ? ` · ${unreadCount} ô chưa đọc` : ""}
      </h2>

      {issueItems.length === 0 && unreadCount === 0 ? (
        <div className="flex flex-col gap-2 rounded-[4px] border border-[#4BBF73]/35 bg-[#4BBF73]/12 px-3.5 py-3">
          <div className="flex items-center gap-2 text-[14px] font-medium text-white">
            <span className="text-[#4BBF73]">✓</span>
            <span>Kệ đạt chuẩn</span>
          </div>
          <div className="text-[12px] text-[#94989B]">Không có ô nào cần châm</div>
          <div>
            <button
              type="button"
              onClick={() => {
                void navigate({
                  to: "/staff/capture",
                  search: { mode: "qr", free: true },
                })
              }}
              className="inline-flex items-center justify-center rounded-[3.2px] bg-primary-fill px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap text-white transition-colors hover:bg-primary-fill-hover"
            >
              Chụp kệ tiếp
            </button>
          </div>
        </div>
      ) : issueItems.length === 0 ? (
        <div className="flex flex-col gap-2 rounded-[4px] border border-warning/35 bg-warning/12 px-3.5 py-3">
          <div className="text-[14px] font-medium text-white">Còn {unreadCount} ô chưa đọc</div>
          <div className="text-[12px] text-[#94989B]">Chụp lại kệ để AI đọc các ô còn lại</div>
          <div>
            <button
              type="button"
              onClick={() => {
                void navigate({
                  to: "/staff/capture",
                  search: { shelf: shelfId, mode: "camera" },
                })
              }}
              className="inline-flex items-center justify-center rounded-[3.2px] bg-primary-fill px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap text-white transition-colors hover:bg-primary-fill-hover"
            >
              Chụp lại kệ
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            {issueItems.map((item) => {
              const meta = STAFF_STATUS_META[item.status]
              return (
                <div
                  key={item.pos}
                  className="flex items-center justify-between gap-2 rounded-[4px] border border-border bg-card px-3.5 py-3 shadow-sm"
                >
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-medium text-white">
                      {item.pos} · {item.sku}
                    </div>
                    <span
                      className={cn(
                        "mt-1 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                        meta.badgeClass,
                      )}
                    >
                      {meta.label}
                    </span>
                  </div>

                  <div className="flex shrink-0 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        void navigate({
                          to: "/staff/tasks",
                          search: { shelf: shelfId, queue: item.pos, back: "s3" },
                        })
                      }}
                      className="inline-flex items-center justify-center rounded-[3.2px] bg-primary-fill px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap text-white transition-colors hover:bg-primary-fill-hover"
                    >
                      Châm
                    </button>
                    <button
                      type="button"
                      onClick={() => setBackroomSku(item.sku)}
                      className="inline-flex items-center justify-center rounded-[3.2px] border border-border bg-secondary px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap text-foreground transition-colors hover:border-[#94989B] hover:text-white"
                    >
                      Hết kho
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="sticky bottom-0 bg-gradient-to-t from-background from-75% to-transparent pt-2">
            <button
              type="button"
              onClick={() => {
                const queue = issueItems.map((c) => c.pos).join(",")
                void navigate({
                  to: "/staff/tasks",
                  search: { shelf: shelfId, queue, back: "s3" },
                })
              }}
              className="inline-flex w-full items-center justify-center rounded-[3.2px] bg-primary-fill px-4 py-2 text-[13.2px] font-medium whitespace-nowrap text-white transition-colors hover:bg-primary-fill-hover"
            >
              Châm tất cả
            </button>
          </div>
        </>
      )}

      {/* Cell Detail Sheet */}
      <BottomSheet
        open={Boolean(selectedCell)}
        onOpenChange={(open) => {
          if (!open) setSelectedCell(null)
        }}
      >
        <BottomSheetContent>
          {selectedCell && selectedMeta ? (
            <>
              <BottomSheetHeader>
                <div className="flex items-center justify-between gap-2">
                  <BottomSheetTitle>
                    Ô {selectedCell.pos} · {selectedCell.sku}
                  </BottomSheetTitle>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                      selectedMeta.badgeClass,
                    )}
                  >
                    {selectedMeta.label}
                  </span>
                </div>
                <BottomSheetDescription>
                  Số lượng: {selectedCell.facing} · Planogram {storeInfo.planogram}
                </BottomSheetDescription>
              </BottomSheetHeader>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[12px] text-[#94989B]">
                    Độ tin cậy {selectedCell.conf}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary-fill"
                    style={{ width: `${selectedCell.conf}%` }}
                  />
                </div>
              </div>

              <div className="mt-1 grid grid-cols-2 items-center gap-2">
                {selectedCell.status === "unchecked" ? (
                  <span className="text-[12px] text-[#94989B]">Chụp lại nếu cần</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const pos = selectedCell.pos
                      setSelectedCell(null)
                      void navigate({
                        to: "/staff/tasks",
                        search: { shelf: shelfId, queue: pos, back: "s3" },
                      })
                    }}
                    className="inline-flex items-center justify-center rounded-[3.2px] bg-primary-fill px-4 py-2 text-[13.2px] font-medium whitespace-nowrap text-white transition-colors hover:bg-primary-fill-hover"
                  >
                    Châm ô này
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedCell(null)}
                  className="inline-flex items-center justify-center rounded-[3.2px] border border-border bg-secondary px-4 py-2 text-[13.2px] font-medium whitespace-nowrap text-foreground transition-colors hover:border-[#94989B] hover:text-white"
                >
                  Đóng
                </button>
              </div>
            </>
          ) : null}
        </BottomSheetContent>
      </BottomSheet>

      <BackroomSheet
        open={Boolean(backroomSku)}
        onOpenChange={(open) => {
          if (!open) setBackroomSku(null)
        }}
        sku={backroomSku ?? ""}
      />
    </section>
  )
}
