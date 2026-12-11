import { isLowConfidence, type SlotStatus, type StaffShelfCell } from "@retaileye/shared"
import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"
import { toast } from "sonner"
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet"
import { cn } from "@/lib/utils"
import { STAFF_STATUS_META, STAFF_UI } from "@/mock-data/staff/ui"
import { staffStore } from "../api/staff-store"
import {
  useCompleteSpotAuditMutation,
  useRecordEarlyAfterPhotoMutation,
  useResolveCellWithActionMutation,
} from "../api/use-staff-mutations"
import { useShelfCellsQuery, useSpotAuditsQuery } from "../api/use-staff-queries"
import { BackroomSheet } from "./backroom-sheet"
import { ShelfGrid } from "./shelf-grid"
import { staffButton } from "./staff-button"

export interface StaffAnalysisPageProps {
  shelf?: string
  taskId?: string
}

const LEGEND_ORDER: readonly SlotStatus[] = ["ok", "low", "empty", "wrong", "unchecked"]

export function StaffAnalysisPage({
  shelf = STAFF_UI.defaultShelfId,
  taskId,
}: StaffAnalysisPageProps) {
  const navigate = useNavigate()
  const shelfId = shelf.trim() || STAFF_UI.defaultShelfId
  const { data } = useShelfCellsQuery(shelfId)
  const { cells, storeInfo } = data
  const { data: spotAudits } = useSpotAuditsQuery()
  const activeTask = taskId ? spotAudits.find((t) => t.id === taskId) : undefined

  const resolveAction = useResolveCellWithActionMutation()
  const recordEarlyAfter = useRecordEarlyAfterPhotoMutation()
  const completeSpotAudit = useCompleteSpotAuditMutation()

  const [selectedCell, setSelectedCell] = useState<StaffShelfCell | null>(null)
  const [backroomTarget, setBackroomTarget] = useState<{ sku: string; pos: string } | null>(null)
  const [aiWrongPos, setAiWrongPos] = useState<string | null>(null)
  const [aiWrongReason, setAiWrongReason] = useState("")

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

  const issueItems = cells.filter(
    (c) => c.status === "empty" || c.status === "wrong" || c.status === "low",
  )
  const unaddressedItems = issueItems.filter(
    (item) => !staffStore.isBackroomReported(shelfId, item.pos),
  )
  const unreadCount = counts.unchecked

  const selectedMeta = selectedCell ? STAFF_STATUS_META[selectedCell.status] : null

  function handleAddToRefillRun(posLabel: string) {
    staffStore.addToRefillRun(shelfId, posLabel)
    toast.success(`Đã đưa ${posLabel} vào Lượt châm của ca`)
  }

  function handleEarlyAfterPhoto(posLabel: string) {
    recordEarlyAfter.mutate(
      { shelf: shelfId, pos: posLabel },
      {
        onSuccess: () => {
          toast.success(`Đã lưu after-photo cho ô ${posLabel} (chờ Manager xác nhận)`)
        },
      },
    )
  }

  return (
    <section aria-label="Kết quả phân tích" className="flex flex-col gap-3 pb-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] text-[#94989B]">
          Planogram: {storeInfo.planogram} · {storeInfo.store}
        </span>
        <button
          type="button"
          onClick={() => void navigate({ to: "/staff/refill-run" })}
          className={staffButton({ variant: "secondary", size: "sm" })}
        >
          Lượt châm của ca
        </button>
      </div>

      <ShelfGrid cells={cells} interactive onCellClick={(cell) => setSelectedCell(cell)} />

      <div className="flex flex-wrap gap-1.5">
        {LEGEND_ORDER.map((statusKey) => {
          const meta = STAFF_STATUS_META[statusKey]
          return (
            <span
              key={statusKey}
              className="inline-flex items-center gap-[5px] text-[11px] font-medium text-foreground"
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
              className={staffButton({ size: "sm" })}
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
              className={staffButton({ size: "sm" })}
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
              const lowConf = isLowConfidence(item.conf)
              const backroomReported = staffStore.isBackroomReported(shelfId, item.pos)
              const singleQueue = JSON.stringify([
                { shelf: shelfId, pos: item.pos, sku: item.sku, facing: item.facing },
              ])
              return (
                <div
                  key={item.pos}
                  className="flex flex-col gap-2.5 rounded-[4px] border border-border bg-card px-3.5 py-3 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-medium text-white">
                        {item.pos} · {item.sku}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1">
                        {lowConf ? (
                          <span className="inline-block rounded-[3.2px] bg-[#CC8B37]/20 px-1.5 py-0.5 text-[10.56px] font-medium text-[#CC8B37]">
                            Hệ thống chưa chắc
                          </span>
                        ) : null}
                        {backroomReported ? (
                          <span className="inline-block rounded-[3.2px] bg-[#94989B]/20 px-1.5 py-0.5 text-[10.56px] font-medium text-[#94989B]">
                            Đã báo hết kho
                          </span>
                        ) : null}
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

                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        void navigate({
                          to: "/staff/tasks",
                          search: {
                            shelf: shelfId,
                            queue: singleQueue,
                            back: "s3",
                          },
                        })
                      }}
                      className={staffButton({ size: "sm", className: "w-full" })}
                    >
                      {lowConf ? "Sửa & chụp After" : "Châm & chụp After"}
                    </button>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setBackroomTarget({ sku: item.sku, pos: item.pos })}
                        className={staffButton({ variant: "secondary", size: "sm" })}
                      >
                        Hết kho
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAiWrongPos(item.pos)
                          setAiWrongReason("")
                        }}
                        className={staffButton({ variant: "secondary", size: "sm" })}
                      >
                        Hệ thống nhận diện sai
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="sticky bottom-0 flex gap-2 bg-gradient-to-t from-background from-75% to-transparent pt-2">
            {activeTask && activeTask.status !== "Hoàn tất" ? (
              (() => {
                const capturedCount = activeTask.capturedShelves?.length ?? 0
                const totalShelves = activeTask.shelves?.length ?? 0
                const allShelvesCaptured = totalShelves > 0 && capturedCount >= totalShelves

                if (unaddressedItems.length > 0) {
                  const queue = unaddressedItems.map((c) => ({
                    shelf: shelfId,
                    pos: c.pos,
                    sku: c.sku,
                    facing: c.facing,
                  }))
                  return (
                    <>
                      {!allShelvesCaptured ? (
                        <button
                          type="button"
                          onClick={() => {
                            void navigate({
                              to: "/staff/capture",
                              search: { taskId: activeTask.id },
                            })
                          }}
                          className={staffButton({ variant: "secondary", className: "flex-1" })}
                        >
                          Kệ tiếp ({capturedCount}/{totalShelves})
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => {
                          void navigate({
                            to: "/staff/tasks",
                            search: {
                              shelf: shelfId,
                              queue: JSON.stringify(queue),
                              back: "s3",
                            },
                          })
                        }}
                        className={staffButton({ className: "flex-1" })}
                      >
                        Chụp After ({unaddressedItems.length} ô)
                      </button>
                    </>
                  )
                }

                if (allShelvesCaptured) {
                  return (
                    <button
                      type="button"
                      disabled={completeSpotAudit.isPending}
                      onClick={() => {
                        completeSpotAudit.mutate(activeTask.id, {
                          onSuccess: (res) => {
                            if (!res.ok) {
                              toast.error(res.reason)
                              return
                            }
                            toast.success("Đã hoàn tất nhiệm vụ đột xuất")
                            void navigate({ to: "/staff/shifts" })
                          },
                        })
                      }}
                      className={staffButton({ className: "w-full" })}
                    >
                      Hoàn tất nhiệm vụ
                    </button>
                  )
                }

                return (
                  <button
                    type="button"
                    onClick={() => {
                      void navigate({
                        to: "/staff/capture",
                        search: { taskId: activeTask.id },
                      })
                    }}
                    className={staffButton({ className: "w-full" })}
                  >
                    Chụp kệ tiếp theo ({capturedCount}/{totalShelves})
                  </button>
                )
              })()
            ) : (
              <button
                type="button"
                onClick={() => {
                  for (const c of issueItems) {
                    staffStore.addToRefillRun(shelfId, c.pos)
                  }
                  toast.success(`Đã đưa ${issueItems.length} ô vào Lượt châm của ca`)
                  void navigate({ to: "/staff/refill-run" })
                }}
                className={staffButton({ className: "w-full" })}
              >
                Mở lượt châm của ca ({issueItems.length} ô)
              </button>
            )}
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
                      handleAddToRefillRun(pos)
                    }}
                    className={staffButton()}
                  >
                    Đưa vào lượt châm
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedCell(null)}
                  className={staffButton({ variant: "secondary" })}
                >
                  Đóng
                </button>
              </div>
            </>
          ) : null}
        </BottomSheetContent>
      </BottomSheet>
      <BottomSheet
        open={Boolean(aiWrongPos)}
        onOpenChange={(open) => {
          if (!open) setAiWrongPos(null)
        }}
      >
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>hệ thống nhận diện sai — ô {aiWrongPos}</BottomSheetTitle>
            <BottomSheetDescription>
              Hàng vẫn đúng trên kệ? Ghi lý do để lưu kết quả xử lý.
            </BottomSheetDescription>
          </BottomSheetHeader>
          <input
            value={aiWrongReason}
            onChange={(event) => setAiWrongReason(event.target.value)}
            placeholder="Ví dụ: hàng còn đủ trên kệ"
            aria-label="Lý do hệ thống nhận diện sai"
            className="w-full rounded-[4px] border border-border bg-background px-3 py-2 text-[13.2px] font-normal text-white placeholder:text-[#7F838E]"
          />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!aiWrongReason.trim()}
              onClick={() => {
                if (!aiWrongPos) return
                const pos = aiWrongPos
                resolveAction.mutate(
                  {
                    shelf: shelfId,
                    pos,
                    action: "hệ thống nhận diện sai",
                    reason: aiWrongReason.trim(),
                  },
                  {
                    onSuccess: () => {
                      toast.success(`Đã ghi nhận ô ${pos}: hệ thống nhận diện sai`)
                      setAiWrongPos(null)
                      setAiWrongReason("")
                    },
                  },
                )
              }}
              className={staffButton({ className: "flex-1" })}
            >
              Ghi nhận
            </button>
            <button
              type="button"
              onClick={() => setAiWrongPos(null)}
              className={staffButton({ variant: "secondary", className: "flex-1" })}
            >
              Huỷ
            </button>
          </div>
        </BottomSheetContent>
      </BottomSheet>

      <BackroomSheet
        open={Boolean(backroomTarget)}
        onOpenChange={(open) => {
          if (!open) setBackroomTarget(null)
        }}
        sku={backroomTarget?.sku ?? ""}
        onSubmitted={() => {
          if (backroomTarget) {
            resolveAction.mutate({
              shelf: shelfId,
              pos: backroomTarget.pos,
              action: "Hết kho",
              reason: "Báo hết kho tại kệ",
            })
          }
        }}
      />
    </section>
  )
}
