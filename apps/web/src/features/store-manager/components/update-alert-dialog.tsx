import type { Alert, AlertType, ManagerAlertUpdate } from "@retaileye/shared"
import { useEffect, useState } from "react"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useUpdateAlertMutation } from "../api/use-manager-mutations"

const ALERT_TYPES: readonly AlertType[] = ["Trống", "Sắp hết", "Sai SKU"]

const RESOLUTION_OPTIONS: readonly {
  value: ManagerAlertUpdate["resolutionStatus"]
  label: string
}[] = [
  { value: "Mở", label: "Mở — tiếp tục theo dõi" },
  { value: "Đã châm", label: "Đã châm" },
  { value: "hệ thống nhận diện sai", label: "Hệ thống nhận diện sai" },
  { value: "Hết kho", label: "Hết kho" },
  { value: "Bỏ qua", label: "Bỏ qua" },
  { value: "Lật lại", label: "Lật lại — cần kiểm tra lại" },
]

const REASON_REQUIRED_STATUSES: readonly ManagerAlertUpdate["resolutionStatus"][] = [
  "hệ thống nhận diện sai",
  "Bỏ qua",
  "Lật lại",
]

export interface UpdateAlertDialogProps {
  open: boolean
  alert: Alert | null
  onOpenChange: (open: boolean) => void
}

export function UpdateAlertDialog({ open, alert, onOpenChange }: UpdateAlertDialogProps) {
  const updateAlert = useUpdateAlertMutation()
  const [type, setType] = useState<AlertType>("Trống")
  const [resolutionStatus, setResolutionStatus] =
    useState<ManagerAlertUpdate["resolutionStatus"]>("Mở")
  const [reason, setReason] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    if (!open || !alert) return
    setType(alert.type)
    setResolutionStatus(alert.resolutionStatus)
    setReason(alert.resolutionReason ?? "")
    setError("")
  }, [open, alert])

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setError("")
    onOpenChange(nextOpen)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!alert) return
    const trimmed = reason.trim()
    const needsReason = type !== alert.type || REASON_REQUIRED_STATUSES.includes(resolutionStatus)
    if (needsReason && !trimmed) {
      setError("Vui lòng nhập lý do khi đổi trạng thái kệ hoặc chọn trạng thái cần giải trình")
      return
    }
    setError("")
    updateAlert.mutate(
      {
        alertId: alert.id,
        type,
        resolutionStatus,
        reason: trimmed || undefined,
      },
      {
        onSuccess: () => {
          handleOpenChange(false)
          toast.success("Đã cập nhật cảnh báo")
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Cập nhật cảnh báo</DialogTitle>
          <DialogDescription className="text-[13.2px] text-foreground">
            {alert
              ? `${alert.shelf} · ${alert.slot} (${alert.sku}). Chọn trạng thái kệ và trạng thái xử lý theo thực tế.`
              : "Cập nhật trạng thái kệ và trạng thái xử lý cảnh báo."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-3.5 px-5 py-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="updateAlertType" className="text-[12px] font-medium text-foreground">
                Trạng thái kệ thực tế
              </Label>
              <Select
                value={type}
                onValueChange={(value) => {
                  setType(value as AlertType)
                  setError("")
                }}
              >
                <SelectTrigger id="updateAlertType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ALERT_TYPES.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="updateAlertStatus"
                className="text-[12px] font-medium text-foreground"
              >
                Trạng thái xử lý
              </Label>
              <Select
                value={resolutionStatus}
                onValueChange={(value) => {
                  setResolutionStatus(value as ManagerAlertUpdate["resolutionStatus"])
                  setError("")
                }}
              >
                <SelectTrigger id="updateAlertStatus">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {RESOLUTION_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="updateAlertReason"
                className="text-[12px] font-medium text-foreground"
              >
                Lý do / ghi chú
              </Label>
              <textarea
                id="updateAlertReason"
                rows={3}
                maxLength={300}
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value)
                  setError("")
                }}
                placeholder="Nhập lý do thay đổi (bắt buộc khi đổi trạng thái kệ hoặc chọn trạng thái cần giải trình)..."
                className="min-h-[70px] w-full resize-y rounded-[3.2px] border border-[#94989B] bg-card px-[11.2px] py-2 text-[13.2px] font-normal text-input-text outline-none transition-colors focus:border-primary"
              />
              <span className="text-[11px] text-[#94989B]">
                Bắt buộc khi đổi trạng thái kệ hoặc chọn Hệ thống nhận diện sai / Bỏ qua / Lật lại.
              </span>
              {error ? (
                <p role="alert" className="m-0 text-[11.5px] text-destructive">
                  {error}
                </p>
              ) : null}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              Hủy
            </Button>
            <Button type="submit" disabled={updateAlert.isPending}>
              {updateAlert.isPending ? "Đang lưu…" : "Lưu cập nhật"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
