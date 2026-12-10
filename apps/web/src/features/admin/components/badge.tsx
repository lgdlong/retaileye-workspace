import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export type BadgeVariant = "success" | "warning" | "danger" | "info" | "primary" | "muted"

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  success: "text-success bg-success/[0.08] border-success/[0.18]",
  warning: "text-warning bg-warning/[0.08] border-warning/[0.18]",
  danger: "text-[#d97e7a] bg-destructive/[0.08] border-destructive/[0.18]",
  info: "text-[#699bcf] bg-info/[0.08] border-info/[0.18]",
  primary: "text-primary bg-primary/[0.12] border-primary/[0.25]",
  muted: "text-[#94989B] bg-[#7f838e]/[0.08] border-[#7f838e]/[0.18]",
}

interface AdminBadgeProps {
  readonly variant?: BadgeVariant
  readonly children: ReactNode
  readonly className?: string
}

export function AdminBadge({ variant = "muted", children, className }: AdminBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] leading-[1.2] font-medium whitespace-nowrap",
        BADGE_CLASSES[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}
