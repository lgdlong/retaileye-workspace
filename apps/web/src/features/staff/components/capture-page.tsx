import { Flashlight } from "@phosphor-icons/react"
import type { StaffShelf, StaffShelfCell } from "@retaileye/shared"
import { useNavigate } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { toast } from "sonner"
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet"
import { cn } from "@/lib/utils"
import { STAFF_UI } from "@/mock-data/staff/ui"
import {
  useCaptureShelfMutation,
  useCompleteSpotAuditMutation,
  useMarkSpotAuditShelfMutation,
} from "../api/use-staff-mutations"
import {
  useShelfCellsQuery,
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
  if (hrs > 0) return `${hrs}g ${String(mins).padStart(2, "0")}p`
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

const QR_BLOCKS: ReadonlyArray<readonly [number, number, number, number, string?]> = [
  [10, 10, 42, 42],
  [16, 16, 30, 30, "#0E1118"],
  [22, 22, 18, 18],
  [108, 10, 42, 42],
  [114, 16, 30, 30, "#0E1118"],
  [120, 22, 18, 18],
  [10, 108, 42, 42],
  [16, 114, 30, 30, "#0E1118"],
  [22, 120, 18, 18],
  [62, 14, 10, 10],
  [80, 14, 16, 10],
  [64, 32, 14, 12],
  [86, 34, 10, 14],
  [14, 64, 12, 12],
  [34, 62, 16, 10],
  [62, 62, 14, 14],
  [84, 64, 12, 10],
  [108, 64, 14, 14],
  [130, 62, 18, 12],
  [20, 84, 14, 12],
  [44, 82, 10, 16],
  [66, 86, 16, 10],
  [92, 84, 12, 14],
  [114, 86, 14, 12],
  [136, 88, 12, 10],
  [64, 112, 12, 14],
  [84, 110, 16, 12],
  [110, 110, 14, 14],
  [132, 112, 16, 12],
  [66, 134, 18, 12],
  [92, 134, 12, 14],
  [114, 134, 16, 12],
  [136, 136, 12, 12],
]

function QrCodeSvg() {
  return (
    <svg viewBox="0 0 160 160" width="144" height="144" aria-label="Mã QR kệ hàng">
      {QR_BLOCKS.map((b, idx) => (
        <rect
          key={idx}
          x={b[0]}
          y={b[1]}
          width={b[2]}
          height={b[3]}
          rx="2"
          fill={b[4] ?? "#EAEAEC"}
        />
      ))}
    </svg>
  )
}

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

function resolveShelf(shelves: readonly StaffShelf[], shelfId?: string): StaffShelf {
  const targetId = shelfId?.trim() || STAFF_UI.defaultShelfId
  const found = shelves.find((s) => s.id.toLowerCase() === targetId.toLowerCase())
  if (found) return found
  return { id: targetId, label: targetId, floor: "Tầng 2", counter: "Kệ 2/3 trong ca" }
}

export function StaffCapturePage({ shelf, mode, free = false, taskId }: StaffCapturePageProps) {
  const navigate = useNavigate()
  const { data: shellData } = useStaffShellQuery()
  const { data: spotAudits } = useSpotAuditsQuery()
  const activeTask = taskId ? spotAudits.find((t) => t.id === taskId) : undefined
  const taskFilteredShelves =
    activeTask && activeTask.shelves && activeTask.shelves.length > 0
      ? shellData.shelves.filter((s) => matchesTaskShelf(s, activeTask.shelves ?? []))
      : shellData.shelves
  const shelves = taskFilteredShelves.length > 0 ? taskFilteredShelves : shellData.shelves

  function isShelfCaptured(s: StaffShelf): boolean {
    if (activeTask) {
      return (activeTask.capturedShelves ?? []).some(
        (cs) => cs === s.id || cs === s.label || cs.startsWith(`${s.id} `),
      )
    }
    return Boolean(shellData.capturedShelves[s.id])
  }

  const autoShelf = shelf
    ? resolveShelf(shelves, shelf)
    : (shelves.find((s) => !isShelfCaptured(s)) ?? shelves[0] ?? resolveShelf(shelves, undefined))

  const [step, setStep] = useState<"qr" | "camera">(
    mode === "camera" || (Boolean(activeTask) && mode !== "qr") ? "camera" : "qr",
  )
  const [selectedShelf, setSelectedShelf] = useState<StaffShelf>(() => autoShelf)
  const [userOverrodeShelf, setUserOverrodeShelf] = useState(false)
  const [shelfPicked, setShelfPicked] = useState(() => Boolean(shelf || autoShelf.id))
  const [torchOn, setTorchOn] = useState(false)
  const [manualOpen, setManualOpen] = useState(false)
  const [manualInput, setManualInput] = useState(selectedShelf.id)
  const [pickOtherOpen, setPickOtherOpen] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    if (!activeTask?.deadlineIso) return
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [activeTask?.deadlineIso])

  const markTaskShelf = useMarkSpotAuditShelfMutation()
  const completeSpotAudit = useCompleteSpotAuditMutation()

  useEffect(() => {
    setUserOverrodeShelf(false)
  }, [taskId, shelf])

  useEffect(() => {
    if (shelf) {
      setSelectedShelf(resolveShelf(shelves, shelf))
      setShelfPicked(true)
    } else if (!userOverrodeShelf || !shelves.some((s) => s.id === selectedShelf.id)) {
      setSelectedShelf(autoShelf)
      setShelfPicked(true)
    }
    if (mode === "camera" || (Boolean(activeTask) && mode !== "qr")) {
      setStep("camera")
    } else if (mode === "qr") {
      setStep("qr")
    }
  }, [shelf, mode, shelves, activeTask, autoShelf, userOverrodeShelf, selectedShelf.id])

  const { data: cellsData } = useShelfCellsQuery(selectedShelf.id)
  const captureMutation = useCaptureShelfMutation()
  const camera = useCamera(step === "camera")

  function openManualSheet() {
    setManualInput(selectedShelf.id)
    setManualOpen(true)
  }

  function handleConfirmManual() {
    const val = manualInput.trim() || selectedShelf.id
    if (activeTask) {
      const matched = shelves.find(
        (s) =>
          s.id.toLowerCase() === val.toLowerCase() || s.label.toLowerCase() === val.toLowerCase(),
      )
      if (!matched) {
        toast.error("Kệ này không thuộc nhiệm vụ đột xuất đang thực hiện.")
        return
      }
      setSelectedShelf(matched)
    } else {
      setSelectedShelf(resolveShelf(shelves, val))
    }
    setUserOverrodeShelf(true)
    setShelfPicked(true)
    setManualOpen(false)
    setStep("camera")
  }

  function handleShutter() {
    if (analyzing) return
    const photoDataUrl = camera.captureDataUrl()
    setAnalyzing(true)
    window.setTimeout(() => {
      captureMutation.mutate(
        { shelf: selectedShelf.id, photoDataUrl },
        {
          onSettled: () => {
            if (activeTask) {
              markTaskShelf.mutate({ taskId: activeTask.id, shelfId: selectedShelf.id })
            }
            setAnalyzing(false)
            void navigate({
              to: "/staff/analysis",
              search: {
                shelf: selectedShelf.id,
                taskId: activeTask?.id,
              },
            })
          },
        },
      )
    }, 700)
  }

  const countdown = activeTask ? formatCountdown(activeTask.deadlineIso, nowMs) : null
  const taskTotalShelves = activeTask?.shelves?.length ?? 0
  const taskCapturedCount = activeTask?.capturedShelves?.length ?? 0
  const allTaskShelvesCaptured =
    Boolean(activeTask) && taskTotalShelves > 0 && taskCapturedCount >= taskTotalShelves

  return (
    <section aria-label="Quét QR và Chụp" className="flex flex-col gap-3 pb-4">
      {activeTask ? (
        <div className="rounded-[6px] border border-primary/40 bg-card px-3.5 py-2.5 text-[12px]">
          <div className="flex items-center justify-between gap-2">
            <span className="font-medium text-white">
              Nhiệm vụ đột xuất ({taskCapturedCount}/{taskTotalShelves} kệ)
            </span>
            <span className="font-medium text-[#CC8B37]">
              {countdown ? `Còn ${countdown}` : `Hạn ${activeTask.deadline}`}
            </span>
          </div>
          <div className="mt-1 text-[#94989B]">
            Kệ cần chụp: {(activeTask.shelves ?? [activeTask.shelf]).join(", ")}
          </div>
          {allTaskShelvesCaptured && activeTask.status !== "Hoàn tất" ? (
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
              className={staffButton({ size: "sm", className: "mt-2 w-full" })}
            >
              Hoàn tất nhiệm vụ
            </button>
          ) : null}
        </div>
      ) : null}
      {step === "qr" ? (
        <div className="flex flex-col gap-3">
          <div className="relative flex h-[310px] w-full items-center justify-center overflow-hidden rounded-[8px] bg-[#0E1118]">
            <div className="flex h-[200px] w-[200px] items-center justify-center rounded-[8px] border-2 border-dashed border-primary bg-primary/[0.04]">
              <QrCodeSvg />
            </div>
          </div>

          <div className="text-center font-medium text-white">Đưa mã QR vào giữa khung</div>

          <label className="text-[12px] text-[#94989B]" htmlFor="s2ShelfSelect">
            Hoặc chọn kệ trong danh sách
          </label>
          <select
            id="s2ShelfSelect"
            value={selectedShelf.id}
            onChange={(e) => {
              if (!e.target.value) return
              setSelectedShelf(resolveShelf(shelves, e.target.value))
              setUserOverrodeShelf(true)
              setShelfPicked(true)
              setStep("camera")
            }}
            className="h-10 w-full rounded-[3.2px] border border-[#94989B] bg-card px-2.5 py-1 text-[13.2px] text-[#BFC1C6] outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
          >
            <option value="">Chọn kệ trong danh sách…</option>
            {shelves.map((s) => (
              <option key={s.id} value={s.id}>
                {isShelfCaptured(s) ? `✓ ${s.label} (đã chụp)` : s.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={openManualSheet}
            className={staffButton({ variant: "secondary", className: "w-full" })}
          >
            Nhập mã kệ
          </button>

          <button
            type="button"
            disabled={!shelfPicked}
            onClick={() => {
              setStep("camera")
              toast.success(STAFF_UI.toasts.qrRecognized(selectedShelf.id))
            }}
            className={staffButton({ className: "w-full" })}
          >
            Giả lập quét được
          </button>
          {!shelfPicked ? (
            <p className="m-0 text-center text-[12px] text-[#94989B]">
              Chọn kệ ở trên trước khi chụp
            </p>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[14px] font-medium text-white">
                {selectedShelf.id} · {selectedShelf.floor}
              </div>
              {!free ? (
                <div className="text-[12px] text-[#94989B]">{selectedShelf.counter}</div>
              ) : null}
            </div>

            {/* shortcut: không có đèn pin thật, chỉ đổi nhãn — nâng cấp khi có MediaStreamTrack.applyConstraints({advanced:[{torch:true}]}) */}
            <button
              type="button"
              onClick={() => setTorchOn((prev) => !prev)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium whitespace-nowrap transition-colors",
                torchOn
                  ? "border-warning bg-warning/15 text-warning"
                  : "border-border bg-secondary text-foreground hover:text-white",
              )}
            >
              <Flashlight size={14} weight="thin" />
              <span>{torchOn ? "Đèn: Bật" : "Đèn pin"}</span>
            </button>
          </div>

          <CameraPreview
            videoRef={camera.videoRef}
            status={camera.status}
            fallback={<ShelfPreviewFallbackSvg cells={cellsData.cells} />}
            defaultHint="Đưa toàn bộ kệ vào khung"
            cornerGuides
          />

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={() => setPickOtherOpen(true)}
              className={staffButton({ variant: "secondary", size: "sm" })}
            >
              Chọn kệ khác
            </button>

            <button
              type="button"
              aria-label="Chụp ảnh kệ"
              onClick={handleShutter}
              className="inline-flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-full border-4 border-white bg-primary-fill text-[20px] text-white transition-transform hover:bg-primary-fill-hover active:scale-95"
            >
              ◉
            </button>

            <button
              type="button"
              onClick={() => setStep("qr")}
              className={staffButton({ variant: "secondary", size: "sm" })}
            >
              Quét lại QR
            </button>
          </div>
        </div>
      )}

      {/* Manual Shelf Code Sheet */}
      <BottomSheet open={manualOpen} onOpenChange={setManualOpen}>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>Nhập mã kệ</BottomSheetTitle>
            <BottomSheetDescription>Dùng khi mã QR bị mờ hoặc rách</BottomSheetDescription>
          </BottomSheetHeader>

          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="Ví dụ: Kệ 3"
            className="h-8 w-full rounded-[3.2px] border border-[#94989B] bg-card px-2.5 py-1 text-[13.2px] text-[#BFC1C6] outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
          />

          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {shelves.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setManualInput(s.id)}
                className="rounded-full border border-border bg-card px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap text-foreground transition-colors hover:border-primary hover:text-white"
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={handleConfirmManual} className={staffButton()}>
              Xác nhận
            </button>
            <button
              type="button"
              onClick={() => setManualOpen(false)}
              className={staffButton({ variant: "secondary" })}
            >
              Hủy
            </button>
          </div>
        </BottomSheetContent>
      </BottomSheet>

      {/* Pick Other Shelf Sheet */}
      <BottomSheet open={pickOtherOpen} onOpenChange={setPickOtherOpen}>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>Chọn kệ khác</BottomSheetTitle>
            <BottomSheetDescription className="sr-only">
              Chọn kệ hàng để chụp ảnh
            </BottomSheetDescription>
          </BottomSheetHeader>

          <div className="flex flex-col gap-2">
            {shelves.map((s) => {
              const done = isShelfCaptured(s)
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSelectedShelf(s)
                    setUserOverrodeShelf(true)
                    setPickOtherOpen(false)
                  }}
                  className={staffButton({
                    variant: s.id === selectedShelf.id ? "primary" : "secondary",
                    className: "w-full",
                  })}
                >
                  {done ? `✓ ${s.label} (đã chụp)` : s.label}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => setPickOtherOpen(false)}
            className={staffButton({ className: "w-full" })}
          >
            Đóng
          </button>
        </BottomSheetContent>
      </BottomSheet>

      {/* Analyzing Overlay */}
      {analyzing ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-2.5 bg-[#0E1118]/78 font-medium text-white"
        >
          <div className="h-[34px] w-[34px] animate-spin rounded-full border-[3px] border-primary/25 border-t-primary" />
          <div>Đang gửi ảnh &amp; phân tích…</div>
        </div>
      ) : null}
    </section>
  )
}
