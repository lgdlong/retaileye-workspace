import { X } from "@phosphor-icons/react"
import { useNavigate } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { STAFF_STATUS_META, STAFF_UI } from "@/mock-data/staff/ui"
import {
  useResolveCellMutation,
  useResolveCellWithActionMutation,
} from "../api/use-staff-mutations"
import { useOpenTasksQuery, useShelfCellsQuery, useStaffShellQuery } from "../api/use-staff-queries"
import { useCamera } from "../hooks/use-camera"
import { parseStaffTaskQueue } from "../lib/task-queue"
import type { StaffTasksSearch } from "@/lib/route-search"
import { BackroomSheet } from "./backroom-sheet"
import { CameraPreview } from "./camera-preview"
import { staffButton } from "./staff-button"

export type StaffTasksPageProps = StaffTasksSearch

type DemoResultMode = "pass" | "fail" | "unread"

function S5GuideSvg({ pos }: { pos: string }) {
  return (
    <svg viewBox="0 0 360 270" width="100%" height="100%" className="block h-full w-full">
      <rect width="360" height="270" fill="#0E1118" />
      <rect
        x="52"
        y="28"
        width="256"
        height="214"
        rx="8"
        fill="#161C28"
        stroke="#3F80EA"
        strokeWidth="2"
        strokeDasharray="8 6"
      />
      <rect x="78" y="110" width="36" height="96" rx="6" fill="#D9534F" opacity="0.88" />
      <rect x="130" y="110" width="36" height="96" rx="6" fill="#D9534F" opacity="0.88" />
      <rect x="182" y="110" width="36" height="96" rx="6" fill="#D9534F" opacity="0.88" />
      <rect x="234" y="110" width="36" height="96" rx="6" fill="#D9534F" opacity="0.88" />
      <rect x="64" y="206" width="232" height="8" rx="3" fill="#343A4B" />
      <text x="180" y="64" textAnchor="middle" fill="#A9ACB3" fontSize="13" fontWeight="500">
        Khung hướng dẫn 1 ô · {pos}
      </text>
    </svg>
  )
}

