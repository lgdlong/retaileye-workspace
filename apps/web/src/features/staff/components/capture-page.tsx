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
import { useCaptureShelfMutation } from "../api/use-staff-mutations"
import { useShelfCellsQuery, useStaffShellQuery } from "../api/use-staff-queries"
import { useCamera } from "../hooks/use-camera"
import { CameraPreview } from "./camera-preview"

export interface StaffCapturePageProps {
  shelf?: string
  mode?: "qr" | "camera"
  free?: boolean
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

export function StaffCapturePage({ shelf, mode, free = false }: StaffCapturePageProps) {
  const navigate = useNavigate()
  const { data: shellData } = useStaffShellQuery()
  const shelves = shellData.shelves

  const [step, setStep] = useState<"qr" | "camera">(mode === "camera" ? "camera" : "qr")
  const [selectedShelf, setSelectedShelf] = useState<StaffShelf>(() => resolveShelf(shelves, shelf))
  const [shelfPicked, setShelfPicked] = useState(() => Boolean(shelf))
  const [torchOn, setTorchOn] = useState(false)
  const [manualOpen, setManualOpen] = useState(false)
  const [manualInput, setManualInput] = useState(selectedShelf.id)
  const [pickOtherOpen, setPickOtherOpen] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)

  useEffect(() => {
    if (shelf) {
      setSelectedShelf(resolveShelf(shelves, shelf))
      setShelfPicked(true)
    }
    if (mode === "camera") {
      setStep("camera")
    } else if (mode === "qr") {
      setStep("qr")
    }
  }, [shelf, mode, shelves])

  const { data: cellsData } = useShelfCellsQuery(selectedShelf.id)
  const captureMutation = useCaptureShelfMutation()
  const camera = useCamera(step === "camera")

  function openManualSheet() {
    setManualInput(selectedShelf.id)
    setManualOpen(true)
  }

  function handleConfirmManual() {
    const val = manualInput.trim() || selectedShelf.id
    setSelectedShelf(resolveShelf(shelves, val))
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
            setAnalyzing(false)
            void navigate({
              to: "/staff/analysis",
              search: { shelf: selectedShelf.id },
            })
          },
        },
      )
    }, 700)
  }

  return (
    <section aria-label="Quét QR và Chụp" className="flex flex-col gap-3 pb-4">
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
            value=""
            onChange={(e) => {
              if (!e.target.value) return
              setSelectedShelf(resolveShelf(shelves, e.target.value))
              setShelfPicked(true)
              setStep("camera")
            }}
            className="h-10 w-full rounded-[3.2px] border border-[#94989B] bg-card px-2.5 py-1 text-[13.2px] text-[#BFC1C6] outline-none focus:border-primary"
          >
            <option value="">Chọn kệ trong danh sách…</option>
            {shelves.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={openManualSheet}
            className="inline-flex h-10 w-full items-center justify-center rounded-[3.2px] border border-border bg-secondary px-4 py-2 text-[13.2px] font-medium whitespace-nowrap text-foreground transition-colors hover:border-[#94989B] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Nhập mã kệ
          </button>

          <button
            type="button"
            disabled={!shelfPicked}
            onClick={() => {
              setStep("camera")
              toast(STAFF_UI.toasts.qrRecognized(selectedShelf.id))
            }}
            className="inline-flex h-10 w-full items-center justify-center rounded-[3.2px] bg-primary-fill px-4 py-2 text-[13.2px] font-medium whitespace-nowrap text-white transition-colors hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50"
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
              className="inline-flex items-center justify-center rounded-[3.2px] border border-border bg-secondary px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap text-foreground transition-colors hover:border-[#94989B] hover:text-white"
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
              className="inline-flex items-center justify-center rounded-[3.2px] border border-border bg-secondary px-2.5 py-1.5 text-[12px] font-medium whitespace-nowrap text-foreground transition-colors hover:border-[#94989B] hover:text-white"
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
            className="h-8 w-full rounded-[3.2px] border border-[#94989B] bg-card px-2.5 py-1 text-[13.2px] text-[#BFC1C6] outline-none focus:border-primary"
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
            <button
              type="button"
              onClick={handleConfirmManual}
              className="inline-flex items-center justify-center rounded-[3.2px] bg-primary-fill px-4 py-2 text-[13.2px] font-medium whitespace-nowrap text-white transition-colors hover:bg-primary-fill-hover"
            >
              Xác nhận
            </button>
            <button
              type="button"
              onClick={() => setManualOpen(false)}
              className="inline-flex items-center justify-center rounded-[3.2px] border border-border bg-secondary px-4 py-2 text-[13.2px] font-medium whitespace-nowrap text-foreground transition-colors hover:border-[#94989B] hover:text-white"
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
            {shelves.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSelectedShelf(s)
                  setPickOtherOpen(false)
                }}
                className="inline-flex w-full items-center justify-center rounded-[3.2px] border border-border bg-secondary px-4 py-2 text-[13.2px] font-medium whitespace-nowrap text-foreground transition-colors hover:border-[#94989B] hover:text-white"
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPickOtherOpen(false)}
            className="inline-flex w-full items-center justify-center rounded-[3.2px] bg-primary-fill px-4 py-2 text-[13.2px] font-medium whitespace-nowrap text-white transition-colors hover:bg-primary-fill-hover"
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
