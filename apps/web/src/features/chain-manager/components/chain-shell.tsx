import {
  ChartBar,
  ClockCounterClockwise,
  ShieldCheck,
  SquaresFour,
  Storefront,
} from "@phosphor-icons/react"
import type { ChainScope } from "@retaileye/shared"
import { useNavigate, useRouterState } from "@tanstack/react-router"
import { useMemo } from "react"
import { toast } from "sonner"
import { DashboardShell, type SidebarNavGroup } from "@/components/layout/dashboard-shell"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useChainShellQuery } from "../api/use-chain-queries"
import type { ChainSearchParams } from "@/lib/route-search"

const CHAIN_ROUTE_TITLES: ReadonlyArray<readonly [string, string]> = [
  ["/chain/compare", "So sánh chuỗi"],
  ["/chain/shortage", "Phân tích thiếu hàng"],
  ["/chain/store-detail", "Chi tiết cửa hàng"],
  ["/chain/spot-audit", "Kiểm tra đột xuất"],
  ["/chain/quality", "Kiểm soát chất lượng"],
]

function resolveChainTitle(pathname: string): string {
  const match = CHAIN_ROUTE_TITLES.find(([prefix]) => pathname.startsWith(prefix))
  return match ? match[1] : "So sánh chuỗi"
}

export function ChainShell() {
  const navigate = useNavigate()

  const { pathname, search } = useRouterState({
    select: (s) => ({
      pathname: s.location.pathname,
      search: s.location.search as ChainSearchParams,
    }),
  })

  const { data } = useChainShellQuery()
  const ui = data.ui

  const scope: ChainScope = search.scope ?? "all"
  const query = search.q ?? ""

  const navGroups: readonly SidebarNavGroup[] = useMemo(
    () => [
      {
        label: "CHUỖI",
        items: [
          { to: "/chain/compare", label: "So sánh chuỗi", icon: SquaresFour },
          { to: "/chain/shortage", label: "Phân tích thiếu hàng", icon: ChartBar },
          { to: "/chain/store-detail", label: "Chi tiết cửa hàng", icon: Storefront },
        ],
      },
      {
        label: "KIỂM SOÁT",
        items: [
          {
            to: "/chain/spot-audit",
            label: "Kiểm tra đột xuất",
            icon: ClockCounterClockwise,
            badge: { text: ui.pendingAuditCount, variant: "info" },
          },
          {
            to: "/chain/quality",
            label: "Kiểm soát chất lượng",
            icon: ShieldCheck,
            badge: { text: ui.overThresholdCount, variant: "warning" },
          },
        ],
      },
    ],
    [ui.pendingAuditCount, ui.overThresholdCount],
  )

  const handleScopeChange = (nextScope: string) => {
    const typedScope = nextScope as ChainScope
    void navigate({
      to: pathname as never,
      search: ((prev: ChainSearchParams) => ({
        ...prev,
        scope: typedScope === "all" ? undefined : typedScope,
        store: typedScope !== "all" ? typedScope : prev.store,
      })) as never,
      replace: true,
    })
  }

  const handleSearchChange = (nextQ: string) => {
    void navigate({
      to: pathname as never,
      search: ((prev: ChainSearchParams) => ({
        ...prev,
        q: nextQ.length > 0 ? nextQ : undefined,
      })) as never,
      replace: true,
    })
  }

  return (
    <DashboardShell
      brandSubtitle="Chain Manager"
      groups={navGroups}
      footerText={ui.footerLabel}
      topbarTitle={resolveChainTitle(pathname)}
      leadingControl={
        <Select value={scope} onValueChange={handleScopeChange}>
          <SelectTrigger
            id="chainScopeSelect"
            aria-label="Chọn chuỗi cửa hàng"
            className="w-auto min-w-[195px] bg-card"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ui.scopeOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      }
      search={{
        value: query,
        onChange: handleSearchChange,
        placeholder: "Tìm cửa hàng, SKU, kệ...",
        ariaLabel: "Tìm kiếm toàn cục",
      }}
      bell={{
        title: "Thông báo kiểm soát",
        badgeCount: ui.pendingAuditCount,
        onClick: () => {
          toast.info(ui.alertMessage)
        },
      }}
      userTitle={ui.userTitle}
      userInitial={ui.userInitial}
    />
  )
}
