import { cn } from "@/lib/utils"

export type ChainBadgeVariant = "success" | "warning" | "danger" | "info" | "muted"

const VARIANT_CLASSES: Record<ChainBadgeVariant, string> = {
  success: "border-success/18 bg-success/8 text-success",
  warning: "border-warning/18 bg-warning/8 text-warning",
  danger: "border-destructive/18 bg-destructive/8 text-[#d97e7a]",
  info: "border-info/18 bg-info/8 text-[#699bcf]",
  muted: "border-[#7f838e]/18 bg-[#7f838e]/8 text-[#94989B]",
}

export function ChainBadge({
  label,
  variant = "muted",
  className,
}: {
  label: string
  variant?: ChainBadgeVariant
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-[2px] text-[11px] leading-[1.2] font-medium whitespace-nowrap",
        VARIANT_CLASSES[variant],
        className,
      )}
    >
      {label}
    </span>
  )
}
