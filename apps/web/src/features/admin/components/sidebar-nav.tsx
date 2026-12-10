import { Eye, Faders, FileText, GridFour, Package, Storefront } from "@phosphor-icons/react"
import { Link, useRouterState } from "@tanstack/react-router"
import type { ComponentType } from "react"
import { cn } from "@/lib/utils"

interface NavItem {
  to: "/admin/stores" | "/admin/shelves" | "/admin/skus" | "/admin/thresholds" | "/admin/audit-logs"
  label: string
  icon: ComponentType
  matchPrefixes?: readonly string[]
}

const NAV_GROUPS: readonly { label: string; items: readonly NavItem[] }[] = [
  {
    label: "DỮ LIỆU",
    items: [
      {
        to: "/admin/stores",
        label: "Cửa hàng & người dùng",
        icon: Storefront,
        matchPrefixes: ["/admin/stores", "/admin/users"],
      },
      { to: "/admin/shelves", label: "Kệ & QR", icon: GridFour },
      { to: "/admin/skus", label: "Danh mục SKU", icon: Package },
    ],
  },
  {
    label: "CẤU HÌNH",
    items: [{ to: "/admin/thresholds", label: "Ngưỡng phân loại", icon: Faders }],
  },
  {
    label: "GIÁM SÁT",
    items: [{ to: "/admin/audit-logs", label: "Nhật ký thao tác", icon: FileText }],
  },
]

export function SidebarNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })

  return (
    <aside
      aria-label="Điều hướng chính"
      className="flex h-screen w-[260px] min-w-[260px] flex-col overflow-y-auto border-r border-border-subtle bg-card"
    >
      <div className="flex h-[65.45px] min-h-[65.45px] items-center gap-[10px] border-b border-border-subtle px-[26px]">
        <div className="flex size-[30px] shrink-0 items-center justify-center rounded-[4px] bg-primary-soft text-primary">
          <Eye size={18} aria-hidden="true" />
        </div>
        <div className="flex flex-col leading-[1.25]">
          <span className="text-[16px] font-medium text-white">RetailEye</span>
          <span className="text-[11px] font-normal text-[#94989B]">System Admin</span>
        </div>
      </div>

      <nav className="flex flex-1 flex-col py-3">
        {NAV_GROUPS.map((group) => (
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
                  to={item.to}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-[10px] border-l-[3px] border-transparent px-[26px] py-[10px] text-[13.2px] font-normal text-[#94989B] transition-colors hover:bg-white/[0.03] hover:text-[#e9ecef]",
                    isActive && "border-l-primary bg-primary-soft text-white hover:text-white",
                  )}
                >
                  <Icon aria-hidden="true" />
                  <span className="flex-1">{item.label}</span>
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-border-subtle px-[26px] py-[14px] text-[11px] text-[#94989B]">
        <div className="flex items-center gap-2">
          <span className="size-[7px] rounded-full bg-success" aria-hidden="true" />
          <span>Hệ thống · 3 cửa hàng · 12/03</span>
        </div>
      </div>
    </aside>
  )
}
