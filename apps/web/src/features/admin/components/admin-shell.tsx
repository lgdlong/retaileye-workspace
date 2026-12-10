import { IconContext } from "@phosphor-icons/react"
import { Outlet } from "@tanstack/react-router"
import { Toaster } from "@/components/ui/sonner"
import { SidebarNav } from "./sidebar-nav"
import { Topbar } from "./topbar"

export function AdminShell() {
  return (
    <IconContext.Provider value={{ weight: "thin", size: 16 }}>
      <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
        <SidebarNav />
        <div className="flex h-screen min-w-0 flex-1 flex-col">
          <Topbar />
          <main className="flex flex-1 flex-col gap-4 overflow-y-auto p-6" aria-live="polite">
            <Outlet />
          </main>
        </div>
      </div>
      <Toaster />
    </IconContext.Provider>
  )
}
