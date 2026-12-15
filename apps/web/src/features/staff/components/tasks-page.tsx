import { ArrowLeft, CheckCircle2, RotateCcw, X } from "lucide-react"
import { useNavigate } from "@tanstack/react-router"
import { type ReactNode, useEffect, useMemo, useState } from "react"
import { cn } from "@/lib/utils"
import type { StaffTasksSearch } from "@/lib/route-search"
import { STAFF_STATUS_META } from "@/mock-data/staff/ui"
import type { RestockVerifyResult } from "../api/staff-service"
import { useVerifyRestockPhotoMutation } from "../api/use-staff-mutations"
import { useShelfCellsQuery, useStaffShellQuery } from "../api/use-staff-queries"
import { useCamera } from "../hooks/use-camera"
import { parseStaffTaskQueue } from "../lib/task-queue"
import { BackroomSheet, type BackroomTarget } from "./backroom-sheet"
import { CameraPreview } from "./camera-preview"
import { staffButton } from "./staff-button"

export type StaffTasksPageProps = StaffTasksSearch

function InfoRow({ label, value, color }: { label: string; value: ReactNode; color?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border py-2 last:border-b-0">
      <span className="shrink-0 text-[12px] font-normal text-[#94989B]">{label}</span>
      <span
        className="text-right text-[12.5px] font-medium text-white"
        style={color ? { color } : undefined}
      >
        {value}
      </span>
    </div>
  )
}

