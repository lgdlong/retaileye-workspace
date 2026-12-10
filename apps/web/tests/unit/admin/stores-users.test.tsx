import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router"
import { render, screen, waitFor, within } from "@testing-library/react"
import { beforeEach, describe, expect, it } from "vitest"
import { Toaster } from "@/components/ui/sonner"
import { StoresPage, UsersPage } from "@/features/admin"
import { adminStore } from "@/features/admin/api/admin-store"

function renderInAdminRouter(initialPath: string, element: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const rootRoute = createRootRoute()
  const storesRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/admin/stores",
    component: () => element,
  })
  const usersRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/admin/users",
    component: () => element,
  })
  const routeTree = rootRoute.addChildren([storesRoute, usersRoute])
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  })

  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>,
  )
}

describe("StoresPage & UsersPage", () => {
  beforeEach(() => {
    adminStore.reset()
  })

  it("filters stores by searchQuery and renders accessible table headers and nav tabs", async () => {
    renderInAdminRouter("/admin/stores", <StoresPage searchQuery="Thủ Đức" />)

    expect(await screen.findByText("Circle K Thủ Đức")).toBeInTheDocument()
    expect(screen.queryByText("Circle K Q1")).not.toBeInTheDocument()

    const headers = screen.getAllByRole("columnheader")
    expect(headers).toHaveLength(5)
    for (const th of headers) {
      expect(th).toHaveAttribute("scope", "col")
    }

    const nav = screen.getByRole("navigation", { name: "Phân loại dữ liệu" })
    expect(nav).toBeInTheDocument()
    expect(screen.getByRole("link", { name: /Cửa hàng/ })).toHaveAttribute("aria-current", "page")
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument()
  })

  it("filters users by roleFilter and searchQuery", async () => {
    renderInAdminRouter("/admin/users", <UsersPage searchQuery="Phạm" roleFilter="STORE_MANAGER" />)

    expect(await screen.findByText("Phạm Minh D")).toBeInTheDocument()
    expect(screen.queryByText("Nguyễn Văn A")).not.toBeInTheDocument()
    expect(within(screen.getByRole("table")).getByText("Store Manager")).toBeInTheDocument()
  })

  it("mounts Toaster with an aria-live region", async () => {
    renderInAdminRouter("/admin/stores", <StoresPage searchQuery="" />)

    await waitFor(() => {
      const liveRegion = document.querySelector("[aria-live]")
      expect(liveRegion).not.toBeNull()
    })
  })
})
