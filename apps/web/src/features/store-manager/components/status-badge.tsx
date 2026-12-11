import { cn } from "@/lib/utils"

export type StatusBadgeVariant = "success" | "warning" | "danger" | "info" | "muted"

const VARIANT_CLASSES: Record<StatusBadgeVariant, string> = {
  success: "border-success/20 bg-success/8 text-success",
  warning: "border-warning/20 bg-warning/8 text-warning",
  danger: "border-destructive/20 bg-destructive/8 text-[#d97e7a]",
  info: "border-info/20 bg-info/8 text-[#699bcf]",
  muted: "border-[#7f838e]/20 bg-[#7f838e]/8 text-[#94989B]",
}

export function resolveStatusVariant(label: string): StatusBadgeVariant {
  if (
    label === "Trống" ||
    label === "Không chụp" ||
    label === "Ca bỏ sót" ||
    label === "Hết kho" ||
    label === "Lật lại"
  ) {
    return "danger"
  }
  if (
    label === "Sắp hết" ||
    label === "Đang làm" ||
    label === "Chờ gửi" ||
    label === "Chờ duyệt" ||
    label === "Mở"
  ) {
    return "warning"
  }
  if (label === "Sai SKU" || label === "Đã ghi nhận" || label === "hệ thống nhận diện sai") {
    return "info"
  }
  if (
    label === "Đã xong" ||
    label === "Hoạt động" ||
    label === "Đầy đủ" ||
    label === "Đã xác nhận" ||
    label === "Đã châm"
  ) {
    return "success"
  }
  return "muted"
}

export function StatusBadge({
  label,
  variant,
  className,
}: {
  label: string
  variant?: StatusBadgeVariant
  className?: string
}) {
  const resolved = variant ?? resolveStatusVariant(label)
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-[2px] text-[11px] leading-[1.2] font-medium whitespace-nowrap",
        VARIANT_CLASSES[resolved],
        className,
      )}
    >
      {label}
    </span>
  )
}