export function StaffTasksPage({
  shelf,
  queue,
  back = "s4",
  taskId,
  shiftId,
}: StaffTasksPageProps) {
  const navigate = useNavigate()
  const { data: shellData } = useStaffShellQuery()
  const verifyMutation = useVerifyRestockPhotoMutation()

  const queueItems = useMemo(
    () => parseStaffTaskQueue(queue, shelf?.trim() || "Kệ 3"),
    [queue, shelf],
  )
  const [currentIndex, setCurrentIndex] = useState(0)
  const [cameraOpen, setCameraOpen] = useState(false)
  const [isCapturing, setIsCapturing] = useState(false)
  const [resultOverlay, setResultOverlay] = useState<RestockVerifyResult | null>(null)
  const [retryPhotoUri, setRetryPhotoUri] = useState<string | null>(null)
  const [networkError, setNetworkError] = useState<string | null>(null)
  const [backroomTarget, setBackroomTarget] = useState<BackroomTarget | null>(null)

  const currentItem = queueItems[currentIndex]
  const hasNext = currentIndex + 1 < queueItems.length
  const camera = useCamera(Boolean(currentItem) && cameraOpen)
  const { data: shelfData } = useShelfCellsQuery(currentItem?.shelf ?? shelf?.trim() ?? "Kệ 3")

  useEffect(() => {
    setCurrentIndex(0)
    setCameraOpen(false)
    setResultOverlay(null)
    setRetryPhotoUri(null)
    setNetworkError(null)
    setBackroomTarget(null)
  }, [queue, shelf])

  const currentShelf = currentItem
    ? shellData.shelves.find(
        (s) =>
          s.id === currentItem.shelf ||
          s.label === currentItem.shelf ||
          s.label.startsWith(`${currentItem.shelf} `),
      )
    : undefined
  const currentCell = shelfData.cells.find((c) => c.pos === currentItem?.pos)
  const statusMeta = currentCell ? STAFF_STATUS_META[currentCell.status] : undefined

  function resetTransientState() {
    setRetryPhotoUri(null)
    setNetworkError(null)
    setResultOverlay(null)
  }

  function leaveFlow() {
    resetTransientState()
    setBackroomTarget(null)
    if (back === "s3") {
      void navigate({
        to: "/staff/refill-run",
        search: {
          ...(shiftId ? { shiftId } : {}),
          ...(taskId ? { taskId } : {}),
        },
      })
    } else if (back === "s4") {
      void navigate({
        to: "/staff/analysis",
        search: {
          shelf: queueItems[0]?.shelf ?? shelf,
          ...(shiftId ? { shiftId } : {}),
          ...(taskId ? { taskId } : {}),
        },
      })
    } else if (window.history.length > 1) {
      window.history.back()
    } else {
      void navigate({
        to: "/staff/analysis",
        search: { shelf, ...(shiftId ? { shiftId } : {}), ...(taskId ? { taskId } : {}) },
      })
    }
  }

  function advanceOrClose() {
    resetTransientState()
    setCameraOpen(false)
    setBackroomTarget(null)
    if (hasNext) {
      setCurrentIndex((prev) => prev + 1)
    } else {
      leaveFlow()
    }
  }

  async function submitPhoto(uri: string) {
    if (!currentItem) return
    setNetworkError(null)
    try {
      const res = await verifyMutation.mutateAsync({
        shelf: currentItem.shelf,
        pos: currentItem.pos,
        photoUri: uri,
      })
      setRetryPhotoUri(null)
      setResultOverlay(res)
    } catch {
      setRetryPhotoUri(uri)
      setNetworkError("Mất mạng — ảnh chưa gửi")
    }
  }

  async function handleCapturePress() {
    if (!currentItem || isCapturing || verifyMutation.isPending) return
    setIsCapturing(true)
    try {
      let photo = ""
      try {
        photo = camera.captureDataUrl()
      } catch {
        setNetworkError("Không chụp được ảnh, thử lại")
        setRetryPhotoUri(null)
        return
      }
      // Web không có camera/không có quyền vẫn cho demo bằng ảnh mô phỏng.
      await submitPhoto(photo || "mock://photo")
    } finally {
      setIsCapturing(false)
    }
  }

  if (!currentItem) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Xác nhận châm hàng"
        className="fixed inset-0 z-40 mx-auto flex flex-col items-center justify-center gap-4 bg-[#202634] p-6 text-center"
      >
        <div className="text-[16px] font-medium text-white">Không có ô cần châm</div>
        <button
          type="button"
          onClick={leaveFlow}
          className={staffButton({ className: "min-h-12 px-6 text-[14.5px]" })}
        >
          Quay lại
        </button>
      </div>
    )
  }

  const isBusy = isCapturing || verifyMutation.isPending
  const sku = currentCell?.sku ?? currentItem.sku ?? "—"
  const facing = currentCell?.facing ?? currentItem.facing ?? "—"

  function openBackroom() {
    if (!currentItem) return
    setBackroomTarget({
      shelf: currentShelf?.label ?? currentItem.shelf,
      pos: currentItem.pos,
      sku,
    })
  }

  if (!cameraOpen) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Thông tin ô cần châm"
        className="fixed inset-0 z-40 mx-auto flex h-dvh w-full flex-col bg-[#0E121B] text-white"
      >
        <div className="flex items-center justify-between gap-2 px-3.5 pt-[max(12px,env(safe-area-inset-top))]">
          <button
            type="button"
            aria-label="Đóng after-photo"
            onClick={leaveFlow}
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#202634]/72 text-white transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X size={22} strokeWidth={2} />
          </button>
          <div className="min-w-0 flex-1 text-center">
            <div className="truncate text-[15px] font-medium text-white">After-photo</div>
            <div className="truncate text-[12px] font-normal text-[#A9ACB3]">
              Ô {currentIndex + 1}/{queueItems.length} · {currentItem.pos}
            </div>
          </div>
          <div className="w-12 shrink-0" aria-hidden="true" />
        </div>

        <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-3.5 py-4">
          <div className="flex flex-col rounded-[10px] border border-border bg-card px-3">
            <InfoRow label="Kệ" value={currentShelf?.label ?? currentItem.shelf} />
            <InfoRow label="Tầng" value={currentShelf?.floor ?? "—"} />
            <InfoRow label="Vị trí" value={currentItem.pos} />
            <InfoRow label="SKU" value={sku} />
            <InfoRow label="Số lượng hiện tại" value={facing} />
            {statusMeta ? (
              <InfoRow label="Trạng thái kệ" value={statusMeta.label} color={statusMeta.color} />
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-[#545968] px-3.5 pt-3 pb-[max(18px,env(safe-area-inset-bottom))]">
          <button
            type="button"
            aria-label="Mở camera"
            onClick={() => setCameraOpen(true)}
            className={staffButton({ className: "min-h-12 w-full text-[15px]" })}
          >
            Mở camera
          </button>
          <button
            type="button"
            aria-label="Báo hết kho"
            onClick={openBackroom}
            className={staffButton({
              variant: "secondary",
              className: "min-h-11 w-full text-[14px]",
            })}
          >
            Hết kho
          </button>
        </div>

        <BackroomSheet
          open={Boolean(backroomTarget)}
          onOpenChange={(open) => {
            if (!open) setBackroomTarget(null)
          }}
          target={backroomTarget}
          onSubmitted={() => {
            advanceOrClose()
          }}
        />
      </div>
    )
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xác nhận châm hàng"
      className="fixed inset-0 z-40 mx-auto flex h-dvh w-full flex-col bg-[#0E121B] text-white"
    >
      <div className={cn("flex flex-1 flex-col", isBusy && "pointer-events-none")}>
        <div className="flex items-center justify-between gap-2 px-3.5 pt-[max(12px,env(safe-area-inset-top))]">
          <button
            type="button"
            aria-label="Quay lại thông tin ô"
            onClick={() => setCameraOpen(false)}
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#202634]/72 text-white transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ArrowLeft size={22} strokeWidth={2} />
          </button>
          <div className="min-w-0 flex-1 text-center">
            <div className="truncate text-[15px] font-medium text-white">After-photo</div>
            <div className="truncate text-[12px] font-normal text-[#A9ACB3]">
              Ô {currentIndex + 1}/{queueItems.length} · {currentItem.pos}
            </div>
          </div>
          <div className="w-12 shrink-0" aria-hidden="true" />
        </div>

        <div className="flex flex-1 flex-col justify-center gap-3 px-3.5 py-2">
          <CameraPreview
            videoRef={camera.videoRef}
            status={camera.status}
            fallback={
              <div className="flex h-full w-full items-center justify-center bg-[#0E1118]">
                <div className="h-[180px] w-[180px] rounded-2xl border-2 border-white/80" />
              </div>
            }
            defaultHint="Căn đúng ô rồi bấm chụp"
            cornerGuides
          />
          {camera.status === "denied" || camera.status === "unsupported" ? (
            <div className="text-center text-[12px] font-normal text-[#A9ACB3]">
              Cần quyền Camera để xác nhận châm hàng — vẫn có thể chụp mô phỏng để demo.
            </div>
          ) : null}
        </div>

        {resultOverlay ? (
          <div className="flex flex-col items-center gap-3.5 border-t border-[#545968] bg-[#293042] px-4 pt-5 pb-[max(24px,env(safe-area-inset-bottom))]">
            <div
              className={cn(
                "flex w-full flex-col items-center gap-3.5 rounded-2xl border-[1.5px] bg-[#293042] p-5",
                resultOverlay.outcome === "ok" ? "border-[#4BBF73]" : "border-[#CC8B37]",
              )}
            >
              <CheckCircle2
                size={30}
                strokeWidth={2}
                className={resultOverlay.outcome === "ok" ? "text-[#4BBF73]" : "text-[#CC8B37]"}
              />
              <div className="text-center text-[17px] font-medium text-white">
                {resultOverlay.message}
              </div>
              {resultOverlay.outcome === "ok" ? (
                <button
                  type="button"
                  aria-label={hasNext ? "Ô tiếp theo" : "Xong"}
                  onClick={advanceOrClose}
                  className={staffButton({ className: "min-h-12 w-full text-[14.5px]" })}
                >
                  {hasNext ? `Ô tiếp theo (${currentIndex + 2}/${queueItems.length})` : "Xong"}
                </button>
              ) : (
                <div className="flex w-full gap-2.5">
                  <button
                    type="button"
                    onClick={openBackroom}
                    className={staffButton({
                      variant: "secondary",
                      className: "min-h-12 flex-1 text-[14px]",
                    })}
                  >
                    Hết kho
                  </button>
                  <button
                    type="button"
                    onClick={resetTransientState}
                    className={staffButton({ className: "min-h-12 flex-[1.4] text-[14.5px]" })}
                  >
                    Chụp lại
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3 border-t border-[#545968] bg-[#0E121B]/58 px-4 pt-3 pb-[max(18px,env(safe-area-inset-bottom))]">
            {networkError ? (
              <div className="flex flex-col gap-2.5 rounded-[10px] border border-[#D9534F] bg-[#D9534F]/90 p-3">
                <div className="text-[13px] font-medium text-white">{networkError}</div>
                <div className="flex items-center gap-2.5">
                  {retryPhotoUri ? (
                    <button
                      type="button"
                      onClick={() => void submitPhoto(retryPhotoUri)}
                      className={staffButton({
                        size: "sm",
                        className: "min-h-10 flex-1 bg-[#202634] text-[13.5px] hover:bg-secondary",
                      })}
                    >
                      <RotateCcw size={16} strokeWidth={2} />
                      Gửi lại
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={resetTransientState}
                    className={cn(
                      "inline-flex min-h-10 items-center justify-center rounded-[3.2px] border border-white px-3.5 text-[13.5px] font-medium text-white transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      !retryPhotoUri && "flex-1",
                    )}
                  >
                    Chụp lại
                  </button>
                </div>
              </div>
            ) : null}

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                aria-label="Báo hết kho"
                onClick={openBackroom}
                className="inline-flex min-h-11 min-w-[92px] items-center justify-center rounded-full border border-border bg-[#293042]/88 px-3.5 text-[13.5px] font-medium text-white transition-colors hover:border-[#94989B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Hết kho
              </button>

              <button
                type="button"
                aria-label="Chụp xác nhận ô"
                disabled={isBusy}
                onClick={() => void handleCapturePress()}
                className="inline-flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full border-4 border-white bg-white/16 transition-transform active:scale-95 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="h-14 w-14 rounded-full bg-white" aria-hidden="true" />
              </button>

              <div className="min-w-[92px]" aria-hidden="true" />
            </div>
          </div>
        )}
      </div>

      {isBusy ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-[#0E121B]/72 font-medium text-white"
        >
          <div className="h-[34px] w-[34px] animate-spin rounded-full border-[3px] border-primary/25 border-t-[#3F80EA]" />
          <div className="text-[15px]">Đang kiểm tra ô…</div>
        </div>
      ) : null}

      <BackroomSheet
        open={Boolean(backroomTarget)}
        onOpenChange={(open) => {
          if (!open) setBackroomTarget(null)
        }}
        target={backroomTarget}
        onSubmitted={() => {
          advanceOrClose()
        }}
      />
    </div>
  )
}
