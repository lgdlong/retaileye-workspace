import { IconContext } from "@phosphor-icons/react"
import { Outlet } from "@tanstack/react-router"
import type { ReactNode } from "react"
import { Toaster } from "@/components/ui/sonner"
import { SidebarNav, type SidebarNavGroup } from "./sidebar-nav"
import { Topbar, type TopbarBellProps, type TopbarSearchProps } from "./topbar"

export type { SidebarNavBadge, SidebarNavGroup, SidebarNavItem } from "./sidebar-nav"

export interface DashboardShellProps {
  brandSubtitle: string
  groups: readonly SidebarNavGroup[]
  footerText: string
  topbarTitle: string
  leadingControl?: ReactNode
  search: TopbarSearchProps
  bell: TopbarBellProps
  userTitle: string
  userInitial?: string
  children?: ReactNode
}

export function DashboardShell({
  brandSubtitle,
  groups,
  footerText,
  topbarTitle,
  leadingControl,
  search,
  bell,
  userTitle,
  userInitial,
  children,
}: DashboardShellProps) {
  return (
    <IconContext.Provider value={{ weight: "thin", size: 16 }}>
      <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
        <SidebarNav brandSubtitle={brandSubtitle} groups={groups} footerText={footerText} />
        <div className="flex h-screen min-w-0 flex-1 flex-col">
          <Topbar
            title={topbarTitle}
            leadingControl={leadingControl}
            search={search}
            bell={bell}
            userTitle={userTitle}
            userInitial={userInitial}
          />
          <main className="flex flex-1 flex-col gap-4 overflow-y-auto p-6" aria-live="polite">
            <Outlet />
          </main>
        </div>
      </div>
      {children}
      <Toaster />
    </IconContext.Provider>
  )
}
