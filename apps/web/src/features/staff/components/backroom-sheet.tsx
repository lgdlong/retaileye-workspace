import { StaffBackroomRequestSchema } from "@retaileye/shared"
import { useEffect, useState } from "react"
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet"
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
  onSubmitted?: (sku: string) => void
}

export function BackroomSheet({ open, onOpenChange, target, onSubmitted }: BackroomSheetProps) {
  const [note, setNote] = useState("")
  const [error, setError] = useState<string | null>(null)
  const submitMutation = useSubmitBackroomMutation()

  useEffect(() => {
    if (target) {
      setNote("")
      setError(null)
    }
  }, [target])

  function handleSubmit() {
    if (!target) return
    setError(null)
    const parsed = StaffBackroomRequestSchema.safeParse({
      sku: target.sku,
      note: note.trim(),
    })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Yêu cầu không hợp lệ")
      return
    }
    submitMutation.mutate(parsed.data, {
      onSuccess: () => {
        onOpenChange(false)
        onSubmitted?.(target.sku)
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
            {target ? target.sku : "Chọn ô cần báo hết kho"}
          </BottomSheetDescription>
        </BottomSheetHeader>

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
