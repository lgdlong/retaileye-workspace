import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ReactNode } from "react"
import { beforeEach, describe, expect, it } from "vitest"
import {
  AlertsPage,
  AssignTaskDialogProvider,
  PlanogramPage,
  resetStore,
  SchedulesPage,
  storeManagerStore,
} from "@/features/store-manager"

function renderWithProviders(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <AssignTaskDialogProvider>{ui}</AssignTaskDialogProvider>
    </QueryClientProvider>,
  )
}

describe("store-manager pages (deterministic)", () => {
  beforeEach(() => {
    resetStore()
  })

  it("filters alerts by pill and shows empty state when search has no match", async () => {
    const user = userEvent.setup()
    renderWithProviders(<AlertsPage />)

    expect(await screen.findByText("Danh sách cảnh báo (12)")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /^Sai SKU \(1\)$/ }))
    expect(await screen.findByText("Danh sách cảnh báo (1)")).toBeInTheDocument()
    expect(screen.getAllByText("Revive").length).toBeGreaterThan(0)

    const searchInput = screen.getByLabelText("Tìm cảnh báo")
    await user.type(searchInput, "KhongTonTai")
    expect(await screen.findByText("Danh sách cảnh báo (0)")).toBeInTheDocument()
    expect(screen.getByText("Không có cảnh báo nào phù hợp bộ lọc hiện tại.")).toBeInTheDocument()
  })

  it("confirms pending alert and reduces pending_review count", async () => {
    const user = userEvent.setup()
    renderWithProviders(<AlertsPage />)

    expect(await screen.findByText("Danh sách cảnh báo (12)")).toBeInTheDocument()
    const beforePending = storeManagerStore
      .listAlerts()
      .filter((a) => a.reviewStatus === "pending_review").length
    expect(beforePending).toBe(8)

    await user.click(screen.getByRole("button", { name: "Xác nhận" }))

    await waitFor(() => {
      const afterPending = storeManagerStore
        .listAlerts()
        .filter((a) => a.reviewStatus === "pending_review").length
      expect(afterPending).toBe(7)
    })
    expect(await screen.findByText("Cảnh báo đã xác nhận (chỉ đọc)")).toBeInTheDocument()
  })

  it('blocks dismissing alert with "Khác" when note is empty and succeeds when note is provided', async () => {
    const user = userEvent.setup()
    renderWithProviders(<AlertsPage />)

    expect(await screen.findByText("Danh sách cảnh báo (12)")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Bỏ qua" }))

    expect(await screen.findByRole("dialog")).toBeInTheDocument()
    await user.click(screen.getByRole("radio", { name: "Khác" }))
    await user.click(screen.getByRole("button", { name: "Xác nhận bỏ qua" }))

    expect(screen.getByRole("dialog")).toBeInTheDocument()
    expect(storeManagerStore.listAlerts()).toHaveLength(12)

    await user.type(screen.getByLabelText("Ghi chú thêm"), "Đã kiểm tra lại trên kệ")
    await user.click(screen.getByRole("button", { name: "Xác nhận bỏ qua" }))

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
      expect(storeManagerStore.listAlerts()).toHaveLength(11)
    })
  })

  it("publishes planogram and increments version from v4 to v5", async () => {
    const user = userEvent.setup()
    renderWithProviders(<PlanogramPage />)

    expect(await screen.findByText("v4 · Bản nháp")).toBeInTheDocument()
    const pubBtn = screen.getByRole("button", { name: "Publish v4" })
    await user.click(pubBtn)

    expect(await screen.findByText("v5 · Bản nháp")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Publish v5" })).toBeInTheDocument()
    expect(storeManagerStore.getPlanogram().publishedVersion).toBe(4)
  })

  it("creates a new inspection schedule and prepends it to the table", async () => {
    const user = userEvent.setup()
    renderWithProviders(<SchedulesPage />)

    expect(await screen.findByText("Tổng 10 ca định kỳ")).toBeInTheDocument()

    const startInput = screen.getByLabelText("Giờ bắt đầu")
    await user.clear(startInput)
    await user.type(startInput, "11:45")
    await user.click(screen.getByRole("button", { name: "Tạo ca" }))

    expect(await screen.findByText("Tổng 11 ca định kỳ")).toBeInTheDocument()
    expect(screen.getByText("Ca kiểm tra mới (11:45)")).toBeInTheDocument()
  })
})
