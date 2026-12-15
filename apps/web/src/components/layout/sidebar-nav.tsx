import { Link, type LinkProps, useRouterState } from "@tanstack/react-router"
import type { ComponentType } from "react"
import { BrandMark } from "@/components/brand-mark"
import { cn } from "@/lib/utils"

export interface SidebarNavBadge {
  text: string | number
  variant: "danger-solid" | "warning" | "info"
}

export interface SidebarNavItem {
  to: string
  label: string
  icon: ComponentType
  matchPrefixes?: readonly string[]
  badge?: SidebarNavBadge
}

export interface SidebarNavGroup {
  label: string
  items: readonly SidebarNavItem[]
}

export interface SidebarNavProps {
  brandSubtitle: string
  groups: readonly SidebarNavGroup[]
  footerText: string
}

export function SidebarNav({ brandSubtitle, groups, footerText }: SidebarNavProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  return (
    <aside
      aria-label="Điều hướng chính"
      className="flex h-screen w-[260px] min-w-[260px] flex-col overflow-y-auto border-r border-border-subtle bg-card"
    >
      <div className="flex h-[65.45px] min-h-[65.45px] items-center gap-[10px] border-b border-border-subtle px-[26px]">
        <div className="flex size-[30px] shrink-0 items-center justify-center rounded-[4px] bg-primary-soft text-primary">
          <BrandMark className="size-[22px]" />
        </div>
        <div className="flex flex-col leading-[1.25]">
          <span className="text-[16px] font-medium text-white">RetailEye</span>
          <span className="text-[11px] font-normal text-[#94989B]">{brandSubtitle}</span>
        </div>
      </div>

      <nav className="flex flex-1 flex-col py-3">
        {groups.map((group) => (
          <div key={group.label}>
            <div className="px-[26px] pt-[14px] pb-[6px] text-[10.56px] font-medium tracking-[0.04em] text-[#94989B] uppercase">
              {group.label}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon
              const isActive = item.matchPrefixes
                ? item.matchPrefixes.some((prefix) => pathname.startsWith(prefix))
                : pathname.startsWith(item.to)

              return (
                <Link
                  key={item.to}
                  to={item.to as LinkProps["to"]}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-[10px] border-l-[3px] border-transparent px-[26px] py-[10px] text-[13.2px] font-normal text-[#94989B] transition-colors hover:bg-white/[0.03] hover:text-[#e9ecef]",
                    isActive && "border-l-primary bg-primary-soft text-white hover:text-white",
                  )}
                >
                  <Icon aria-hidden="true" />
                  <span className="flex-1">{item.label}</span>
                  {item.badge ? (
                    <span
                      className={cn(
                        "ml-auto inline-flex items-center rounded-full border px-2 py-[2px] text-[11px] leading-[1.2] font-medium whitespace-nowrap",
                        item.badge.variant === "danger-solid"
                          ? "border-[#b8443f] bg-[#b8443f] text-white"
                          : item.badge.variant === "info"
                            ? "border-info/20 bg-info/10 text-[#699bcf]"
                            : "border-warning/20 bg-warning/10 text-warning",
                      )}
                    >
                      {item.badge.text}
                    </span>
                  ) : null}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-border-subtle px-[26px] py-[14px] text-[11px] text-[#94989B]">
        <div className="flex items-center gap-2">
          <span className="size-[7px] rounded-full bg-success" aria-hidden="true" />
          <span>{footerText}</span>
        </div>
      </div>
    </aside>
  )
}
