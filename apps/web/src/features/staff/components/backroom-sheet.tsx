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
  const [note, setNote] = useState("")
  const submitMutation = useSubmitBackroomMutation()

  useEffect(() => {
    if (open) {
      setNote("")
    }
  }, [open, sku])

  function handleSend() {
    submitMutation.mutate(
      { sku: sku || "—", note },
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
          <BottomSheetTitle>Báo hết kho</BottomSheetTitle>
          <BottomSheetDescription>{sku || "—"}</BottomSheetDescription>
        </BottomSheetHeader>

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
