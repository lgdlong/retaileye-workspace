import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it } from "vitest"
import {
  resetStaffStore,
  StaffAlertsPage,
  StaffAnalysisPage,
  StaffTasksPage,
  staffStore,
} from "@/features/staff"
import {
  staffAlertsSearchSchema,
  staffAnalysisSearchSchema,
  staffTasksSearchSchema,
} from "@/lib/route-search"
import { resetSpotAuditStore, spotAuditStore } from "@/mock-data/spot-audit"

function renderStaffRoute(initialPath: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const rootRoute = createRootRoute({
    component: () => <Outlet />,
  })
  const analysisRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/staff/analysis",
    validateSearch: staffAnalysisSearchSchema,
    component: () => {
      const search = analysisRoute.useSearch()
      return <StaffAnalysisPage {...search} />
    },
  })
  const alertsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/staff/alerts",
    validateSearch: staffAlertsSearchSchema,
    component: () => {
      const search = alertsRoute.useSearch()
      return <StaffAlertsPage {...search} />
    },
  })
  const tasksRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/staff/tasks",
    validateSearch: staffTasksSearchSchema,
    component: () => {
      const search = tasksRoute.useSearch()
      return <StaffTasksPage {...search} />
    },
  })

  const routeTree = rootRoute.addChildren([analysisRoute, alertsRoute, tasksRoute])
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  })

  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

