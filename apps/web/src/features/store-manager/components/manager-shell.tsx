import {
  CalendarBlank,
  ChartBar,
  Checks,
  GridFour,
  Package,
  SquaresFour,
  UserCheck,
  Warning,
} from "@phosphor-icons/react"
import { deriveQueueTab } from "@retaileye/shared"
import { useNavigate, useRouterState } from "@tanstack/react-router"
import { useEffect, useMemo, useState } from "react"
import { DashboardShell, type SidebarNavGroup } from "@/components/layout/dashboard-shell"
import { useManagerAlertsQuery, useShiftsQuery } from "../api/use-manager-queries"
import { AssignTaskDialogProvider } from "./assign-task-dialog"

const MANAGER_ROUTE_TITLES: ReadonlyArray<readonly [string, string]> = [
  ["/manager/overview", "Tổng quan"],
  ["/manager/alerts", "Cảnh báo"],
  ["/manager/shelf-analysis", "Phân tích kệ"],
  ["/manager/shifts", "Ca & tuân thủ"],
  ["/manager/tasks", "Giao việc"],
  ["/manager/restock", "Nhu cầu nhập hàng"],
  ["/manager/planogram", "Planogram"],
  ["/manager/schedules", "Lịch kiểm tra"],
]

function resolveManagerTitle(pathname: string): string {
  const match = MANAGER_ROUTE_TITLES.find(([prefix]) => pathname.startsWith(prefix))
  return match ? match[1] : "Tổng quan"
}

export function ManagerShell() {
  const navigate = useNavigate()
  const { data: alertsData } = useManagerAlertsQuery()
  const { data: shiftsData } = useShiftsQuery()
  const alerts = alertsData.alerts
  const shell = alertsData.shell
  const pendingCount = alerts.filter((a) => deriveQueueTab(a) === "needs_action").length
  const missedCount = shiftsData.shifts.filter((s) => s.missed).length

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
    if (!pathname.startsWith("/manager/alerts")) return
    if (query === searchQ) return
    const timer = window.setTimeout(() => {
      const trimmed = query.trim()
      void navigate({
        to: "/manager/alerts",
        search: { q: trimmed || undefined },
        replace: true,
      })
    }, 300)
    return () => window.clearTimeout(timer)
  }, [navigate, pathname, query, searchQ])

  const navGroups: readonly SidebarNavGroup[] = useMemo(
    () => [
      {
        label: "GIÁM SÁT & VẬN HÀNH",
        items: [
          { to: "/manager/overview", label: "Tổng quan", icon: SquaresFour },
          {
            to: "/manager/alerts",
            label: "Cảnh báo",
            icon: Warning,
            badge: pendingCount > 0 ? { text: pendingCount, variant: "danger-solid" } : undefined,
          },
          { to: "/manager/shelf-analysis", label: "Phân tích kệ", icon: ChartBar },
          {
            to: "/manager/shifts",
            label: "Ca & tuân thủ",
            icon: UserCheck,
            badge: missedCount > 0 ? { text: missedCount, variant: "warning" } : undefined,
          },
          { to: "/manager/tasks", label: "Giao việc", icon: Checks },
        ],
      },
      {
        label: "KỆ & CẤU HÌNH",
        items: [
          { to: "/manager/restock", label: "Nhu cầu nhập hàng", icon: Package },
          { to: "/manager/planogram", label: "Planogram", icon: GridFour },
          { to: "/manager/schedules", label: "Lịch kiểm tra", icon: CalendarBlank },
        ],
      },
    ],
    [missedCount, pendingCount],
  )

  return (
    <AssignTaskDialogProvider>
      <DashboardShell
        brandSubtitle={shell.brandSubtitle}
        groups={navGroups}
        footerText={shell.footerText}
        topbarTitle={resolveManagerTitle(pathname)}
        search={{
          value: query,
          onChange: setQuery,
          onKeyDown: (e) => {
            if (e.key !== "Enter") return
            const trimmed = query.trim()
            void navigate({
              to: "/manager/alerts",
              search: { q: trimmed || undefined },
            })
          },
          placeholder: "Tìm cảnh báo · Enter",
          ariaLabel: "Tìm kiếm toàn cục",
        }}
        bell={{
          title: "Thông báo cảnh báo",
          badgeCount: pendingCount,
          onClick: () => {
            void navigate({ to: "/manager/alerts" })
          },
        }}
        userTitle={shell.userTitle}
        userInitial={shell.userInitial}
      />
    </AssignTaskDialogProvider>
  )
}