export function StaffTasksPage({ shelf, queue, back = "s4", idx = 0, demo }: StaffTasksPageProps) {
  const navigate = useNavigate()
  const { data: openTasksData } = useOpenTasksQuery()
  const { data: shellData } = useStaffShellQuery()

  const fallbackShelfId = shelf?.trim() || STAFF_UI.defaultShelfId
  const queueItems = parseStaffTaskQueue(queue, fallbackShelfId)

  const currentIndex = Math.min(Math.max(idx, 0), Math.max(queueItems.length - 1, 0))
  const currentQueueItem = queueItems[currentIndex]
  const shelfId = currentQueueItem?.shelf || fallbackShelfId
  const { data: shelfData } = useShelfCellsQuery(shelfId)
  const resolveCellMutation = useResolveCellMutation()
  const resolveCellActionMutation = useResolveCellWithActionMutation()

  const [demoMode, setDemoMode] = useState<DemoResultMode>("pass")
  const [resultMode, setResultMode] = useState<DemoResultMode | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [afterCameraOpen, setAfterCameraOpen] = useState(false)
  const [backroomOpen, setBackroomOpen] = useState(false)

  const camera = useCamera(afterCameraOpen)

  // Mock chốt chuỗi facing lúc tạo queue (screens-2.js:411-420); đọc lại cell sau khi pass
  // sẽ ra "4/4 · cần châm" ngay cạnh "Đã hoàn thành".
  const [facingSnapshot, setFacingSnapshot] = useState(() => ({
    shelf: shelfId,
    facing: Object.fromEntries(shelfData.cells.map((c) => [c.pos, c.facing])),
  }))
  if (facingSnapshot.shelf !== shelfId) {
    setFacingSnapshot({
      shelf: shelfId,
      facing: Object.fromEntries(shelfData.cells.map((c) => [c.pos, c.facing])),
    })
  }

  useEffect(() => {
    setResultMode(null)
  }, [queue, idx, shelf])

  useEffect(() => {
    if (!afterCameraOpen) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setAfterCameraOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [afterCameraOpen])

  if (queueItems.length === 0) {
    const tasks = openTasksData.tasks
    return (
      <section aria-label="Châm hàng và After-photo" className="flex flex-col gap-2.5 pb-4">
        <h2 className="m-0 text-[14px] font-medium text-white">Việc đang mở</h2>
        {tasks.length === 0 ? (
          <div className="rounded-[4px] border border-border bg-card px-3.5 py-3 text-center text-[12px] text-[#94989B] shadow-sm">
            Không còn việc nào
          </div>
        ) : (
          tasks.map((task) => {
            const meta = STAFF_STATUS_META[task.status]
            return (
              <button
                key={`${task.shelf}-${task.pos}`}
                type="button"
                onClick={() => {
                  void navigate({
                    to: "/staff/tasks",
                    search: { shelf: task.shelf, queue: task.pos, back: task.backTo },
                  })
                }}
                className="flex w-full cursor-pointer flex-col gap-1 rounded-[4px] border border-border bg-card px-3.5 py-3 text-left shadow-sm transition-colors hover:border-[#94989B]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13.5px] font-medium text-white">
                    {task.shelf} · {task.pos}
                  </span>
                  <span
                    className={cn(
                      "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                      meta.badgeClass,
                    )}
                  >
                    {meta.label}
                  </span>
                </div>
                <div className="text-[12px] text-[#94989B]">{task.sku}</div>
              </button>
            )
          })
        )}
      </section>
    )
  }

  const currentShelf = shellData.shelves.find((s) => s.id === shelfId)
  const currentPos = currentQueueItem?.pos ?? ""
  const currentCell = shelfData.cells.find((c) => c.pos === currentPos)
  const currentSku = currentQueueItem?.sku ?? currentCell?.sku ?? "—"
  const currentFacing =
    facingSnapshot.facing[currentPos] ?? currentQueueItem?.facing ?? currentCell?.facing ?? "—"
  const currentStatusMeta = STAFF_STATUS_META[currentCell?.status ?? "empty"]

  function closeCellAsOutOfStock() {
    resolveCellActionMutation.mutate(
      { shelf: shelfId, pos: currentPos, action: "Hết kho", reason: "Báo hết kho tại kệ" },
      {
        onSuccess: () => {
          toast.success("Đã báo hết kho")
          const nextIndex = currentIndex + 1
          const nextItem = queueItems[nextIndex]
          setResultMode(null)
          if (nextItem) {
            void navigate({
              to: "/staff/tasks",
              search: { shelf: nextItem.shelf, queue, back, idx: nextIndex },
            })
            toast.info(`Đã chuyển sang ${nextItem.shelf} · ${nextItem.pos}`)
          } else if (back === "s3") {
            void navigate({ to: "/staff/analysis", search: { shelf: shelfId } })
          } else {
            void navigate({ to: "/staff/alerts", search: {} })
          }
        },
      },
    )
  }

  function triggerAnalyze(mode: DemoResultMode) {
    if (analyzing) return
    setDemoMode(mode)
    setAnalyzing(true)
    window.setTimeout(() => {
      if (mode === "pass") {
        resolveCellMutation.mutate(
          { shelf: shelfId, pos: currentPos },
          {
            onSettled: () => {
              setAnalyzing(false)
              setResultMode("pass")
            },
          },
        )
      } else {
        setAnalyzing(false)
        setResultMode(mode)
      }
    }, 1200)
  }

  const hasNextInQueue = currentIndex + 1 < queueItems.length

  return (
    <section aria-label="Châm hàng và After-photo" className="flex flex-col gap-3 pb-4">
      <div className="rounded-[4px] border border-border bg-card px-3.5 py-3 shadow-sm">
        <div className="text-[12px] text-[#94989B]">
          {currentShelf
            ? `${currentShelf.label} · ${currentShelf.floor} · ${currentShelf.counter}`
            : shelfId}
        </div>
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-[13.5px] font-medium text-white">{currentSku}</span>
          <div className="flex items-center gap-2">
            {queueItems.length > 1 ? (
              <span className="text-[12px] text-[#94989B]">
                Ô {currentIndex + 1}/{queueItems.length}
              </span>
            ) : null}
            <span
              className={cn(
                "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                currentStatusMeta.badgeClass,
              )}
            >
              {currentPos}
            </span>
          </div>
        </div>
        <div className="mt-0.5 text-[12px] text-[#94989B]">Số lượng {currentFacing} · cần châm</div>
      </div>

      <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[8px] bg-[#0E1118]">
        <S5GuideSvg pos={currentPos} />
      </div>

      <button
        type="button"
        onClick={() => setAfterCameraOpen(true)}
        className={staffButton({ className: "w-full" })}
      >
        Chụp after-photo
      </button>

      {demo !== undefined ? (
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => triggerAnalyze("pass")}
            className={staffButton({ variant: "secondary", size: "sm" })}
          >
            Mô phỏng: Đạt
          </button>
          <button
            type="button"
            onClick={() => triggerAnalyze("fail")}
            className={staffButton({ variant: "secondary", size: "sm" })}
          >
            Mô phỏng: Chưa đạt
          </button>
          <button
            type="button"
            onClick={() => triggerAnalyze("unread")}
            className={staffButton({ variant: "secondary", size: "sm" })}
          >
            Mô phỏng: Không đọc được
          </button>
        </div>
      ) : null}

      {resultMode === "pass" ? (
        hasNextInQueue ? (
          <div className="flex flex-col gap-2 rounded-[4px] border border-[#4BBF73]/35 bg-[#4BBF73]/12 px-3.5 py-3">
            <div className="flex items-center gap-2 text-[14px] font-medium text-white">
              <span className="text-[#4BBF73]">✓</span>
              <span>Đã hoàn thành</span>
            </div>
            <div className="text-[12px] text-[#94989B]">Task đã đóng</div>
            <div>
              <button
                type="button"
                onClick={() => {
                  const nextIndex = currentIndex + 1
                  const nextItem = queueItems[nextIndex]
                  setResultMode(null)
                  void navigate({
                    to: "/staff/tasks",
                    search: {
                      shelf: nextItem?.shelf ?? shelfId,
                      queue,
                      back,
                      idx: nextIndex,
                    },
                  })
                  if (nextItem) {
                    toast.info(`Đã chuyển sang ${nextItem.shelf} · ${nextItem.pos}`)
                  }
                }}
                className={staffButton({ size: "sm" })}
              >
                Ô tiếp theo ({currentIndex + 2}/{queueItems.length})
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 rounded-[4px] border border-[#4BBF73]/35 bg-[#4BBF73]/12 px-3.5 py-3">
            <div className="flex items-center gap-2 text-[14px] font-medium text-white">
              <span className="text-[#4BBF73]">✓</span>
              <span>
                {queueItems.length > 1 ? `Đã xong cả ${queueItems.length} ô` : "Đã hoàn thành"}
              </span>
            </div>
            <div className="text-[12px] text-[#94989B]">Tất cả ô cần châm đã được xác nhận</div>
            <div>
              <button
                type="button"
                onClick={() => {
                  setResultMode(null)
                  if (back === "s3") {
                    void navigate({ to: "/staff/analysis", search: { shelf: shelfId } })
                  } else {
                    void navigate({ to: "/staff/alerts", search: {} })
                  }
                }}
                className={staffButton({ size: "sm" })}
              >
                Về kệ
              </button>
            </div>
          </div>
        )
      ) : null}

      {resultMode === "unread" ? (
        <div className="flex flex-col gap-2 rounded-[4px] border border-warning/35 bg-warning/12 px-3.5 py-3">
          <div className="flex items-center gap-2 text-[14px] font-medium text-white">
            <span className="text-warning">!</span>
            <span>Không đọc được ảnh</span>
          </div>
          <div className="text-[12px] text-[#94989B]">
            Ảnh mờ hoặc thiếu sáng — chụp lại ô {currentPos} để AI phân tích
          </div>
          <div>
            <button
              type="button"
              onClick={() => {
                setResultMode(null)
                setAfterCameraOpen(true)
              }}
              className={staffButton({ variant: "secondary", size: "sm" })}
            >
              Chụp lại
            </button>
          </div>
        </div>
      ) : null}

      {resultMode === "fail" ? (
        <div className="flex flex-col gap-2 rounded-[4px] border border-warning/35 bg-warning/12 px-3.5 py-3">
          <div className="flex items-center gap-2 text-[14px] font-medium text-white">
            <span className="text-warning">!</span>
            <span>Chưa đạt chuẩn</span>
          </div>
          <div className="text-[12px] text-[#94989B]">Còn 2 ô trống ở hàng 2</div>
          <div>
            <button
              type="button"
              onClick={() => {
                setResultMode(null)
                setAfterCameraOpen(true)
              }}
              className={staffButton({ variant: "secondary", size: "sm" })}
            >
              Chụp lại
            </button>
          </div>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setBackroomOpen(true)}
        className={staffButton({ variant: "secondary", className: "w-full" })}
      >
        Hết kho
      </button>

      {/* Full-screen After-photo Camera Overlay */}
      {afterCameraOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Chụp after-photo"
          className="fixed inset-0 z-50 mx-auto flex flex-col gap-3 bg-background px-4 pt-[max(12px,env(safe-area-inset-top))] pb-[max(20px,env(safe-area-inset-bottom))]"
        >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Đóng"
              onClick={() => setAfterCameraOpen(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary hover:text-white"
            >
              <X size={16} weight="thin" />
            </button>
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-[14px] font-medium text-white">
                After-photo · {currentPos}
              </span>
              <span className="truncate text-[11.5px] text-[#94989B]">
                {currentShelf
                  ? `${currentShelf.label} · ${currentShelf.floor} · ${currentShelf.counter}`
                  : shelfId}
              </span>
            </div>
          </div>

          <CameraPreview
            videoRef={camera.videoRef}
            status={camera.status}
            fallback={<S5GuideSvg pos={currentPos} />}
            defaultHint="Căn đúng ô rồi bấm chụp"
            cornerGuides
            replaceHintOnFallback
          />

          <div className="flex items-center justify-center pt-1">
            <button
              type="button"
              aria-label="Chụp after-photo"
              onClick={() => {
                setAfterCameraOpen(false)
                triggerAnalyze(demoMode)
              }}
              className="inline-flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full border-4 border-white bg-primary-fill text-[20px] text-white transition-transform hover:bg-primary-fill-hover active:scale-95"
            >
              ◉
            </button>
          </div>
        </div>
      ) : null}

      {/* Analyzing Overlay */}
      {analyzing ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-2.5 bg-[#0E1118]/78 font-medium text-white"
        >
          <div className="h-[34px] w-[34px] animate-spin rounded-full border-[3px] border-primary/25 border-t-primary" />
          <div>Đang phân tích…</div>
        </div>
      ) : null}

      <BackroomSheet
        open={backroomOpen}
        onOpenChange={setBackroomOpen}
        sku={currentSku}
        onSubmitted={closeCellAsOutOfStock}
      />
    </section>
  )
}
