import {
  ArrowLeft,
  Camera,
  ClipboardText,
  IconContext,
  ListChecks,
  User,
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
import { STAFF_UI } from "@/mock-data/staff/ui"
import { staffStore } from "../api/staff-store"
import { useAlertsQuery, useShelfCellsQuery, useStaffShellQuery } from "../api/use-staff-queries"
import { parseStaffTaskQueue } from "../lib/task-queue"
import { staffButton } from "./staff-button"

interface StaffSearchState {
  shelf?: string
  mode?: "qr" | "camera"
  shiftId?: string
  taskId?: string
  alert?: string
  queue?: string
  back?: "s3" | "s4"
  idx?: number
  view?: "pending" | "done"
  filter?: "all" | "empty" | "wrong" | "pending_approval"
  q?: string
}

const BOTTOM_TABS = [
  { to: "/staff/shifts", label: "Ca", icon: ClipboardText },
  { to: "/staff/alerts", label: "Cần xử lý", icon: ListChecks },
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
  const shelfCaptured = Boolean(staffStore.listCapturedShelves()[currentShelfId])

  const [avatarOpen, setAvatarOpen] = useState(false)
  const [guardDismissed, setGuardDismissed] = useState(false)

  const isShifts = pathname.startsWith("/staff/shifts")
  const isCapture = pathname.startsWith("/staff/capture")
  const isAnalysis = pathname.startsWith("/staff/analysis")
  const isAlerts = pathname.startsWith("/staff/alerts")
  const isTasks = pathname.startsWith("/staff/tasks")
  const isRefillRun = pathname.startsWith("/staff/refill-run")

  const hasAlertParam = isAlerts && typeof search.alert === "string" && search.alert.length > 0
  const selectedAlert =
    isAlerts && typeof search.alert === "string"
      ? alertsData.alerts.find((a) => a.id === search.alert)
      : undefined
  const activeTaskQueue =
    isTasks && typeof search.queue === "string"
      ? parseStaffTaskQueue(search.queue, currentShelfId)
      : []

  const showBack =
    isCapture || isAnalysis || isRefillRun || hasAlertParam || activeTaskQueue.length > 0
  const showBottomTabs = isShifts || (isAlerts && !hasAlertParam)

  const activeTaskItem =
    activeTaskQueue.length > 0
      ? (activeTaskQueue[search.idx ?? 0] ?? activeTaskQueue[0])
      : undefined

  let title = "Ca kiểm tra"
  if (isShifts) {
    title = "Ca kiểm tra"
  } else if (isCapture) {
    title = "Chụp kệ"
  } else if (isAnalysis) {
    // Ngày cập nhật planogram không phục vụ quyết định nào trên màn này.
    title = `${currentShelfId} · ${shellData.storeInfo.planogram.replace(/\s*\([^)]*\)\s*$/, "")}`
  } else if (isRefillRun) {
    title = "Lượt châm của ca"
  } else if (isAlerts) {
    title = selectedAlert
      ? `${selectedAlert.shelf} · ${selectedAlert.pos}`
      : hasAlertParam
        ? "Chi tiết ô lỗi"
        : "Cần xử lý"
  } else if (isTasks) {
    title = activeTaskItem ? `${activeTaskItem.shelf} · ${activeTaskItem.pos}` : "Xác nhận châm"
  }

  function handleBack() {
    if (isCapture) {
      void navigate({ to: "/staff/shifts" })
      return
    }
    if (isRefillRun) {
      void navigate({ to: "/staff/shifts" })
      return
    }
    if (isAnalysis) {
      void navigate({
        to: "/staff/capture",
        search: {
          shelf: currentShelfId,
          mode: "camera",
          ...(search.shiftId ? { shiftId: search.shiftId } : {}),
          ...(search.taskId ? { taskId: search.taskId } : {}),
        },
      })
      return
    }
    if (isAlerts && hasAlertParam) {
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
              <h1 className="m-0 truncate text-[17px] font-medium leading-[1.3] text-white">
                {title}
              </h1>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {isShifts ? (
                <button
                  type="button"
                  onClick={() => {
                    void navigate({
                      to: "/staff/capture",
                      search: { mode: "qr", free: true },
                    })
                  }}
                  aria-label="Chụp kệ nhanh"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary-fill px-3 text-[13px] font-medium text-white transition-colors hover:bg-primary-fill-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Camera size={16} weight="bold" />
                  <span>Chụp nhanh</span>
                </button>
              ) : null}

              {isAnalysis && shelfCaptured ? (
                <button
                  type="button"
                  onClick={() => {
                    void navigate({
                      to: "/staff/capture",
                      search: {
                        shelf: currentShelfId,
                        mode: "camera",
                        ...(search.shiftId ? { shiftId: search.shiftId } : {}),
                        ...(search.taskId ? { taskId: search.taskId } : {}),
                      },
                    })
                  }}
                  aria-label="Chụp lại kệ"
                  className="inline-flex h-10 items-center gap-1.5 rounded-[8px] px-2.5 text-[13.5px] font-medium text-primary transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Camera size={16} weight="bold" />
                  <span>Chụp lại</span>
                </button>
              ) : null}

              {isShifts ? (
                <button
                  type="button"
                  aria-label={`Tài khoản ${shellData.storeInfo.staff}`}
                  onClick={() => setAvatarOpen(true)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-white transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <User size={18} weight="regular" />
                </button>
              ) : null}
            </div>
          </header>

          {/* Main Scrollable Viewport */}
          <main
            className="relative flex-1 overflow-x-hidden overflow-y-auto p-3.5"
            aria-live="polite"
          >
            <Outlet />
          </main>

          {/* Bottom Tab Bar (matches Mobile 2-tab bar) */}
          {showBottomTabs ? (
            <nav
              aria-label="Điều hướng chính"
              className="z-10 grid h-[calc(62px+max(0px,env(safe-area-inset-bottom)))] min-h-[calc(62px+max(0px,env(safe-area-inset-bottom)))] grid-cols-2 border-t border-border bg-card pb-[max(6px,env(safe-area-inset-bottom))] pt-1"
            >
              {BOTTOM_TABS.map((tab) => {
                const Icon = tab.icon
                const active = pathname.startsWith(tab.to)
                return (
                  <Link
                    key={tab.to}
                    to={tab.to}
                    className={cn(
                      "flex flex-col items-center justify-center gap-0.5 text-[11.5px] font-medium no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      active ? "text-[#599AEA]" : "text-[#A9ACB3] hover:text-foreground",
                    )}
                  >
                    <Icon size={20} weight="regular" />
                    <span>{tab.label}</span>
                  </Link>
                )
              })}
            </nav>
          ) : null}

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
                  className={staffButton({ className: "w-full" })}
                >
                  {STAFF_UI.desktopGuard.continueLabel}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Avatar Account Sheet */}
      <BottomSheet open={avatarOpen} onOpenChange={setAvatarOpen}>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>{shellData.storeInfo.staff}</BottomSheetTitle>
            <BottomSheetDescription>
              {shellData.storeInfo.store} · Planogram{" "}
              {shellData.storeInfo.planogram.replace(/\s*\([^)]*\)\s*$/, "")}
            </BottomSheetDescription>
          </BottomSheetHeader>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setAvatarOpen(false)
                toast.info(STAFF_UI.toasts.logoutDemo)
              }}
              className={staffButton({ variant: "secondary" })}
            >
              Đăng xuất
            </button>
            <button type="button" onClick={() => setAvatarOpen(false)} className={staffButton()}>
              Đóng
            </button>
          </div>
        </BottomSheetContent>
      </BottomSheet>

      <Toaster mobileOffset={{ top: 72, right: 16 }} />
    </IconContext.Provider>
  )
}
