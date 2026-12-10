import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it } from "vitest"
import { ThresholdsPage } from "@/features/admin"
import { adminStore } from "@/features/admin/api/admin-store"

function renderThresholds() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <ThresholdsPage />
    </QueryClientProvider>,
  )
}

describe("ThresholdsPage", () => {
  beforeEach(() => {
    adminStore.reset()
  })

  it("renders initial threshold values from store", async () => {
    renderThresholds()

    expect(await screen.findByLabelText("Số lượng tối thiểu")).toHaveValue(3)
    expect(screen.getByLabelText("Độ tin cậy tối thiểu (%)")).toHaveValue(70)
    expect(screen.getByLabelText("Tỷ lệ bỏ qua (%)")).toHaveValue(15)
    expect(screen.getByLabelText("Độ phủ mục tiêu (%)")).toHaveValue(85)
  })

  it("shows validation alert and focuses first invalid field when out of range", async () => {
    const user = userEvent.setup()
    renderThresholds()

    const minFacingsInput = await screen.findByLabelText("Số lượng tối thiểu")
    await user.clear(minFacingsInput)
    await user.type(minFacingsInput, "25")
    await user.click(screen.getByRole("button", { name: "Lưu ngưỡng" }))

    const alert = await screen.findByRole("alert")
    expect(alert).toHaveTextContent("Số lượng tối thiểu phải từ 1 đến 20.")
    expect(minFacingsInput).toHaveFocus()
    expect(adminStore.getThresholds().minFacings).toBe(3)
  })

  it("persists valid threshold values and appends an audit log entry", async () => {
    const user = userEvent.setup()
    renderThresholds()

    const confidenceInput = await screen.findByLabelText("Độ tin cậy tối thiểu (%)")
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    await user.clear(confidenceInput)
    await user.type(confidenceInput, "80")
    await user.click(screen.getByRole("button", { name: "Lưu ngưỡng" }))

    await waitFor(() => {
      expect(adminStore.getThresholds().minConfidence).toBe(80)
    })
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
    expect(adminStore.listLogs()[0]?.action).toContain("tin cậy ≥ 80%")
  })
})
