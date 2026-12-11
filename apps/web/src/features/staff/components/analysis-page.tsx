import {
  deriveShiftPhase,
  formatShiftProgress,
  groupLocationsByShelf,
  isPickedComplete,
  nextUncapturedShelf,
  type SlotStatus,
  type StaffShelfCell,
} from "@retaileye/shared"
import { useBlocker, useNavigate } from "@tanstack/react-router"
import { useCallback, useEffect, useRef, useState } from "react"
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
  useResolveCellWithActionMutation,
} from "../api/use-staff-mutations"
import { useRefillRunQuery, useShelfCellsQuery, useSpotAuditsQuery } from "../api/use-staff-queries"
import { BackroomSheet } from "./backroom-sheet"
import { ShelfGrid } from "./shelf-grid"
import { staffButton } from "./staff-button"

export interface StaffAnalysisPageProps {
  shelf?: string
  taskId?: string
  shiftId?: string
}

const LEGEND_ORDER: readonly SlotStatus[] = ["ok", "empty", "low", "wrong", "unchecked"]

export function StaffAnalysisPage({
  shelf = STAFF_UI.defaultShelfId,
  taskId,
  shiftId,
}: StaffAnalysisPageProps) {
  const navigate = useNavigate()
  const shelfId = shelf.trim() || STAFF_UI.defaultShelfId
  const effectiveShiftId = shiftId ?? staffStore.activeShiftId(shelfId)

  const { data } = useShelfCellsQuery(shelfId)
  const { cells, storeInfo } = data
  const { data: spotAudits } = useSpotAuditsQuery()
  const activeTask = taskId ? spotAudits.find((t) => t.id === taskId) : undefined
  const { data: run } = useRefillRunQuery(effectiveShiftId ?? undefined)
  const captured = staffStore.listCapturedShelves()

  const resolveAction = useResolveCellWithActionMutation()
  const completeSpotAudit = useCompleteSpotAuditMutation()

  const [selectedCell, setSelectedCell] = useState<StaffShelfCell | null>(null)
  const [backroomTarget, setBackroomTarget] = useState<{ sku: string; pos: string } | null>(null)
  const [aiWrongOpen, setAiWrongOpen] = useState(false)
  const [aiWrongReason, setAiWrongReason] = useState("")
  const [picked] = useState<Record<string, boolean>>(() =>
    staffStore.listPicked(effectiveShiftId ?? ""),
  )
  const allowLeaveRef = useRef(false)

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
  const progress = formatShiftProgress(run)
  const phase = deriveShiftPhase(run)
  const nextShelf = nextUncapturedShelf(run.shelfIds, captured)
  const remainingShelves = run.shelfIds.filter((id) => !captured[id])
  const pickedComplete = isPickedComplete(run.pickRows, picked)
  const firstFillShelf = run.shelfRows[0]?.shelf ?? null
  const totalUnits = run.pickRows.reduce((sum, row) => sum + row.totalNeeded, 0)
  const viewedCaptured = Boolean(captured[shelfId])

  const selectedMeta = selectedCell ? STAFF_STATUS_META[selectedCell.status] : null

  const hasOpenTask = Boolean(activeTask && activeTask.status !== "Hoàn tất")
  const shouldBlockLeave = useCallback(
    ({ current, next }: { current: { pathname: string }; next: { pathname: string } }) =>
      !allowLeaveRef.current &&
      next.pathname !== current.pathname &&
      phase === "capturing" &&
      remainingShelves.length > 0 &&
      !hasOpenTask,
    [phase, remainingShelves.length, hasOpenTask],
  )

  const blocker = useBlocker({
    shouldBlockFn: shouldBlockLeave,
    withResolver: true,
    // Design surface only: the in-app sheet handles the leave prompt.
    enableBeforeUnload: false,
  })

  function leaveTo(nav: () => unknown) {
    allowLeaveRef.current = true
    void Promise.resolve(nav()).finally(() => {
      allowLeaveRef.current = false
    })
  }

  useEffect(() => {
    setSelectedCell(null)
    setBackroomTarget(null)
    setAiWrongOpen(false)
    setAiWrongReason("")
  }, [shelfId])

  function selectShelf(id: string) {
    if (id === shelfId) return
    leaveTo(() =>
      navigate({
        to: "/staff/analysis",
        replace: true,
        search: (prev) => ({ ...prev, shelf: id }),
      }),
    )
  }

  function openCapture(target: string) {
    leaveTo(() => navigate({ to: "/staff/capture", search: { shelf: target, mode: "qr" } }))
  }

  function openRefillRun() {
    leaveTo(() =>
      navigate({
        to: "/staff/refill-run",
        search: { ...(effectiveShiftId ? { shiftId: effectiveShiftId } : {}) },
      }),
    )
  }

  function openFillQueue() {
    if (!run || run.shelfRows.length === 0) return
    const queue = run.shelfRows.flatMap((row) =>
      row.cells.map((c) => ({ shelf: row.shelf, pos: c.pos, sku: c.sku, facing: c.facing })),
    )
    leaveTo(() =>
      navigate({
        to: "/staff/tasks",
        search: { shelf: run.shelfRows[0]?.shelf ?? shelfId, queue: JSON.stringify(queue) },
      }),
    )
  }

  return (
    <section aria-label="Kết quả phân tích" className="flex flex-col gap-3 pb-4">
      {run.shelfIds.length > 0 ? (
        <div className="flex items-center gap-2">
          <div
            role="tablist"
            aria-label="Kệ trong ca"
            className="-mx-1 flex flex-1 gap-1.5 overflow-x-auto px-1 pb-0.5"
          >
            {run.shelfIds.map((id) => {
              const isCaptured = Boolean(captured[id])
              const isCurrent = id === shelfId
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`${id}, ${isCaptured ? "đã chụp" : "chưa chụp"}`}
                  onClick={() => selectShelf(id)}
                  className={cn(
                    "min-h-11 shrink-0 rounded-full border px-3 text-[13px] font-medium whitespace-nowrap focus-visible:ring-2 focus-visible:ring-primary-fill",
                    isCurrent
                      ? "border-primary-fill bg-primary-fill text-white"
                      : isCaptured
                        ? "border-[#4BBF73] text-[#A9ACB3]"
                        : "border-border text-[#94989B]",
                  )}
                >
                  {isCaptured ? "✓ " : ""}
                  {id}
                </button>
              )
            })}
          </div>
          {progress ? (
            <span className="shrink-0 text-[12px] text-[#94989B]">{progress}</span>
          ) : null}
        </div>
      ) : null}

      {viewedCaptured ? (
        <>
          <ShelfGrid cells={cells} interactive onCellClick={(cell) => setSelectedCell(cell)} />

          <div className="flex flex-wrap gap-2.5">
            {LEGEND_ORDER.filter((statusKey) => statusKey === "ok" || counts[statusKey] > 0).map(
              (statusKey) => {
                const meta = STAFF_STATUS_META[statusKey]
                return (
                  <span
                    key={statusKey}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[#A9ACB3]"
                  >
                    <meta.icon size={12} color={meta.color} strokeWidth={2.5} aria-hidden="true" />
                    {meta.label} {counts[statusKey]}
                  </span>
                )
              },
            )}
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-2 rounded-[4px] border border-border bg-card px-3.5 py-3">
          <div className="text-[14px] font-medium text-white">{shelfId} chưa chụp</div>
          <div className="text-[12px] text-[#94989B]">
            Chụp kệ này để AI đọc các ô và gộp vào lượt châm của ca.
          </div>
          <div>
            <button
              type="button"
              onClick={() => openCapture(shelfId)}
              className={staffButton({ size: "sm" })}
            >
              Chụp kệ này
            </button>
          </div>
        </div>
      )}

      {viewedCaptured && issueItems.length === 0 && unreadCount === 0 ? (
        <div className="flex flex-col gap-2 rounded-[4px] border border-[#4BBF73]/35 bg-[#4BBF73]/12 px-3.5 py-3">
          <div className="flex items-center gap-2 text-[14px] font-medium text-white">
            <span className="text-[#4BBF73]">✓</span>
            <span>{shelfId} đạt chuẩn</span>
          </div>
          {nextShelf ? (
            <div className="text-[12px] text-[#94989B]">
              Còn {remainingShelves.length} kệ chưa chụp ({remainingShelves.join(", ")})
            </div>
          ) : null}
          {nextShelf ? (
            <div>
              <button
                type="button"
                onClick={() => openCapture(nextShelf)}
                className={staffButton({ size: "sm" })}
              >
                Chụp {nextShelf}
              </button>
            </div>
          ) : null}
        </div>
      ) : viewedCaptured && issueItems.length === 0 ? (
        <div className="flex flex-col gap-2 rounded-[4px] border border-warning/35 bg-warning/12 px-3.5 py-3">
          <div className="text-[14px] font-medium text-white">Còn {unreadCount} ô chưa đọc</div>
          <div className="text-[12px] text-[#94989B]">Chụp lại kệ để AI đọc các ô còn lại</div>
          <div>
            <button
              type="button"
              onClick={() => openCapture(shelfId)}
              className={staffButton({ size: "sm" })}
            >
              Chụp lại kệ
            </button>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="m-0 text-[14px] font-medium text-white">
            {run.pickRows.length > 0
              ? `Hàng cần lấy · ${run.pickRows.length} loại · ${totalUnits} chai`
              : "Hàng cần lấy"}
          </h2>
          {run.pickRows.length > 3 ? (
            <button
              type="button"
              onClick={openRefillRun}
              className="text-[13px] font-medium text-primary-fill"
            >
              Xem tất cả ({run.pickRows.length})
            </button>
          ) : null}
        </div>

        {phase === "capturing" ? (
          <>
            <div className="text-[12px] text-[#94989B]">Tạm tính từ {progress}</div>
            <div className="text-[12px] text-[#CC8B37]">
              Chụp hết {run.shelfCount} kệ để gộp đủ hàng — đi kho 1 lần
            </div>
          </>
        ) : null}

        {run.pickRows.length > 0 ? (
          run.pickRows.slice(0, 3).map((row) => {
            const locations = groupLocationsByShelf(row.locations)
            return (
              <button
                key={row.sku}
                type="button"
                onClick={openRefillRun}
                aria-label={`Xem lượt châm của ca, ${row.sku} cần ${row.totalNeeded} chai`}
                className="flex min-h-12 items-center gap-2 rounded-[4px] border border-border bg-card px-3 py-2 text-left"
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: row.skuColor }}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 text-[13.5px] font-normal text-white">
                  {row.sku} — {row.totalNeeded} chai
                  {locations.length > 1
                    ? ` — ${locations.map((l) => `${l.shelf} · ${l.needed}`).join(", ")}`
                    : ""}
                </span>
                <span className="shrink-0 text-[#7F838E]" aria-hidden="true">
                  ›
                </span>
              </button>
            )
          })
        ) : (
          <div className="text-[12px] text-[#94989B]">Không có hàng cần lấy</div>
        )}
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
                        leaveTo(() =>
                          navigate({
                            to: "/staff/capture",
                            search: { taskId: activeTask.id },
                          }),
                        )
                      }}
                      className={staffButton({ variant: "secondary", className: "flex-1" })}
                    >
                      Kệ tiếp ({capturedCount}/{totalShelves})
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      leaveTo(() =>
                        navigate({
                          to: "/staff/tasks",
                          search: {
                            shelf: shelfId,
                            queue: JSON.stringify(queue),
                            back: "s3",
                          },
                        }),
                      )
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
                        leaveTo(() => navigate({ to: "/staff/shifts" }))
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
                  leaveTo(() =>
                    navigate({
                      to: "/staff/capture",
                      search: { taskId: activeTask.id },
                    }),
                  )
                }}
                className={staffButton({ className: "w-full" })}
              >
                Chụp kệ tiếp theo ({capturedCount}/{totalShelves})
              </button>
            )
          })()
        ) : phase === "capturing" && nextShelf ? (
          <button
            type="button"
            onClick={() => openCapture(nextShelf)}
            className={staffButton({ className: "w-full" })}
          >
            Chụp {nextShelf}
          </button>
        ) : phase === "picking" ? (
          pickedComplete && firstFillShelf ? (
            <button
              type="button"
              onClick={openFillQueue}
              className={staffButton({ className: "w-full" })}
            >
              Châm {firstFillShelf}
            </button>
          ) : (
            <button
              type="button"
              onClick={openRefillRun}
              className={staffButton({ className: "w-full" })}
            >
              Đi lấy hàng · {totalUnits} chai
            </button>
          )
        ) : null}
      </div>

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
                    {shelfId} · Ô {selectedCell.pos} · {selectedCell.sku}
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
                  Số lượng: {selectedCell.facing} · Độ tin cậy {selectedCell.conf}% · Planogram{" "}
                  {storeInfo.planogram}
                </BottomSheetDescription>
              </BottomSheetHeader>

              <button
                type="button"
                onClick={() => {
                  const singleQueue = JSON.stringify([
                    {
                      shelf: shelfId,
                      pos: selectedCell.pos,
                      sku: selectedCell.sku,
                      facing: selectedCell.facing,
                    },
                  ])
                  setSelectedCell(null)
                  leaveTo(() =>
                    navigate({
                      to: "/staff/tasks",
                      search: { shelf: shelfId, queue: singleQueue, back: "s3" },
                    }),
                  )
                }}
                className={staffButton({ className: "w-full" })}
              >
                Châm ô này
              </button>

              <button
                type="button"
                onClick={() => setBackroomTarget({ sku: selectedCell.sku, pos: selectedCell.pos })}
                className={staffButton({ variant: "secondary", className: "w-full" })}
              >
                Hết kho
              </button>

              <button
                type="button"
                onClick={() => {
                  setAiWrongOpen(true)
                  setAiWrongReason("")
                }}
                className={staffButton({ variant: "secondary", className: "w-full" })}
              >
                Hệ thống nhận diện sai
              </button>

              {aiWrongOpen && selectedCell ? (
                <div className="flex flex-col gap-2 rounded-[4px] border border-border bg-background p-3">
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
                        const pos = selectedCell.pos
                        const reason = aiWrongReason.trim()
                        if (!reason) return
                        setSelectedCell(null)
                        setAiWrongOpen(false)
                        setAiWrongReason("")
                        resolveAction.mutate(
                          { shelf: shelfId, pos, action: "hệ thống nhận diện sai", reason },
                          {
                            onSuccess: () =>
                              toast.success(`Đã ghi nhận ô ${pos}: hệ thống nhận diện sai`),
                          },
                        )
                      }}
                      className={staffButton({ className: "flex-1" })}
                    >
                      Ghi nhận
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAiWrongOpen(false)
                        setAiWrongReason("")
                      }}
                      className={staffButton({ variant: "secondary", className: "flex-1" })}
                    >
                      Huỷ
                    </button>
                  </div>
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => setSelectedCell(null)}
                className={staffButton({ variant: "secondary", className: "w-full" })}
              >
                Đóng
              </button>
            </>
          ) : null}
        </BottomSheetContent>
      </BottomSheet>

      <BottomSheet
        open={blocker.status === "blocked"}
        onOpenChange={(open) => {
          if (!open) blocker.reset?.()
        }}
      >
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>Còn {remainingShelves.length} kệ chưa chụp</BottomSheetTitle>
            <BottomSheetDescription>
              {remainingShelves.slice(0, 4).join(", ")} vẫn được giữ lại. Chụp tiếp để chỉ đi kho
              một lần.
            </BottomSheetDescription>
          </BottomSheetHeader>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => blocker.reset?.()}
              className={staffButton({ variant: "secondary", className: "flex-1" })}
            >
              Chụp tiếp
            </button>
            <button
              type="button"
              onClick={() => blocker.proceed?.()}
              className={staffButton({ className: "flex-1" })}
            >
              Để sau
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
