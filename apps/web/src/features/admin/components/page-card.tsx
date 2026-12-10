import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface PageCardProps {
  readonly title: string
  readonly countLabel?: string
  readonly children: ReactNode
  readonly className?: string
  readonly bodyClassName?: string
}

export function PageCard({ title, countLabel, children, className, bodyClassName }: PageCardProps) {
  return (
    <section
      className={cn(
        "flex-1 rounded-[4px] bg-card shadow-[0_0_14px_0_rgba(41,48,66,0.05)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-5 py-4">
        <h2 className="m-0 text-[13.2px] font-medium text-white">{title}</h2>
        {countLabel ? <span className="text-[11px] text-[#94989B]">{countLabel}</span> : null}
      </div>
      <div className={cn("p-0", bodyClassName)}>{children}</div>
    </section>
  )
}
