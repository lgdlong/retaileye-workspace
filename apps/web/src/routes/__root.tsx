import type { QueryClient } from "@tanstack/react-query"
import { createRootRouteWithContext, Link, Outlet } from "@tanstack/react-router"
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools"
import { Activity, LogIn } from "lucide-react"

interface RouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
})

function RootLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <Link to="/" className="inline-flex items-center gap-2 text-white no-underline">
            <Activity className="h-5 w-5 text-primary" />
            <span className="text-[16px] font-medium tracking-tight">RetailEye</span>
          </Link>
          <nav className="flex items-center gap-4">
            <Link
              to="/"
              className="text-[13.2px] font-normal text-foreground transition-colors hover:text-white"
            >
              Tổng quan
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[13.2px] font-medium text-white transition-colors hover:bg-primary/90"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Đăng nhập</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <Outlet />
      </main>

      {import.meta.env.DEV ? <TanStackRouterDevtools position="bottom-right" /> : null}
    </div>
  )
}
