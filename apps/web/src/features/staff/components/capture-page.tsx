import { parseShelfIds, type StaffShelf, type StaffShelfCell } from "@retaileye/shared"
import { useNavigate, useRouter } from "@tanstack/react-router"
import { Check, Flashlight, RotateCcw, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { STAFF_UI } from "@/mock-data/staff/ui"
import { useCaptureShelfMutation, useMarkSpotAuditShelfMutation } from "../api/use-staff-mutations"
import {
  useShelfCellsQuery,
  useShiftsQuery,
  useSpotAuditsQuery,
  useStaffShellQuery,
} from "../api/use-staff-queries"
import { useCamera } from "../hooks/use-camera"
import { CameraPreview } from "./camera-preview"
import { staffButton } from "./staff-button"

export interface StaffCapturePageProps {
  shelf?: string
  mode?: "qr" | "camera"
  free?: boolean
  taskId?: string
  shiftId?: string
}

function matchesTaskShelf(shelfItem: StaffShelf, taskShelves: readonly string[]): boolean {
  return taskShelves.some(
    (ts) => ts === shelfItem.id || ts === shelfItem.label || ts.startsWith(`${shelfItem.id} `),
  )
}

function formatCountdown(deadlineIso: string | null | undefined, nowMs: number): string | null {
  if (!deadlineIso) return null
  const target = new Date(deadlineIso).getTime()
  if (Number.isNaN(target)) return null
  const diffSec = Math.max(0, Math.floor((target - nowMs) / 1000))
  if (diffSec === 0) return "Đã hết hạn"
  const hrs = Math.floor(diffSec / 3600)
  const mins = Math.floor((diffSec % 3600) / 60)
  const secs = diffSec % 60
  if (hrs > 0) return `${hrs}g${String(mins).padStart(2, "0")}p`
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

interface BarcodeDetectorLike {
  detect(source: CanvasImageSource): Promise<Array<{ rawValue: string }>>
}

type BarcodeDetectorCtor = new (options?: { formats?: string[] }) => BarcodeDetectorLike

function ShelfPreviewFallbackSvg({ cells }: { cells: readonly StaffShelfCell[] }) {
  const w = 360
  const h = 270
  const padX = 16
  const padY = 14
  const gapX = 8
  const gapY = 10
  const cols = 4
  const rows = 3
  const cellW = (w - padX * 2 - gapX * (cols - 1)) / cols
  const cellH = (h - padY * 2 - gapY * (rows - 1)) / rows

  return (
    <svg className="block h-full w-full" viewBox={`0 0 ${w} ${h}`}>
      <rect x="0" y="0" width={w} height={h} fill="#151922" />
      {[0, 1, 2].map((r) => (
        <rect
          key={r}
          x="8"
          y={padY + r * (cellH + gapY) + cellH}
          width={w - 16}
          height="5"
          rx="2"
          fill="#343A4B"
        />
      ))}
      {cells.map((cell) => {
        const x = padX + cell.col * (cellW + gapX)
        const y = padY + cell.row * (cellH + gapY)
        const bottleCount = cell.status === "low" ? 1 : 3
        return (
          <g key={cell.pos}>
            {cell.status !== "empty"
              ? Array.from({ length: bottleCount }).map((_, i) => {
                  const bx = x + 10 + i * 20
                  const by = y + cellH - 38 - 4
                  const fillCol =
                    cell.status === "wrong" && i === 1 ? "#1F9BCF" : cell.skuColor || "#3F80EA"
                  return (
                    <g key={i}>
                      <rect x={bx + 4} y={by - 5} width="6" height="5" rx="1" fill="#A9ACB3" />
                      <rect
                        x={bx}
                        y={by}
                        width="14"
                        height="38"
                        rx="3"
                        fill={fillCol}
                        opacity="0.85"
                      />
                      <rect
                        x={bx + 2}
                        y={by + 10}
                        width="10"
                        height="10"
                        rx="1"
                        fill="#FFFFFF"
                        opacity="0.25"
                      />
                    </g>
                  )
                })
              : null}
            <rect
              x={x}
              y={y}
              width={cellW}
              height={cellH}
              rx="4"
              fill="transparent"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
          </g>
        )
      })}
    </svg>
  )
}

export function StaffCapturePage({ shelf, taskId, shiftId }: StaffCapturePageProps) {
  const navigate = useNavigate()
  const router = useRouter()
  const { data: shellData } = useStaffShellQuery()
  const { data: spotAudits } = useSpotAuditsQuery()
  const { data: shiftsData } = useShiftsQuery()
  const activeTask = taskId ? spotAudits.find((t) => t.id === taskId) : undefined

  const shift = shiftId
    ? [...shiftsData.shifts.today, ...shiftsData.shifts.week].find((s) => s.id === shiftId)
    : undefined
  const allowedShelfIds = shift ? parseShelfIds(shift.shelves) : []
  const taskShelves = activeTask?.shelves ?? []
  const shelves = shellData.shelves.filter((s) => {
    if (activeTask && taskShelves.length > 0) return matchesTaskShelf(s, taskShelves)
    return allowedShelfIds.length === 0 || allowedShelfIds.includes(s.id)
  })
  const capturedMap = shellData.capturedShelves

  function isShelfCaptured(shelfItem: { id: string; label: string }): boolean {
    if (activeTask) {
      return (activeTask.capturedShelves ?? []).some(
        (cs) => cs === shelfItem.id || cs === shelfItem.label || cs.startsWith(`${shelfItem.id} `),
      )
    }
    return Boolean(capturedMap[shelfItem.id])
  }

  const [prevParamShelfId, setPrevParamShelfId] = useState<string | undefined>(shelf)
  const [selectedShelfId, setSelectedShelfId] = useState<string>(shelf ?? "")
  const [phase, setPhase] = useState<"qr" | "capture">("qr")
  const [qrMatched, setQrMatched] = useState(false)
  const [qrBlockedMessage, setQrBlockedMessage] = useState<string | null>(null)
  const [torch, setTorch] = useState(false)
  const [isCapturing, setIsCapturing] = useState(false)
  const [retryPhotoUri, setRetryPhotoUri] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [nowMs, setNowMs] = useState(() => Date.now())

  if (shelf !== prevParamShelfId) {
    setPrevParamShelfId(shelf)
    if (shelf) setSelectedShelfId(shelf)
    setQrMatched(false)
    setQrBlockedMessage(null)
    setPhase("qr")
  }

  useEffect(() => {
    if (!activeTask?.deadlineIso) return
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [activeTask?.deadlineIso])

  const selectedShelf = shelves.find((s) => s.id === selectedShelfId)

  const { data: cellsData } = useShelfCellsQuery(
    selectedShelf?.id ?? shelves[0]?.id ?? STAFF_UI.defaultShelfId,
  )
  const captureMutation = useCaptureShelfMutation()
  const markTaskShelf = useMarkSpotAuditShelfMutation()
  const camera = useCamera(true)
  const isBusy = isCapturing || captureMutation.isPending

  function handleBarcodeScanned(raw: string) {
    if (phase !== "qr" || qrMatched || isCapturing || captureMutation.isPending) return
    const value = raw.trim()
    const matched = shelves.find(
      (s) => s.id.toLowerCase() === value.toLowerCase() || value.includes(s.id),
    )
    if (!matched) {
      if (activeTask) {
        setQrBlockedMessage("Kệ không thuộc nhiệm vụ đột xuất")
      }
      return
    }
    setQrBlockedMessage(null)
    setSelectedShelfId(matched.id)
    setQrMatched(true)
  }

  const scanRef = useRef<(raw: string) => void>(() => {})
  scanRef.current = handleBarcodeScanned

  useEffect(() => {
    if (phase !== "qr" || qrMatched || camera.status !== "live") return
    const maybeCtor: unknown = Reflect.get(window, "BarcodeDetector")
    if (typeof maybeCtor !== "function") return
    // BarcodeDetector is Chromium-only and absent from the TS DOM lib
    const Ctor = maybeCtor as BarcodeDetectorCtor
    let detector: BarcodeDetectorLike
    try {
      detector = new Ctor({ formats: ["qr"] })
    } catch {
      return
    }
    let cancelled = false
    let timer = 0
    const scan = async () => {
      if (cancelled) return
      const video = camera.videoRef.current
      if (video && video.readyState >= 2 && video.videoWidth > 0) {
        try {
          const codes = await detector.detect(video)
          const raw = codes[0]?.rawValue
          if (!cancelled && raw) scanRef.current(raw)
        } catch {
          // ignore transient detector errors
        }
      }
      if (!cancelled) timer = window.setTimeout(scan, 350)
    }
    void scan()
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [phase, qrMatched, camera.status, camera.videoRef])

  function handleSimulateScan() {
    if (phase !== "qr" || qrMatched || shelves.length === 0) return
    const target =
      shelves.find((s) => s.id === selectedShelfId) ??
      shelves.find((s) => !isShelfCaptured(s)) ??
      shelves[0]
    if (!target) return
    setQrBlockedMessage(null)
    setSelectedShelfId(target.id)
    setQrMatched(true)
  }

  async function uploadPhoto(photo: string, shelfIdToUse: string) {
    setUploadError(null)
    try {
      await captureMutation.mutateAsync({ shelf: shelfIdToUse, photoDataUrl: photo })
      if (activeTask) {
        await markTaskShelf.mutateAsync({ taskId: activeTask.id, shelfId: shelfIdToUse })
      }
      setRetryPhotoUri(null)
      setQrMatched(false)
      setPhase("qr")
      void navigate({
        to: "/staff/analysis",
        replace: true,
        search: {
          shelf: shelfIdToUse,
          ...(activeTask ? { taskId: activeTask.id } : {}),
          ...(shiftId ? { shiftId } : {}),
        },
      })
    } catch {
      setRetryPhotoUri(photo)
      setUploadError("Mất kết nối — ảnh đã được giữ tạm")
    }
  }

  async function handleCapturePress() {
    if (isCapturing || captureMutation.isPending) return
    if (phase !== "capture" || !selectedShelfId || !qrMatched) {
      setQrBlockedMessage("Chụp mã QR trên kệ trước khi chụp kệ")
      return
    }
    setIsCapturing(true)
    try {
      let photo = camera.captureDataUrl()
      if (!photo) {
        if (camera.status === "live") {
          setUploadError("Không chụp được ảnh, thử lại")
          return
        }
        // camera unavailable (denied/unsupported): keep the demo flow working
        photo = "mock://photo"
      }
      await uploadPhoto(photo, selectedShelfId)
    } finally {
      setIsCapturing(false)
    }
  }

  const countdown = activeTask ? formatCountdown(activeTask.deadlineIso, nowMs) : null
  const permissionBlocked = camera.status === "denied" || camera.status === "unsupported"

  return (
    <section aria-label="Quét QR và Chụp" className="flex flex-col gap-3">
      <div className="relative flex min-h-[540px] flex-col overflow-hidden rounded-[12px] bg-[#0E121B]">
        <div className="flex items-center justify-between gap-2.5 px-3.5 pt-3.5">
          <button
            type="button"
            aria-label="Đóng camera"
            onClick={() => router.history.back()}
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#202634]/72 text-white transition-colors hover:bg-[#202634] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X size={22} strokeWidth={2} />
          </button>

          <div className="flex min-h-[38px] flex-1 items-center justify-center gap-2 rounded-full bg-[#202634]/78 px-3.5">
            <span className="truncate text-[13.5px] font-medium text-white">
              {phase === "qr"
                ? qrMatched && selectedShelf
                  ? `QR hợp lệ · ${selectedShelf.id} · ${selectedShelf.floor}`
                  : "Bước 1 · Quét QR trên kệ"
                : selectedShelf
                  ? `Bước 2 · Chụp kệ · ${selectedShelf.id}`
                  : "Bước 2 · Chụp kệ"}
            </span>
            {qrMatched ? (
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#4BBF73]/20 px-1.5 py-0.5">
                <Check size={12} color="#4BBF73" strokeWidth={2.5} aria-hidden="true" />
                <span className="text-[11px] font-medium text-[#4BBF73]">QR</span>
              </span>
            ) : null}
          </div>

          {/* shortcut: chưa bật đèn pin thật trên web, chỉ đổi trạng thái nút */}
          <button
            type="button"
            aria-label={torch ? "Tắt đèn flash" : "Bật đèn flash"}
            aria-pressed={torch}
            title={torch ? "Tắt đèn flash" : "Bật đèn flash"}
            onClick={() => setTorch((prev) => !prev)}
            className={cn(
              "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              torch ? "bg-primary-fill" : "bg-[#202634]/72 hover:bg-[#202634]",
            )}
          >
            <Flashlight size={20} strokeWidth={2} />
          </button>
        </div>

        <div className="relative px-3.5 py-3">
          <div className="relative">
            <CameraPreview
              videoRef={camera.videoRef}
              status={camera.status}
              fallback={
                <div className="relative h-full w-full">
                  <ShelfPreviewFallbackSvg cells={cellsData?.cells ?? []} />
                  {permissionBlocked ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0E1118]/65 p-4 text-center">
                      <div className="text-[15px] font-medium text-white">
                        Cần quyền Camera để chụp kệ
                      </div>
                      <div className="text-[12px] text-[#A9ACB3]">
                        {phase === "qr" && !qrMatched
                          ? "Vẫn có thể dùng nút giả lập quét QR để demo."
                          : "Đang dùng khung mô phỏng."}
                      </div>
                    </div>
                  ) : null}
                </div>
              }
              defaultHint={
                phase === "qr" ? "Đưa mã QR trên kệ vào khung" : "Đưa toàn bộ kệ vào khung"
              }
              cornerGuides
            />

            <div className="pointer-events-none absolute inset-x-0 top-0 flex aspect-[4/3] flex-col items-center justify-between p-3">
              <div>
                {activeTask ? (
                  <div className="whitespace-nowrap rounded-full border border-primary bg-[#202634]/90 px-3 py-1 text-[12px] font-medium text-white">
                    Đột xuất {activeTask.capturedShelves?.length ?? 0}/
                    {activeTask.shelves?.length ?? 0} kệ · {countdown ?? activeTask.deadline}
                  </div>
                ) : null}
              </div>
              <div>
                {phase === "qr" ? (
                  <div className="absolute inset-x-4 top-1/3 rounded-[14px] bg-[#0E121B]/85 p-4 text-center">
                    {qrMatched && selectedShelf ? (
                      <>
                        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full border border-[#4BBF73] bg-[#4BBF73]/15">
                          <Check size={26} color="#4BBF73" strokeWidth={2.5} aria-hidden="true" />
                        </div>
                        <div className="text-[15px] font-medium text-white">
                          Đã quét QR kệ {selectedShelf.id}
                        </div>
                        <div className="mt-1 text-[12.5px] text-[#A9ACB3]">
                          QR đã tích xanh · bấm “Tiếp tục chụp kệ” để sang bước 2
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="text-[15px] font-medium text-white">
                          Bước 1 · Quét QR trên kệ
                        </div>
                        <div className="mt-1 text-[12.5px] text-[#A9ACB3]">
                          Chụp mã QR trên kệ trước — QR tích xanh mới cho chụp kệ
                        </div>
                      </>
                    )}
                  </div>
                ) : null}
              </div>
              <div>
                {qrBlockedMessage ? (
                  <div className="rounded-[8px] bg-[#D9534F]/92 px-3 py-1.5 text-[12px] font-medium text-white">
                    {qrBlockedMessage}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-auto flex flex-col gap-3.5 bg-[#0E121B]/55 px-3.5 pb-4 pt-3">
          {uploadError && retryPhotoUri ? (
            <div className="flex flex-col gap-2.5 rounded-[10px] bg-[#D9534F]/90 p-3">
              <div className="text-[13px] font-medium text-white">{uploadError}</div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  aria-label="Gửi lại ảnh"
                  onClick={() => {
                    if (selectedShelfId) void uploadPhoto(retryPhotoUri, selectedShelfId)
                  }}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-[8px] bg-[#202634] text-[13.5px] font-medium text-white"
                >
                  <RotateCcw size={16} strokeWidth={2} />
                  Gửi lại
                </button>
                <button
                  type="button"
                  aria-label="Chụp lại"
                  onClick={() => {
                    setRetryPhotoUri(null)
                    setUploadError(null)
                  }}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-[8px] border border-white px-3.5 text-[13.5px] font-medium text-white"
                >
                  Chụp lại
                </button>
              </div>
            </div>
          ) : null}

          {uploadError && !retryPhotoUri ? (
            <div className="rounded-[8px] bg-[#D9534F]/90 px-3 py-2 text-[12.5px] font-medium text-white">
              {uploadError}
            </div>
          ) : null}

          {phase === "qr" ? (
            <div className="flex flex-col gap-3">
              {qrMatched && selectedShelf ? (
                <div className="rounded-[10px] border border-[#4BBF73]/40 bg-[#4BBF73]/12 p-3 text-center">
                  <div className="flex items-center justify-center gap-1.5 text-[13.5px] font-medium text-[#4BBF73]">
                    <Check size={16} strokeWidth={2.5} aria-hidden="true" />
                    QR đã xác nhận · {selectedShelf.id} · {selectedShelf.floor}
                  </div>
                  <div className="mt-1 text-[12px] text-[#A9ACB3]">
                    Bấm “Tiếp tục chụp kệ” để sang bước 2
                  </div>
                </div>
              ) : (
                <div className="rounded-[8px] bg-[#CC8B37]/90 px-3 py-2 text-center text-[12.5px] font-normal text-white">
                  Chụp mã QR trên kệ trước — QR tích xanh mới cho chụp kệ
                </div>
              )}
              {qrMatched ? (
                <button
                  type="button"
                  onClick={() => setPhase("capture")}
                  className={staffButton({ variant: "primary", className: "w-full" })}
                >
                  Tiếp tục chụp kệ
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSimulateScan}
                  className={staffButton({
                    variant: "secondary",
                    size: "sm",
                    className: "self-center",
                  })}
                >
                  Giả lập quét QR
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {selectedShelf ? (
                <div className="text-center text-[12.5px] text-[#A9ACB3]">
                  Bước 2 · Đưa toàn bộ kệ {selectedShelf.id} vào khung rồi bấm chụp
                </div>
              ) : null}
              <div className="flex items-center justify-center">
                <button
                  type="button"
                  aria-label="Chụp ảnh kệ"
                  disabled={isBusy}
                  onClick={() => void handleCapturePress()}
                  className={cn(
                    "inline-flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 border-white bg-white/16 transition-opacity active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    isBusy && "opacity-50",
                  )}
                >
                  <span className="h-14 w-14 rounded-full bg-white" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>

        {isBusy ? (
          <div
            role="status"
            aria-live="polite"
            className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-[#0E121B]/72"
          >
            <div className="h-[34px] w-[34px] animate-spin rounded-full border-[3px] border-primary/25 border-t-primary" />
            <div className="text-[15px] font-medium text-white">Đang phân tích…</div>
          </div>
        ) : null}
      </div>
    </section>
  )
}
