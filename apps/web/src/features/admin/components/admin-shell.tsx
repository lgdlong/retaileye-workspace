import { Faders, FileText, GridFour, Package, Storefront } from "@phosphor-icons/react"
import { useNavigate, useRouterState } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { DashboardShell, type SidebarNavGroup } from "@/components/layout/dashboard-shell"
import { useAdminUiQuery } from "../api/use-admin-queries"

const ADMIN_NAV_GROUPS: readonly SidebarNavGroup[] = [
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

const ADMIN_ROUTE_TITLES: ReadonlyArray<readonly [string, string]> = [
  ["/admin/stores", "Cửa hàng & người dùng"],
  ["/admin/users", "Cửa hàng & người dùng"],
  ["/admin/shelves", "Kệ & QR"],
  ["/admin/skus", "Danh mục SKU"],
  ["/admin/thresholds", "Ngưỡng phân loại"],
  ["/admin/audit-logs", "Nhật ký thao tác"],
]

function resolveAdminTitle(pathname: string): string {
  const match = ADMIN_ROUTE_TITLES.find(([prefix]) => pathname.startsWith(prefix))
  return match ? match[1] : "System Admin"
}

export function AdminShell() {
  const navigate = useNavigate()
  const { data: ui } = useAdminUiQuery()
  const { pathname, searchQ } = useRouterState({
    select: (s) => ({
      pathname: s.location.pathname,
      searchQ:
        typeof (s.location.search as { q?: unknown }).q === "string"
          ? ((s.location.search as { q?: string }).q ?? "")
          : "",
    }),
  })

  const [query, setQuery] = useState(searchQ)

  useEffect(() => {
    setQuery(searchQ)
  }, [searchQ])

  useEffect(() => {
    if (query === searchQ) return
    const timer = window.setTimeout(() => {
      const trimmed = query.trim()
      if (pathname.startsWith("/admin/thresholds")) {
        if (!trimmed) return
        void navigate({
          to: "/admin/audit-logs",
          search: { q: trimmed },
        })
        return
      }
      void navigate({
        to: ".",
        search: (prev: Record<string, unknown>) => ({
          ...prev,
          q: trimmed || undefined,
        }),
        replace: true,
      })
    }, 300)

    return () => window.clearTimeout(timer)
  }, [navigate, pathname, query, searchQ])

  return (
    <DashboardShell
      brandSubtitle="System Admin"
      groups={ADMIN_NAV_GROUPS}
      footerText={ui.footerText}
      topbarTitle={resolveAdminTitle(pathname)}
      search={{
        value: query,
        onChange: setQuery,
        placeholder: ui.searchPlaceholder,
        ariaLabel: ui.searchAriaLabel,
      }}
      bell={{
        title: ui.bellTitle,
        onClick: () => {
          void navigate({ to: "/admin/thresholds" })
        },
      }}
      userTitle={ui.userTitle}
      userInitial={ui.userInitial}
    />
  )
}
