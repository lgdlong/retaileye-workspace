import type { Alert } from "@retaileye/shared"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useDismissAlertMutation } from "../api/use-manager-mutations"

const DISMISS_REASONS = [
  { value: "hệ thống nhận diện sai", label: "hệ thống nhận diện sai" },
  { value: "Hàng đã có sẵn", label: "Hàng đã có sẵn trên kệ" },
  { value: "Ảnh mờ", label: "Ảnh mờ / thiếu sáng" },
  { value: "Khác", label: "Khác" },
] as const

export interface DismissAlertDialogProps {
  open: boolean
  alert: Alert | null
  onOpenChange: (open: boolean) => void
}

export function DismissAlertDialog({ open, alert, onOpenChange }: DismissAlertDialogProps) {
  const dismissAlert = useDismissAlertMutation()
  const [reason, setReason] = useState<string>("hệ thống nhận diện sai")
  const [note, setNote] = useState("")

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setReason("hệ thống nhận diện sai")
      setNote("")
    }
    onOpenChange(nextOpen)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!alert) return
    const trimmed = note.trim()
    if (reason === "Khác" && !trimmed) {
      toast.error("Vui lòng nhập ghi chú khi chọn Khác")
      return
    }
    const fullReason = reason === "Khác" ? trimmed : trimmed ? `${reason}: ${trimmed}` : reason
    dismissAlert.mutate(
      { alertId: alert.id, reason: fullReason },
      {
        onSuccess: () => {
          handleOpenChange(false)
          toast.success("Đã bỏ qua cảnh báo (đã lưu lý do)")
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Bỏ qua cảnh báo</DialogTitle>
          <DialogDescription className="text-[13.2px] text-foreground">
            {alert
              ? `Cảnh báo: ${alert.shelf} · ${alert.slot} (${alert.sku}). Chọn lý do bỏ qua:`
              : "Chọn lý do bỏ qua cảnh báo. Ảnh vẫn được lưu trong lịch sử đối soát."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-3.5 px-5 py-4">
            <div className="flex flex-col gap-2" role="radiogroup" aria-label="Lý do bỏ qua">
              {DISMISS_REASONS.map((opt) => (
                <label
                  key={opt.value}
                  className="flex cursor-pointer items-center gap-2 rounded-[3.2px] border border-border-subtle px-2.5 py-2 text-white hover:bg-white/[0.02]"
                >
                  <input
                    type="radio"
                    name="dismissReason"
                    value={opt.value}
                    checked={reason === opt.value}
                    onChange={() => setReason(opt.value)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="dismissNote" className="text-[12px] font-medium text-foreground">
                Ghi chú thêm
              </Label>
              <textarea
                id="dismissNote"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Nhập lý do chi tiết (bắt buộc nếu chọn Khác)..."
                className="min-h-[70px] w-full resize-y rounded-[3.2px] border border-[#94989B] bg-card px-[11.2px] py-2 text-[13.2px] font-normal text-input-text outline-none transition-colors focus:border-primary"
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit">Xác nhận bỏ qua</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
