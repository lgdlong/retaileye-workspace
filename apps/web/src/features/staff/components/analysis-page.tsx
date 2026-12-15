import {
  deriveShiftPhase,
  formatShiftProgress,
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
import {
  useRefillRunQuery,
  useShelfCellsQuery,
  useSpotAuditsQuery,
  useStaffShellQuery,
} from "../api/use-staff-queries"
import { BackroomSheet, type BackroomTarget } from "./backroom-sheet"
import { CellDetailSheet } from "./cell-detail-sheet"
import { ShelfGrid } from "./shelf-grid"
import { staffButton } from "./staff-button"

export interface StaffAnalysisPageProps {
  shelf?: string
  taskId?: string
  shiftId?: string
}

const LEGEND_ORDER: readonly SlotStatus[] = ["ok", "empty", "low", "wrong", "unchecked"]
const ACTIONABLE_STATUS: Record<string, true> = { empty: true, wrong: true, low: true }

export function StaffAnalysisPage({
  shelf = STAFF_UI.defaultShelfId,
  taskId,
  shiftId,
}: StaffAnalysisPageProps) {
  const navigate = useNavigate()
  const shelfId = shelf.trim() || STAFF_UI.defaultShelfId
  const effectiveShiftId = shiftId ?? staffStore.activeShiftId(shelfId)

  const {
    data: shelfData,
    isLoading: cellsLoading,
    refetch: refetchCells,
  } = useShelfCellsQuery(shelfId)
  const { cells, storeInfo } = shelfData
  const { data: spotAudits } = useSpotAuditsQuery()
  const activeTask = taskId ? spotAudits.find((t) => t.id === taskId) : undefined
  const { data: shellData, refetch: refetchShell } = useStaffShellQuery()
  const { data: run, refetch: refetchRefill } = useRefillRunQuery(
    effectiveShiftId ?? undefined,
    activeTask?.shelves ?? (effectiveShiftId ? undefined : [shelfId]),
  )
  const captured = shellData.capturedShelves

  const resolveAction = useResolveCellWithActionMutation()
  const completeSpotAudit = useCompleteSpotAuditMutation()

  const [selectedCell, setSelectedCell] = useState<StaffShelfCell | null>(null)
  const [backroomTarget, setBackroomTarget] = useState<BackroomTarget | null>(null)
  const [picked, setPicked] = useState<Record<string, boolean>>(() =>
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

  const issueItems = cells.filter((c) => ACTIONABLE_STATUS[c.status])
  const pendingAfterCells = issueItems.filter(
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

  useEffect(() => {
    void refetchCells()
    void refetchShell()
    void refetchRefill()
    setPicked(staffStore.listPicked(effectiveShiftId ?? ""))
    allowLeaveRef.current = false
  }, [shelfId, effectiveShiftId, refetchCells, refetchShell, refetchRefill])

  useEffect(() => {
    setSelectedCell(null)
    setBackroomTarget(null)
  }, [shelfId])

  function leaveTo(nav: () => unknown) {
    allowLeaveRef.current = true
    void Promise.resolve(nav()).finally(() => {
      allowLeaveRef.current = false
    })
  }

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
    const inTask = Boolean(activeTask && run.shelfIds.includes(target))
    leaveTo(() =>
      navigate({
        to: "/staff/capture",
        search: {
          shelf: target,
          ...(effectiveShiftId ? { shiftId: effectiveShiftId } : {}),
          ...(inTask && taskId ? { taskId } : {}),
        },
      }),
    )
  }

  function openRefillRun() {
    leaveTo(() =>
      navigate({
        to: "/staff/refill-run",
        search: {
          ...(effectiveShiftId ? { shiftId: effectiveShiftId } : {}),
          ...(hasOpenTask && activeTask ? { taskId: activeTask.id } : {}),
        },
      }),
    )
  }

  function openAfterCamera(targets: StaffShelfCell[]) {
    if (targets.length === 0) return
    if (remainingShelves.length > 0) {
      toast.error(`Chụp hết ${remainingShelves.length} kệ còn lại trước khi chụp After`)
      return
    }
    const queue = targets.map((c) => ({
      shelf: shelfId,
      pos: c.pos,
      sku: c.sku,
      facing: c.facing,
    }))
    leaveTo(() =>
      navigate({
        to: "/staff/tasks",
        search: {
          shelf: shelfId,
          queue: JSON.stringify(queue),
          back: "s4",
          ...(effectiveShiftId ? { shiftId: effectiveShiftId } : {}),
          ...(hasOpenTask && activeTask ? { taskId: activeTask.id } : {}),
        },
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
        search: {
          shelf: run.shelfRows[0]?.shelf ?? shelfId,
          queue: JSON.stringify(queue),
          back: "s4",
          ...(effectiveShiftId ? { shiftId: effectiveShiftId } : {}),
          ...(hasOpenTask && activeTask ? { taskId: activeTask.id } : {}),
        },
      }),
    )
  }

  return (
    <section aria-label="Kết quả phân tích" className="flex flex-col gap-3.5 pb-4">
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

      {!viewedCaptured ? (
        <div className="flex flex-col items-center gap-2.5 rounded-[12px] border border-warning bg-warning/12 px-3.5 py-4 text-center">
          <div className="text-[15px] font-medium text-white">{shelfId} chưa chụp</div>
          <div className="text-[12.5px] text-[#A9ACB3]">
            Chụp kệ này để AI đọc các ô và gộp vào lượt châm của ca.
          </div>
          <button
            type="button"
            onClick={() => openCapture(shelfId)}
            className={staffButton({ size: "sm" })}
          >
            Chụp kệ này
          </button>
        </div>
      ) : cellsLoading ? (
        <div className="h-[230px] animate-pulse rounded-[12px] bg-[#293042] opacity-65" />
      ) : (
        <>
          <ShelfGrid cells={cells} interactive onCellClick={(cell) => setSelectedCell(cell)} />

          <div className="flex flex-wrap gap-2.5 rounded-[10px] border border-border bg-card px-2.5 py-2">
            {LEGEND_ORDER.filter((statusKey) => statusKey === "ok" || counts[statusKey] > 0).map(
              (statusKey) => {
                const meta = STAFF_STATUS_META[statusKey]
                return (
                  <span
                    key={statusKey}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#A9ACB3]"
                  >
                    <meta.icon size={12} color={meta.color} strokeWidth={2.5} aria-hidden="true" />
                    {meta.label} {counts[statusKey]}
                  </span>
                )
              },
            )}
          </div>
        </>
      )}

      {viewedCaptured && !cellsLoading && issueItems.length === 0 && unreadCount === 0 ? (
        <div className="flex flex-col items-center gap-2.5 rounded-[12px] border border-[#4BBF73] bg-[#4BBF73]/14 px-5 py-4 text-center">
          <div className="text-[15px] font-medium text-white">{shelfId} đạt chuẩn</div>
          {nextShelf ? (
            <div className="text-[12.5px] text-[#A9ACB3]">
              Còn {remainingShelves.length} kệ chưa chụp ({remainingShelves.join(", ")})
            </div>
          ) : null}
          {nextShelf ? (
            <button
              type="button"
              onClick={() => openCapture(nextShelf)}
              className={staffButton({ size: "sm" })}
            >
              Chụp {nextShelf}
            </button>
          ) : null}
        </div>
      ) : viewedCaptured && !cellsLoading && issueItems.length === 0 ? (
        <div className="flex flex-col items-center gap-2.5 rounded-[12px] border border-warning bg-warning/12 px-5 py-4 text-center">
          <div className="text-[15px] font-medium text-white">Còn {unreadCount} ô chưa đọc</div>
          <div className="text-[12.5px] text-[#A9ACB3]">Chụp lại kệ để AI đọc các ô còn lại</div>
          <button
            type="button"
            onClick={() => openCapture(shelfId)}
            className={staffButton({ size: "sm" })}
          >
            Chụp lại kệ
          </button>
        </div>
      ) : null}

      {phase === "capturing" ? (
        <div className="flex flex-col gap-1">
          <h2 className="m-0 text-[15px] font-medium text-white">Hàng cần lấy</h2>
          <div className="text-[13px] text-[#A9ACB3]">
            Chụp hết {run.shelfCount} kệ để xem danh sách — đi kho 1 lần
          </div>
          {remainingShelves.length > 0 ? (
            <div className="text-[12.5px] text-[#CC8B37]">
              Còn {remainingShelves.length} kệ: {remainingShelves.join(", ")}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="m-0 text-[15px] font-medium text-white">
              {run.pickRows.length > 0
                ? `Tổng hàng cần châm · ${run.pickRows.length} loại · ${totalUnits} chai`
                : "Hàng cần châm"}
            </h2>
            {run.pickRows.length > 3 ? (
              <button
                type="button"
                onClick={openRefillRun}
                className="text-[13px] font-medium text-primary"
              >
                Xem tất cả ({run.pickRows.length})
              </button>
            ) : null}
          </div>

          {run.pickRows.length > 0 ? (
            run.pickRows.slice(0, 3).map((row) => {
              return (
                <button
                  key={row.sku}
                  type="button"
                  onClick={openRefillRun}
                  aria-label={`Xem lượt châm của ca, ${row.sku} cần ${row.totalNeeded} chai`}
                  className="flex min-h-12 items-center gap-2 rounded-[10px] border border-border bg-card px-3 py-2 text-left"
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: row.skuColor }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 text-[13.5px] font-normal text-white">
                    {row.sku} — {row.totalNeeded} chai
                  </span>
                  <span className="shrink-0 text-[#7F838E]" aria-hidden="true">
                    ›
                  </span>
                </button>
              )
            })
          ) : (
            <div className="text-[13px] text-[#7F838E]">Không có hàng cần lấy</div>
          )}
        </div>
      )}

      {activeTask && staffStore.wasShelfRestockedDuringAudit(activeTask.id, shelfId) ? (
        <div className="rounded-[4px] border border-[#CC8B37]/40 bg-[#CC8B37]/10 px-3 py-2 text-[12px] text-[#CC8B37]">
          Kệ đã được châm trước khi chụp kiểm tra đột xuất — ảnh không phản ánh trạng thái thật.
        </div>
      ) : null}

      <div className="sticky bottom-0 flex gap-2 bg-gradient-to-t from-background from-75% to-transparent pt-2">
        {activeTask && activeTask.status !== "Hoàn tất" ? (
          (() => {
            const capturedCount = activeTask.capturedShelves?.length ?? 0
            const totalShelves = activeTask.shelves?.length ?? 0
            const allShelvesCaptured = totalShelves > 0 && capturedCount >= totalShelves
            const allRunShelvesCaptured = remainingShelves.length === 0

            if (pendingAfterCells.length > 0 && allShelvesCaptured && allRunShelvesCaptured) {
              return (
                <button
                  type="button"
                  onClick={() => openAfterCamera(pendingAfterCells)}
                  className={staffButton({
                    className: "min-h-12 flex-1 rounded-[10px] text-[15px]",
                  })}
                >
                  Chụp After ({pendingAfterCells.length} ô)
                </button>
              )
            }

            if (allShelvesCaptured && allRunShelvesCaptured) {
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
                        leaveTo(() => navigate({ to: "/staff/alerts" }))
                      },
                    })
                  }}
                  className={staffButton({
                    className: "min-h-12 w-full rounded-[10px] text-[15px]",
                  })}
                >
                  Hoàn tất nhiệm vụ
                </button>
              )
            }

            if (allShelvesCaptured && nextShelf) {
              return (
                <button
                  type="button"
                  onClick={() => openCapture(nextShelf)}
                  className={staffButton({
                    className: "min-h-12 w-full rounded-[10px] text-[15px]",
                  })}
                >
                  Chụp {nextShelf}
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
                className={staffButton({ className: "min-h-12 w-full rounded-[10px] text-[15px]" })}
              >
                Chụp kệ tiếp theo ({capturedCount}/{totalShelves})
              </button>
            )
          })()
        ) : phase === "capturing" && nextShelf ? (
          <button
            type="button"
            onClick={() => openCapture(nextShelf)}
            className={staffButton({ className: "min-h-12 w-full rounded-[10px] text-[15px]" })}
          >
            Chụp {nextShelf}
          </button>
        ) : phase === "picking" ? (
          pickedComplete && firstFillShelf ? (
            <button
              type="button"
              onClick={openFillQueue}
              className={staffButton({ className: "min-h-12 w-full rounded-[10px] text-[15px]" })}
            >
              Châm {firstFillShelf}
            </button>
          ) : (
            <button
              type="button"
              onClick={openRefillRun}
              className={staffButton({ className: "min-h-12 w-full rounded-[10px] text-[15px]" })}
            >
              Đi lấy hàng · {totalUnits} chai
            </button>
          )
        ) : null}
      </div>

      <CellDetailSheet
        cell={selectedCell}
        shelfId={shelfId}
        onClose={() => setSelectedCell(null)}
        onRestockCell={(cell) => openAfterCamera([cell])}
        onReportBackroom={(cell) =>
          setBackroomTarget({ shelf: shelfId, pos: cell.pos, sku: cell.sku })
        }
        onReportAiWrong={(cell, reason) => {
          resolveAction.mutate(
            { shelf: shelfId, pos: cell.pos, action: "hệ thống nhận diện sai", reason },
            {
              onSuccess: () => toast.success(`Đã ghi nhận ${cell.pos}: hệ thống nhận diện sai`),
            },
          )
        }}
      />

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
        target={backroomTarget}
        onSubmitted={(sku, qty) => {
          if (backroomTarget) {
            resolveAction.mutate({
              shelf: shelfId,
              pos: backroomTarget.pos,
              action: "Hết kho",
              reason: `Báo hết kho (${qty})`,
            })
          }
          toast.success(`Đã báo hết kho ${sku} (${qty})`)
        }}
      />
    </section>
  )
}
