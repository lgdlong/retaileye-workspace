import { useEffect, useState } from "react"
import { toast } from "sonner"
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet"
import { STAFF_UI } from "@/mock-data/staff/ui"
import { useSubmitBackroomMutation } from "../api/use-staff-mutations"
import { staffButton } from "./staff-button"

export interface BackroomSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  sku: string
  onSubmitted?: () => void
}

export function BackroomSheet({ open, onOpenChange, sku, onSubmitted }: BackroomSheetProps) {
  const [qty, setQty] = useState<number>(STAFF_UI.backroomDefaultQty)
  const [note, setNote] = useState("")
  const submitMutation = useSubmitBackroomMutation()

  useEffect(() => {
    if (open) {
      setQty(STAFF_UI.backroomDefaultQty)
      setNote("")
    }
  }, [open, sku])

  function handleSend() {
    submitMutation.mutate(
      { sku: sku || "—", qty, note },
      {
        onSuccess: () => {
          toast.success(STAFF_UI.toasts.backroomSubmitted)
          onSubmitted?.()
        },
        onError: () => {
          toast.error(STAFF_UI.toasts.backroomFailed)
        },
        onSettled: () => {
          onOpenChange(false)
        },
      },
    )
  }

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange}>
      <BottomSheetContent>
        <BottomSheetHeader>
          <BottomSheetTitle>Báo hết kho sau</BottomSheetTitle>
          <BottomSheetDescription>
            {sku || "—"} · đề nghị {qty}
          </BottomSheetDescription>
        </BottomSheetHeader>

        <div className="flex items-center justify-between">
          <span className="text-[13.2px] text-foreground">Số lượng đề nghị</span>
          <div className="inline-flex items-center gap-3 rounded-[3.2px] border border-border bg-secondary px-2 py-1">
            <button
              type="button"
              aria-label="Giảm số lượng"
              onClick={() => setQty((prev) => (prev > 1 ? prev - 1 : 1))}
              className="h-7 w-7 cursor-pointer rounded-[3.2px] border border-border bg-card font-medium text-white"
            >
              −
            </button>
            <span className="min-w-[28px] text-center font-medium text-white tabular-nums">
              {qty}
            </span>
            <button
              type="button"
              aria-label="Tăng số lượng"
              onClick={() => setQty((prev) => prev + 1)}
              className="h-7 w-7 cursor-pointer rounded-[3.2px] border border-border bg-card font-medium text-white"
            >
              +
            </button>
          </div>
        </div>

        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Ghi chú thêm (tùy chọn)..."
          rows={3}
          className="w-full rounded-[3.2px] border border-[#94989B] bg-card px-2.5 py-2 text-[13.2px] text-[#BFC1C6] outline-none placeholder:text-[#94989B] focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
        />

        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={handleSend} className={staffButton()}>
            Gửi
          </button>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className={staffButton({ variant: "secondary" })}
          >
            Hủy
          </button>
        </div>
      </BottomSheetContent>
    </BottomSheet>
  )
}
