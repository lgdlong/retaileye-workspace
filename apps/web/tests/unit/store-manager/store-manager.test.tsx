import { ManagerAlertUpdateSchema } from "@retaileye/shared"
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

    expect(await screen.findByText("Danh sách cảnh báo (8)")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /^Sai SKU \(1\)$/ }))
    expect(await screen.findByText("Danh sách cảnh báo (1)")).toBeInTheDocument()
    expect(screen.getAllByText("Revive").length).toBeGreaterThan(0)

    const searchInput = screen.getByLabelText("Tìm cảnh báo")
    await user.type(searchInput, "KhongTonTai")
    expect(await screen.findByText("Danh sách cảnh báo (0)")).toBeInTheDocument()
    expect(screen.getByText("Không có cảnh báo nào phù hợp bộ lọc hiện tại.")).toBeInTheDocument()
  })

  it("shows simulated photo and separate planogram grid without fabricated Đạt cells", async () => {
    renderWithProviders(<AlertsPage />)

    expect(await screen.findByText(/Ảnh mô phỏng lúc/)).toBeInTheDocument()
    expect(screen.getByText("Planogram v3")).toBeInTheDocument()
    expect(screen.getByText("SKU planogram")).toBeInTheDocument()
    expect(screen.queryByText("Đạt")).not.toBeInTheDocument()
    expect(
      screen.queryByRole("combobox", { name: "Chọn phiên bản Planogram" }),
    ).not.toBeInTheDocument()
  })

  it("requires an explicit dismiss reason and saves the alert as dismissed", async () => {
    const user = userEvent.setup()
    renderWithProviders(<AlertsPage />)

    expect(await screen.findByText("Danh sách cảnh báo (8)")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Bỏ qua" }))

    expect(await screen.findByRole("dialog")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Xác nhận bỏ qua" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Vui lòng chọn lý do bỏ qua")
    expect(screen.getByRole("dialog")).toBeInTheDocument()

    await user.click(screen.getByRole("radio", { name: "Khác" }))
    await user.click(screen.getByRole("button", { name: "Xác nhận bỏ qua" }))
    expect(screen.getByRole("alert")).toHaveTextContent("Vui lòng nhập ghi chú khi chọn Khác")
    expect(storeManagerStore.listAlerts()).toHaveLength(15)

    await user.type(screen.getByLabelText("Ghi chú thêm"), "Đã kiểm tra lại trên kệ")
    await user.click(screen.getByRole("button", { name: "Xác nhận bỏ qua" }))

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
      expect(storeManagerStore.listAlerts()).toHaveLength(15)
      const dismissed = storeManagerStore
        .listAlerts()
        .find((a) => a.resolutionReason === "Đã kiểm tra lại trên kệ")
      expect(dismissed?.resolutionStatus).toBe("Bỏ qua")
      expect(dismissed?.reviewStatus).toBe("dismissed")
    })
  })

  it("accepts an alert without auto-creating a task", async () => {
    const user = userEvent.setup()
    renderWithProviders(<AlertsPage />)

    expect(await screen.findByText("Danh sách cảnh báo (8)")).toBeInTheDocument()
    const taskCountBefore = storeManagerStore.listTasks().length

    await user.click(screen.getByRole("button", { name: "Chấp nhận cảnh báo" }))

    expect(await screen.findByText("Đã chấp nhận · vẫn cần xử lý")).toBeInTheDocument()
    const alert = storeManagerStore.listAlerts().find((a) => a.id === "al-1")
    expect(alert?.reviewStatus).toBe("confirmed")
    expect(alert?.resolutionStatus).toBe("Mở")
    expect(storeManagerStore.listTasks()).toHaveLength(taskCountBefore)
  })

  it("updates alert type/status and validates reason for accountable statuses", () => {
    expect(
      ManagerAlertUpdateSchema.safeParse({
        type: "Sắp hết",
        resolutionStatus: "hệ thống nhận diện sai",
        reason: "",
      }).success,
    ).toBe(false)

    const updated = storeManagerStore.updateAlert("al-1", {
      type: "Sắp hết",
      resolutionStatus: "hệ thống nhận diện sai",
      reason: "Ảnh mờ ở ô H2·C2",
    })
    expect(updated?.type).toBe("Sắp hết")
    expect(updated?.resolutionStatus).toBe("hệ thống nhận diện sai")
    expect(updated?.reviewStatus).toBe("confirmed")
    expect(updated?.resolutionReason).toBe("Ảnh mờ ở ô H2·C2")
  })

  it("persists assignment notes and links the task to the alert", async () => {
    const user = userEvent.setup()
    renderWithProviders(<AlertsPage />)

    expect(await screen.findByText("Danh sách cảnh báo (8)")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Giao việc" }))
    expect(await screen.findByRole("dialog")).toBeInTheDocument()
    expect(screen.getByText(/Ô này đã có việc đang mở/)).toBeInTheDocument()

    await user.type(screen.getByLabelText("Ghi chú"), "Châm 2 chai Sting, kiểm tra sau 30 phút")
    await user.click(screen.getByRole("button", { name: "Giao" }))

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })
    const created = storeManagerStore.listTasks()[0]
    expect(created?.note).toBe("Châm 2 chai Sting, kiểm tra sau 30 phút")
    expect(created?.alertId).toBe("al-1")
    expect(created?.shelf).toBe("Kệ 3 (mát)")
    expect(created?.slot).toBe("H2·C2")
    expect(created?.deadline).toBe("12/03 14:00")
    expect(await screen.findByText("Châm 2 chai Sting, kiểm tra sau 30 phút")).toBeInTheDocument()
  })

  it("opens the alert update dialog", async () => {
    const user = userEvent.setup()
    renderWithProviders(<AlertsPage />)

    expect(await screen.findByText("Danh sách cảnh báo (8)")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Cập nhật cảnh báo" }))
    expect(await screen.findByRole("dialog")).toBeInTheDocument()
    expect(screen.getByLabelText("Trạng thái kệ thực tế")).toBeInTheDocument()
    expect(screen.getByLabelText("Trạng thái xử lý")).toBeInTheDocument()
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
