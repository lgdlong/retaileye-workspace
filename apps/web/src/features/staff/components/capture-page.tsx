import { parseShelfIds, type StaffShelf, type StaffShelfCell } from "@retaileye/shared"
import { useNavigate, useRouter } from "@tanstack/react-router"
import { Check, Flashlight, Keyboard as KeyboardIcon, RotateCcw, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet"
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

  const autoShelf =
    !shelf && shelves.length > 0
      ? (shelves.find((s) => !isShelfCaptured(s)) ?? shelves[0])
      : undefined

  const [prevParamShelfId, setPrevParamShelfId] = useState<string | undefined>(shelf)
  const [selectedShelfId, setSelectedShelfId] = useState<string>(shelf ?? "")
  const [userOverrodeShelf, setUserOverrodeShelf] = useState(false)
  const [qrMatched, setQrMatched] = useState(false)
  const [qrBlockedMessage, setQrBlockedMessage] = useState<string | null>(null)
  const [torch, setTorch] = useState(false)
  const [manualOpen, setManualOpen] = useState(false)
  const [manualQuery, setManualQuery] = useState("")
  const [isCapturing, setIsCapturing] = useState(false)
  const [chipHint, setChipHint] = useState(false)
  const [retryPhotoUri, setRetryPhotoUri] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [nowMs, setNowMs] = useState(() => Date.now())

  if (shelf !== prevParamShelfId) {
    setPrevParamShelfId(shelf)
    setUserOverrodeShelf(false)
    if (shelf) {
      setSelectedShelfId(shelf)
      setQrMatched(false)
    }
  }

  useEffect(() => {
    if (!activeTask?.deadlineIso) return
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [activeTask?.deadlineIso])

  useEffect(() => {
    if (shelf || !autoShelf) return
    const selectedStillValid = shelves.some((s) => s.id === selectedShelfId)
    if (!selectedStillValid || (!userOverrodeShelf && autoShelf.id !== selectedShelfId)) {
      setSelectedShelfId(autoShelf.id)
      setQrMatched(false)
    }
  }, [shelf, autoShelf, shelves, selectedShelfId, userOverrodeShelf])

  const selectedShelf = shelves.find((s) => s.id === selectedShelfId)
  const filteredManualShelves = shelves.filter((s) =>
    `${s.id} ${s.label}`.toLowerCase().includes(manualQuery.trim().toLowerCase()),
  )

  const { data: cellsData } = useShelfCellsQuery(
    selectedShelf?.id ?? shelves[0]?.id ?? STAFF_UI.defaultShelfId,
  )
  const captureMutation = useCaptureShelfMutation()
  const markTaskShelf = useMarkSpotAuditShelfMutation()
  const camera = useCamera(true)
  const isBusy = isCapturing || captureMutation.isPending

  function handleBarcodeScanned(raw: string) {
    if (isCapturing || captureMutation.isPending) return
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
    if (matched.id !== selectedShelfId) {
      setSelectedShelfId(matched.id)
      setUserOverrodeShelf(true)
      setQrMatched(true)
      setChipHint(false)
    }
  }

  const scanRef = useRef<(raw: string) => void>(() => {})
  scanRef.current = handleBarcodeScanned

  useEffect(() => {
    if (camera.status !== "live") return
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
  }, [camera.status, camera.videoRef])

  function handleSimulateScan() {
    if (shelves.length === 0) return
    const target =
      shelves.find((s) => !isShelfCaptured(s) && s.id !== selectedShelfId) ??
      shelves.find((s) => s.id !== selectedShelfId) ??
      shelves[0]
    if (!target) return
    if (target.id === selectedShelfId) {
      setQrBlockedMessage(null)
      setQrMatched(true)
      setChipHint(false)
      return
    }
    handleBarcodeScanned(target.id)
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
    if (!selectedShelfId) {
      setChipHint(true)
      return
    }
    setIsCapturing(true)
    setChipHint(false)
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
              {selectedShelf
                ? `${selectedShelf.id} · ${selectedShelf.floor}`
                : "Chọn kệ hoặc quét QR"}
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
                        Vẫn bấm nút chụp để demo bằng ảnh mô phỏng.
                      </div>
                    </div>
                  ) : null}
                </div>
              }
              defaultHint="Đưa toàn bộ kệ vào khung"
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

          <div
            className={cn(
              "flex items-center gap-2 overflow-x-auto pb-0.5",
              chipHint && "rounded-[12px] border border-warning px-1.5",
            )}
          >
            {shelves.map((shelfItem) => {
              const active = shelfItem.id === selectedShelfId
              const done = isShelfCaptured(shelfItem)
              return (
                <button
                  key={shelfItem.id}
                  type="button"
                  aria-label={`Chọn ${shelfItem.id}`}
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedShelfId(shelfItem.id)
                    setUserOverrodeShelf(true)
                    setQrMatched(false)
                    setChipHint(false)
                  }}
                  className={cn(
                    "inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    active
                      ? "border-primary-fill bg-primary-fill text-white"
                      : "border-[#545968] bg-[#293042]/88 text-[#A9ACB3] hover:text-white",
                  )}
                >
                  {done ? `✓ ${shelfItem.id}` : shelfItem.id}
                </button>
              )
            })}

            <button
              type="button"
              aria-label="Nhập mã kệ"
              onClick={() => setManualOpen(true)}
              className="inline-flex h-10 w-11 shrink-0 items-center justify-center rounded-full border border-[#545968] bg-[#293042]/88 text-white transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <KeyboardIcon size={18} strokeWidth={2} />
            </button>
          </div>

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

          <button
            type="button"
            onClick={handleSimulateScan}
            className={staffButton({ variant: "secondary", size: "sm", className: "self-center" })}
          >
            Giả lập quét QR
          </button>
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

      <BottomSheet open={manualOpen} onOpenChange={setManualOpen}>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>Chọn hoặc nhập mã kệ</BottomSheetTitle>
            <BottomSheetDescription className="sr-only">
              Chọn hoặc nhập mã kệ để chụp
            </BottomSheetDescription>
          </BottomSheetHeader>

          <input
            type="text"
            autoFocus
            value={manualQuery}
            onChange={(event) => setManualQuery(event.target.value)}
            placeholder="Nhập mã kệ (vd: Kệ 3)..."
            className="h-11 w-full rounded-[10px] border border-[#545968] bg-[#202634] px-3 text-[14px] text-white outline-none placeholder:text-[#7F838E] focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
          />

          <div className="flex flex-col gap-2">
            {filteredManualShelves.map((shelfItem) => (
              <button
                key={shelfItem.id}
                type="button"
                aria-label={`Chọn ${shelfItem.label}`}
                onClick={() => {
                  setSelectedShelfId(shelfItem.id)
                  setUserOverrodeShelf(true)
                  setQrMatched(false)
                  setChipHint(false)
                  setManualOpen(false)
                  setManualQuery("")
                }}
                className="flex min-h-12 w-full items-center justify-between gap-2 rounded-[10px] border border-[#545968] bg-[#202634] px-3.5 text-left transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="text-[14px] font-medium text-white">{shelfItem.label}</span>
                <span className="text-[12.5px] text-[#7F838E]">{shelfItem.floor}</span>
              </button>
            ))}
          </div>
        </BottomSheetContent>
      </BottomSheet>
    </section>
  )
}
