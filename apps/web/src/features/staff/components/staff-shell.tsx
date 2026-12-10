import {
  ArrowLeft,
  Bell,
  Camera,
  Checks,
  IconContext,
  MagnifyingGlass,
  SquaresFour,
  Warning,
} from "@phosphor-icons/react"
import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router"
import { useState } from "react"
import { toast } from "sonner"
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetDescription,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/components/ui/bottom-sheet"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"
import { STAFF_STATUS_META, STAFF_UI } from "@/mock-data/staff/ui"
import { useAlertsQuery, useShelfCellsQuery, useStaffShellQuery } from "../api/use-staff-queries"

interface StaffSearchState {
  shelf?: string
  mode?: "qr" | "camera"
  alert?: string
  queue?: string
  back?: "s3" | "s4"
  idx?: number
  view?: "pending" | "done"
  filter?: "all" | "empty" | "wrong" | "pending_approval"
  q?: string
}

const BOTTOM_TABS = [
  { to: "/staff/shifts", label: "Ca", icon: SquaresFour },
  { to: "/staff/capture", label: "Chụp", icon: Camera },
  { to: "/staff/alerts", label: "Cảnh báo", icon: Warning },
  { to: "/staff/tasks", label: "Việc", icon: Checks },
] as const

export function StaffShell() {
  const navigate = useNavigate()
  const { data: shellData } = useStaffShellQuery()
  const { data: alertsData } = useAlertsQuery()

  const { pathname, search } = useRouterState({
    select: (s) => ({
      pathname: s.location.pathname,
      search: (s.location.search ?? {}) as StaffSearchState,
    }),
  })

  const currentShelfId =
    typeof search.shelf === "string" && search.shelf.trim() ? search.shelf : STAFF_UI.defaultShelfId
  const { data: shelfData } = useShelfCellsQuery(currentShelfId)

  const [bellOpen, setBellOpen] = useState(false)
  const [avatarOpen, setAvatarOpen] = useState(false)
  const [guardDismissed, setGuardDismissed] = useState(false)

  const isShifts = pathname.startsWith("/staff/shifts")
  const isCapture = pathname.startsWith("/staff/capture")
  const isAnalysis = pathname.startsWith("/staff/analysis")
  const isAlerts = pathname.startsWith("/staff/alerts")
  const isTasks = pathname.startsWith("/staff/tasks")

  const selectedAlert =
    isAlerts && typeof search.alert === "string"
      ? alertsData.alerts.find((a) => a.id === search.alert)
      : undefined
  const activeTaskQueue =
    isTasks && typeof search.queue === "string"
      ? search.queue
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean)
      : []

  const showBack = isAnalysis || Boolean(selectedAlert) || activeTaskQueue.length > 0

  const activeTaskPos =
    activeTaskQueue.length > 0
      ? (activeTaskQueue[search.idx ?? 0] ?? activeTaskQueue[0])
      : undefined

  let title = "Ca kiểm tra"
  if (isShifts) {
    title = "Ca kiểm tra"
  } else if (isCapture) {
    title = "Quét QR & Chụp"
  } else if (isAnalysis) {
    title = `${currentShelfId} · ${shellData.storeInfo.planogram}`
  } else if (isAlerts) {
    title = selectedAlert ? `Cảnh báo · ${selectedAlert.shelf} ${selectedAlert.pos}` : "Cảnh báo"
  } else if (isTasks) {
    title = activeTaskPos ? `${currentShelfId} · ${activeTaskPos}` : "Việc đang mở"
  }

  let s3Badge: { label: string; className: string } | null = null
  if (isAnalysis) {
    const openCount = shelfData.cells.filter(
      (c) => c.status === "empty" || c.status === "wrong",
    ).length
    const unreadCount = shelfData.cells.filter((c) => c.status === "unchecked").length
    if (openCount > 0) {
      s3Badge = { label: "Đang châm", className: STAFF_STATUS_META.low.badgeClass }
    } else if (unreadCount > 0) {
      s3Badge = { label: "Còn ô chưa đọc", className: STAFF_STATUS_META.low.badgeClass }
    } else {
      s3Badge = { label: "Đạt chuẩn", className: STAFF_STATUS_META.ok.badgeClass }
    }
  }

  function handleBack() {
    if (isAnalysis) {
      // Mock quay về S2 ở BƯỚC CAMERA (s2Mode="B"), không phải bước QR.
      void navigate({ to: "/staff/capture", search: { shelf: currentShelfId, mode: "camera" } })
      return
    }
    if (isAlerts && selectedAlert) {
      // Mock chỉ xoá alert đang xem, giữ tab/chip/từ khoá.
      void navigate({
        to: "/staff/alerts",
        search: { view: search.view, filter: search.filter, q: search.q },
      })
      return
    }
    if (isTasks) {
      if (search.back === "s3") {
        void navigate({ to: "/staff/analysis", search: { shelf: currentShelfId } })
      } else {
        // Mock giữ nguyên tab/chip/từ khoá + alert đang xem của S4 khi rời S5.
        void navigate({
          to: "/staff/alerts",
          search: {
            view: search.view,
            filter: search.filter,
            q: search.q,
            alert: search.alert,
          },
        })
      }
    }
  }

  return (
    <IconContext.Provider value={{ weight: "thin", size: 16 }}>
      <div className="flex min-h-dvh w-full justify-center bg-background text-foreground">
        <div
          className="relative flex h-dvh max-h-dvh w-full flex-col overflow-hidden overscroll-contain bg-background"
          role="application"
          aria-label="RetailEye Store Staff"
        >
          {/* AppBar */}
          <header className="z-10 flex h-[calc(52px+max(0px,env(safe-area-inset-top)))] min-h-[calc(52px+max(0px,env(safe-area-inset-top)))] items-center justify-between border-b border-border bg-card px-3.5 pt-[max(0px,env(safe-area-inset-top))]">
            <div className="flex min-w-0 items-center gap-2">
              {showBack ? (
                <button
                  type="button"
                  onClick={handleBack}
                  aria-label="Quay lại"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <ArrowLeft size={16} weight="thin" />
                </button>
              ) : null}
              <h1 className="m-0 truncate text-[13.2px] font-medium leading-[1.3] text-white">
                {title}
              </h1>
              {s3Badge ? (
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                    s3Badge.className,
                  )}
                >
                  {s3Badge.label}
                </span>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {isAlerts && !selectedAlert ? (
                <button
                  type="button"
                  aria-label="Tìm kiếm cảnh báo"
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent("staff:toggle-alert-search"))
                  }}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <MagnifyingGlass size={16} weight="thin" />
                </button>
              ) : null}

              <button
                type="button"
                aria-label="Thông báo"
                onClick={() => setBellOpen(true)}
                className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Bell size={16} weight="thin" />
                <span
                  className="absolute top-1.5 right-1.5 h-[7px] w-[7px] rounded-full border-[1.5px] border-card bg-destructive"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                aria-label={`Tài khoản ${shellData.storeInfo.staff}`}
                onClick={() => setAvatarOpen(true)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-full border border-primary/40 bg-primary/16 text-[12.5px] font-medium text-white transition-colors hover:bg-primary/28">
                  {shellData.storeInfo.staff.trim().slice(-1).toUpperCase() || "A"}
                </span>
              </button>
            </div>
          </header>

          {/* Main Scrollable Viewport */}
          <main
            className="relative flex-1 overflow-x-hidden overflow-y-auto p-3.5"
            aria-live="polite"
          >
            <Outlet />
          </main>

          {/* Bottom Tab Bar */}
          <nav
            aria-label="Điều hướng chính"
            className="z-10 grid h-[calc(56px+max(0px,env(safe-area-inset-bottom)))] min-h-[calc(56px+max(0px,env(safe-area-inset-bottom)))] grid-cols-4 border-t border-border bg-card pb-[max(0px,env(safe-area-inset-bottom))]"
          >
            {BOTTOM_TABS.map((tab) => {
              const Icon = tab.icon
              const active =
                pathname.startsWith(tab.to) || (isAnalysis && tab.to === "/staff/capture")
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  className={cn(
                    "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    active ? "text-[#599AEA]" : "text-[#94989B] hover:text-foreground",
                  )}
                >
                  <Icon size={16} weight="thin" />
                  <span>{tab.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* Desktop Guard */}
          {!guardDismissed ? (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Thông báo màn hình máy tính"
              className="fixed inset-0 z-50 hidden flex-col items-center justify-center gap-3 bg-background p-6 text-center [@media(min-width:768px)_and_(hover:hover)_and_(pointer:fine)]:flex"
            >
              <div className="flex w-full max-w-[360px] flex-col gap-3 rounded-[4px] border border-border bg-card p-5 shadow-sm">
                <h2 className="m-0 text-[16px] font-medium text-white">
                  {STAFF_UI.desktopGuard.title}
                </h2>
                <p className="m-0 text-[13.2px] font-normal text-foreground">
                  {STAFF_UI.desktopGuard.description}
                </p>
                <button
                  type="button"
                  onClick={() => setGuardDismissed(true)}
                  className="inline-flex w-full items-center justify-center rounded-[3.2px] bg-primary-fill px-4 py-2 text-[13.2px] font-medium whitespace-nowrap text-white transition-colors hover:bg-primary-fill-hover"
                >
                  {STAFF_UI.desktopGuard.continueLabel}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Bell Notifications Sheet */}
      <BottomSheet open={bellOpen} onOpenChange={setBellOpen}>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>Thông báo · {shellData.storeInfo.store}</BottomSheetTitle>
            <BottomSheetDescription className="sr-only">
              Danh sách thông báo cửa hàng
            </BottomSheetDescription>
          </BottomSheetHeader>
          <div className="flex flex-col gap-2.5">
            {shellData.notifications.map((n) => (
              <div
                key={n.id}
                className="rounded-[4px] border border-border bg-card px-3.5 py-3 shadow-sm"
              >
                <div className="text-[13.5px] font-medium text-white">{n.title}</div>
                <div className="text-[12px] text-[#94989B]">{n.subtitle}</div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setBellOpen(false)}
            className="inline-flex w-full items-center justify-center rounded-[3.2px] border border-border bg-secondary px-4 py-2 text-[13.2px] font-medium whitespace-nowrap text-foreground transition-colors hover:border-[#94989B] hover:text-white"
          >
            Đóng
          </button>
        </BottomSheetContent>
      </BottomSheet>

      {/* Avatar Account Sheet */}
      <BottomSheet open={avatarOpen} onOpenChange={setAvatarOpen}>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>{shellData.storeInfo.staff}</BottomSheetTitle>
            <BottomSheetDescription>
              Cửa hàng: {shellData.storeInfo.store} · Nhân viên ca
            </BottomSheetDescription>
          </BottomSheetHeader>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setAvatarOpen(false)
                toast(STAFF_UI.toasts.logoutDemo)
              }}
              className="inline-flex items-center justify-center rounded-[3.2px] border border-border bg-secondary px-4 py-2 text-[13.2px] font-medium whitespace-nowrap text-foreground transition-colors hover:border-[#94989B] hover:text-white"
            >
              Đăng xuất
            </button>
            <button
              type="button"
              onClick={() => setAvatarOpen(false)}
              className="inline-flex items-center justify-center rounded-[3.2px] bg-primary-fill px-4 py-2 text-[13.2px] font-medium whitespace-nowrap text-white transition-colors hover:bg-primary-fill-hover"
            >
              Đóng
            </button>
          </div>
        </BottomSheetContent>
      </BottomSheet>

      <Toaster />
    </IconContext.Provider>
  )
}