describe("staff S3/S4/S5 integration", () => {
  beforeEach(() => {
    resetStaffStore()
    resetSpotAuditStore()
  })

  it("scopes analysis and refill list to shelves of the active spot audit task", async () => {
    const task = spotAuditStore.sendSpotAudit({
      storeName: "Circle K Q1",
      // Seed spot audit lưu nhãn kệ; refill scope phải normalize về id kệ.
      shelves: ["Kệ 1 (mát)", "Kệ 3 (mát)"],
      timeSlot: "08:00–10:00",
      deadline: "2027-01-01T10:00:00",
    })
    staffStore.acceptSpotAudit(task.id)
    staffStore.markShelfCaptured("Kệ 1")
    staffStore.markSpotAuditShelfCaptured(task.id, "Kệ 1")

    const first = renderStaffRoute(`/staff/analysis?shelf=K%E1%BB%87%201&taskId=${task.id}`)
    expect(await screen.findByRole("tab", { name: "Kệ 1, đã chụp" })).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: "Kệ 3, chưa chụp" })).toBeInTheDocument()
    expect(screen.queryByRole("tab", { name: /Kệ 2/ })).not.toBeInTheDocument()
    expect(screen.queryByText(/Chụp hết 3 kệ/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Tổng hàng cần châm ·/)).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Chụp After/ })).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Chụp kệ tiếp theo \(1\/2\)/ })).toBeInTheDocument()
    first.unmount()

    staffStore.markShelfCaptured("Kệ 3")
    staffStore.markSpotAuditShelfCaptured(task.id, "Kệ 3")
    renderStaffRoute(`/staff/analysis?shelf=K%E1%BB%87%201&taskId=${task.id}`)
    expect(await screen.findByRole("button", { name: /Chụp After/ })).toBeInTheDocument()
    expect(screen.getByText(/Tổng hàng cần châm ·/)).toBeInTheDocument()
    expect(screen.queryByRole("tab", { name: /Kệ 2/ })).not.toBeInTheDocument()
  })

  it("keeps task scope after leaving the after-photo flow", async () => {
    const user = userEvent.setup()
    const task = spotAuditStore.sendSpotAudit({
      storeName: "Circle K Q1",
      shelves: ["Kệ 1 (mát)", "Kệ 2 (khô)"],
      timeSlot: "08:00–10:00",
      deadline: "2027-01-01T10:00:00",
    })
    staffStore.acceptSpotAudit(task.id)
    staffStore.markShelfCaptured("Kệ 1")
    staffStore.markShelfCaptured("Kệ 2")
    staffStore.markSpotAuditShelfCaptured(task.id, "Kệ 1")
    staffStore.markSpotAuditShelfCaptured(task.id, "Kệ 2")

    renderStaffRoute(`/staff/analysis?shelf=K%E1%BB%87%201&taskId=${task.id}`)
    await user.click(await screen.findByRole("button", { name: /Chụp After/ }))
    expect(await screen.findByText("After-photo")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Đóng after-photo" }))

    expect(await screen.findByRole("tab", { name: "Kệ 1, đã chụp" })).toBeInTheDocument()
    expect(screen.getByRole("tab", { name: "Kệ 2, đã chụp" })).toBeInTheDocument()
    expect(screen.queryByRole("tab", { name: /Kệ 3/ })).not.toBeInTheDocument()
    expect(screen.getByRole("button", { name: /Chụp After/ })).toBeInTheDocument()
  })

  it("shows the shift refill list instead of the issue band for Kệ 4 on S3", async () => {
    renderStaffRoute("/staff/analysis?shelf=K%E1%BB%87%204")

    expect(await screen.findByText(/Hàng cần lấy/)).toBeInTheDocument()
    expect(screen.queryByText(/ô cần xử lý/)).not.toBeInTheDocument()
    expect(screen.queryByText("Kệ đạt chuẩn")).not.toBeInTheDocument()
    // Chưa chụp kệ nào → cổng chặn: chỉ có nút chụp, không có nút đi lấy hàng.
    expect(screen.getByRole("button", { name: /Chụp Kệ 4/ })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Đi lấy hàng/ })).not.toBeInTheDocument()
  })

  it("resolves one cell on Kệ 3 without mutating Kệ 4", async () => {
    const user = userEvent.setup()
    const ke4Before = staffStore.cellsFor("Kệ 4")
    const queue = encodeURIComponent(
      JSON.stringify([{ shelf: "Kệ 3", pos: "H2·C2", sku: "Sting 330ml", facing: "0/4" }]),
    )

    renderStaffRoute(`/staff/tasks?shelf=K%E1%BB%87%203&queue=${queue}&back=s3`)

    expect(await screen.findByText("Sting 330ml")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Mở camera" }))
    await user.click(screen.getByRole("button", { name: "Chụp xác nhận ô" }))

    await waitFor(
      () => {
        const h2c2 = staffStore.cellsFor("Kệ 3").find((c) => c.pos === "H2·C2")
        expect(h2c2?.status).toBe("ok")
        expect(h2c2?.facing).toBe("4/4")
        expect(h2c2?.conf).toBeGreaterThanOrEqual(95)
      },
      { timeout: 2500 },
    )

    expect(staffStore.cellsFor("Kệ 4")).toEqual(ke4Before)
  })

  it("shows clear shelf info rows on the restock camera screen", async () => {
    const queue = encodeURIComponent(
      JSON.stringify([{ shelf: "Kệ 3", pos: "H2·C2", sku: "Sting 330ml", facing: "0/4" }]),
    )

    renderStaffRoute(`/staff/tasks?shelf=K%E1%BB%87%203&queue=${queue}&back=s3`)

    expect(await screen.findByText("After-photo")).toBeInTheDocument()
    expect(screen.getByText("Kệ 3 (mát)")).toBeInTheDocument()
    expect(screen.getByText("Tầng 2")).toBeInTheDocument()
    expect(screen.getByText("H2·C2")).toBeInTheDocument()
    expect(screen.getByText("Sting 330ml")).toBeInTheDocument()
    expect(screen.queryByText("Kệ 2/3 trong ca")).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: /Mô phỏng/ })).not.toBeInTheDocument()
    // Thông tin hiện trước; camera chỉ mở khi bấm nút và không chiếm bảng thông tin nữa.
    expect(screen.queryByRole("button", { name: "Chụp xác nhận ô" })).not.toBeInTheDocument()
    await userEvent.setup().click(screen.getByRole("button", { name: "Mở camera" }))
    expect(await screen.findByRole("button", { name: "Chụp xác nhận ô" })).toBeInTheDocument()
    expect(screen.queryByText("Tầng 2")).not.toBeInTheDocument()
  })

  it("filters S4 by 'Sai SKU' to 1 row and reduces pending count when alert is resolved", async () => {
    const user = userEvent.setup()
    renderStaffRoute("/staff/alerts")

    expect(await screen.findByRole("tab", { name: "Cần xử lý (3)" })).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Sai SKU" }))
    expect(await screen.findByText("Kệ 1 · H3·C1")).toBeInTheDocument()
    expect(screen.getByText("Number 1")).toBeInTheDocument()
    expect(screen.queryByText("Kệ 3 · H2·C2")).not.toBeInTheDocument()

    staffStore.resolveAlertFor("Kệ 3", "H2·C2")
    renderStaffRoute("/staff/alerts")
    expect(await screen.findByRole("tab", { name: "Cần xử lý (2)" })).toBeInTheDocument()
  })

  it("does not duplicate cells that already have a pending alert in openTasks()", () => {
    staffStore.markShelfCaptured("Kệ 3")
    const tasks = staffStore.openTasks()
    const h2c2Tasks = tasks.filter((t) => t.shelf === "Kệ 3" && t.pos === "H2·C2")
    expect(h2c2Tasks).toHaveLength(1)
    expect(h2c2Tasks[0]?.backTo).toBe("s4")
  })
})
