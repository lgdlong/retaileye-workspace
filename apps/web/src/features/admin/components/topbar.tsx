import { Bell, MagnifyingGlass } from "@phosphor-icons/react"
import { useNavigate, useRouterState } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { Input } from "@/components/ui/input"

const ROUTE_TITLES: ReadonlyArray<readonly [string, string]> = [
  ["/admin/stores", "Cửa hàng & người dùng"],
  ["/admin/users", "Cửa hàng & người dùng"],
  ["/admin/shelves", "Kệ & QR"],
  ["/admin/skus", "Danh mục SKU"],
  ["/admin/thresholds", "Ngưỡng phân loại"],
  ["/admin/audit-logs", "Nhật ký thao tác"],
]

function resolveTitle(pathname: string): string {
  const match = ROUTE_TITLES.find(([prefix]) => pathname.startsWith(prefix))
  return match ? match[1] : "System Admin"
}

export function Topbar() {
  const navigate = useNavigate()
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
    <header className="z-10 flex h-[65.45px] min-h-[65.45px] items-center justify-between border-b border-border-subtle bg-card px-6 shadow-[0_0_32px_0_rgba(41,48,66,0.1)]">
      <div>
        <h1 className="m-0 text-[20px] leading-[1.2] font-medium text-white">
          {resolveTitle(pathname)}
        </h1>
      </div>

      <div className="flex items-center gap-[14px]">
        <div className="relative w-[240px]">
          <MagnifyingGlass
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-[10px] -translate-y-1/2 text-[#94989B]"
          />
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm kiếm..."
            aria-label="Tìm kiếm toàn cục"
            className="w-full pl-[32px]"
          />
        </div>

        <button
          type="button"
          title="Thông báo hệ thống"
          aria-label="Thông báo"
          onClick={() => {
            void navigate({ to: "/admin/thresholds" })
          }}
          className="relative flex size-8 cursor-pointer items-center justify-center rounded-[4px] border border-border-subtle bg-transparent text-foreground transition-colors hover:bg-secondary hover:text-white"
        >
          <Bell aria-hidden="true" />
          <span
            hidden
            className="absolute -top-[5px] -right-[5px] hidden h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] leading-none font-medium text-white"
          >
            0
          </span>
        </button>

        <div
          title="Quản trị hệ thống — System Admin"
          className="flex size-8 cursor-default items-center justify-center rounded-full bg-primary-fill text-[13.2px] font-medium text-white"
        >
          A
        </div>
      </div>
    </header>
  )
}
