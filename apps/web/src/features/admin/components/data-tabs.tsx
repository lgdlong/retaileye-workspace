import { Link } from "@tanstack/react-router"
import { cn } from "@/lib/utils"

export interface DataTabItem {
  readonly id: string
  readonly to: "/admin/stores" | "/admin/users"
  readonly label: string
  readonly count: number
}

interface DataTabsProps {
  readonly active: string
  readonly items: readonly DataTabItem[]
}

export function DataTabs({ active, items }: DataTabsProps) {
  return (
    <nav aria-label="Phân loại dữ liệu" className="flex items-center gap-5 border-b border-border">
      {items.map((item) => {
        const isActive = item.id === active
        return (
          <Link
            key={item.id}
            to={item.to}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "-mb-px border-b-2 px-1 py-2.5 text-[13.2px] font-medium whitespace-nowrap transition-colors",
              isActive
                ? "border-primary text-white"
                : "border-transparent text-[#94989B] hover:text-white",
            )}
          >
            {item.label} ({item.count})
          </Link>
        )
      })}
    </nav>
  )
}
