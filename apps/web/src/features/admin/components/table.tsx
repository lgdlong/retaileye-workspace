import type * as React from "react"
import { cn } from "@/lib/utils"

export function AdminTable({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn("w-full border-collapse tabular-nums", className)} {...props} />
    </div>
  )
}

export function AdminTableHead({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead className={cn(className)} {...props} />
}

export function AdminTableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody className={cn(className)} {...props} />
}

export function AdminTableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return <tr className={cn("transition-colors hover:bg-white/[0.02]", className)} {...props} />
}

export function AdminTableTh({ className, scope = "col", ...props }: React.ComponentProps<"th">) {
  return (
    <th
      scope={scope}
      className={cn(
        "border-b border-border bg-card p-3 text-left text-[13.2px] font-bold whitespace-nowrap text-foreground",
        className,
      )}
      {...props}
    />
  )
}

export function AdminTableTd({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      className={cn(
        "border-b border-border-subtle p-3 align-middle text-[13.2px] font-normal text-foreground",
        className,
      )}
      {...props}
    />
  )
}
