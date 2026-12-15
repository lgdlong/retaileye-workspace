import { StaffBackroomRequestSchema } from "@retaileye/shared"
import { Minus, Plus } from "lucide-react"
import { useEffect, useState } from "react"
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet"
import { BACKROOM_PRESET_QUANTITIES } from "@/mock-data/staff/ui"
import { useSubmitBackroomMutation } from "../api/use-staff-mutations"
import { staffButton } from "./staff-button"

export interface BackroomTarget {
  shelf: string
  pos: string
  sku: string
}

export interface BackroomSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  target: BackroomTarget | null
  onSubmitted?: (sku: string, qty: number) => void
}

export function BackroomSheet({ open, onOpenChange, target, onSubmitted }: BackroomSheetProps) {
  const [qtyText, setQtyText] = useState("12")
  const [note, setNote] = useState("")
  const [error, setError] = useState<string | null>(null)
  const submitMutation = useSubmitBackroomMutation()

  useEffect(() => {
    if (target) {
      setQtyText("12")
      setNote("")
      setError(null)
    }
  }, [target])

  const qtyValue = Math.max(1, Number.parseInt(qtyText || "1", 10) || 1)

  function adjustQty(delta: number) {
    setQtyText(String(Math.max(1, qtyValue + delta)))
  }

  function handleSubmit() {
    if (!target) return
    setError(null)
    const parsed = StaffBackroomRequestSchema.safeParse({
      sku: target.sku,
      qty: qtyValue,
      note: note.trim(),
    })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Số lượng không hợp lệ")
      return
    }
    submitMutation.mutate(parsed.data, {
      onSuccess: () => {
        onOpenChange(false)
        onSubmitted?.(target.sku, parsed.data.qty)
      },
      onError: (err) => {
        setError(err.message)
      },
    })
  }

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>
            {target ? `Báo hết kho · ${target.shelf} ${target.pos}` : "Báo hết kho"}
          </BottomSheetTitle>
          <BottomSheetDescription>
            {target ? `${target.sku} · đề nghị ${qtyValue}` : "Chọn ô cần báo hết kho"}
          </BottomSheetDescription>
        </BottomSheetHeader>

        <div className="text-[13px] font-medium text-white">Số lượng đề nghị nhập</div>

        <div className="flex gap-2">
          {BACKROOM_PRESET_QUANTITIES.map((preset) => {
            const active = qtyValue === preset
            return (
              <button
                key={preset}
                type="button"
                aria-label={`Chọn ${preset} sản phẩm`}
                aria-pressed={active}
                onClick={() => setQtyText(String(preset))}
                className={
                  active
                    ? "min-h-10 flex-1 rounded-[8px] border border-primary bg-primary/20 text-[14px] font-medium text-white"
                    : "min-h-10 flex-1 rounded-[8px] border border-border bg-[#202634] text-[14px] font-medium text-[#A9ACB3] transition-colors hover:text-white"
                }
              >
                {preset}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Giảm số lượng"
            onClick={() => adjustQty(-1)}
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border border-border bg-secondary text-white"
          >
            <Minus size={20} strokeWidth={2} />
          </button>
          <input
            value={qtyText}
            onChange={(event) => setQtyText(event.target.value.replace(/[^0-9]/g, ""))}
            inputMode="numeric"
            aria-label="Số lượng nhập thêm"
            className="min-h-12 flex-1 rounded-[10px] border border-border bg-[#202634] text-center text-[18px] font-medium text-white outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
          />
          <button
            type="button"
            aria-label="Tăng số lượng"
            onClick={() => adjustQty(1)}
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] border border-border bg-secondary text-white"
          >
            <Plus size={20} strokeWidth={2} />
          </button>
        </div>

        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Ghi chú thêm (tùy chọn)..."
          rows={2}
          className="min-h-[46px] w-full rounded-[10px] border border-border bg-[#202634] px-3 py-2 text-[13.5px] text-white outline-none placeholder:text-[#7F838E] focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
        />

        {error ? <div className="text-[12.5px] text-[#D9534F]">{error}</div> : null}

        <button
          type="button"
          aria-label="Xác nhận hết kho"
          disabled={submitMutation.isPending}
          onClick={handleSubmit}
          className={staffButton({
            className: "min-h-12 w-full rounded-[10px] text-[14.5px] disabled:opacity-65",
          })}
        >
          {submitMutation.isPending ? "Đang gửi..." : "Xác nhận hết kho"}
        </button>
      </BottomSheetContent>
    </BottomSheet>
  )
}
