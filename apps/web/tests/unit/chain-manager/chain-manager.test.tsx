import { MIN_TRUST_SAMPLE } from "@retaileye/shared"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it } from "vitest"
import { Toaster } from "@/components/ui/sonner"
import {
  chainManagerStore,
  ComparePage,
  QualityPage,
  resetChainStore,
  SpotAuditPage,
} from "@/features/chain-manager"
import { alertResolutionsStore, resetAlertResolutions } from "@/mock-data/alert-resolutions"
import { validateChainSearch } from "@/lib/route-search"

function renderChainRoute(initialPath: string) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  const rootRoute = createRootRoute()
  const compareRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/chain/compare",
    validateSearch: validateChainSearch,
    component: ComparePage,
  })
  const spotAuditRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/chain/spot-audit",
    validateSearch: validateChainSearch,
    component: SpotAuditPage,
  })
  const qualityRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: "/chain/quality",
    validateSearch: validateChainSearch,
    component: QualityPage,
  })
  const routeTree = rootRoute.addChildren([compareRoute, spotAuditRoute, qualityRoute])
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

describe("chain-manager pages (deterministic)", () => {
  beforeEach(() => {
    resetChainStore()
    resetAlertResolutions()
  })

  it("prioritises ck-q1 cells whose alert was dismissed when sampling a batch", () => {
    expect(chainManagerStore.createBatch()).not.toBeNull()
    const sampled = new Set(
      chainManagerStore
        .getQualityData()
        .items.map((item) => `${item.storeId}|${item.shelfName}|${item.slotCode}`),
    )
    const candidate = alertResolutionsStore
      .listAlerts()
      .find((alert) => !sampled.has(`ck-q1|${alert.shelf}|${alert.slot}`))
    expect(candidate).toBeDefined()

    alertResolutionsStore.dismissAlert(candidate!.id, { by: "Test", reason: "Dismiss bừa" })
    resetChainStore()
    expect(chainManagerStore.createBatch()).not.toBeNull()

    const firstCkQ1 = chainManagerStore
      .getQualityData()
      .items.find((item) => item.storeId === "ck-q1")
    expect(firstCkQ1?.shelfName).toBe(candidate!.shelf)
    expect(firstCkQ1?.slotCode).toBe(candidate!.slot)
  })

  it("filters C1 compare table by chain scope search param", async () => {
    renderChainRoute("/chain/compare?scope=ck-q1")

    expect(await screen.findByText("Circle K Q1")).toBeInTheDocument()
    expect(screen.queryByText("Circle K Q3")).not.toBeInTheDocument()
    expect(screen.queryByText("Circle K Thủ Đức")).not.toBeInTheDocument()
  })

  it("updates status chips and OSA chart target line when saving targets on C1", async () => {
    const user = userEvent.setup()
    renderChainRoute("/chain/compare")

    expect(await screen.findByText("Circle K Q1")).toBeInTheDocument()
    expect(screen.getAllByText("Chỉ tiêu 90%").length).toBeGreaterThan(0)

    const osaInput = screen.getByLabelText("OSA tối thiểu (%)")
    await user.clear(osaInput)
    await user.type(osaInput, "95")
    await user.click(screen.getByRole("button", { name: "Lưu chỉ tiêu" }))

    await waitFor(() => {
      expect(screen.getAllByText("Chỉ tiêu 95%").length).toBeGreaterThan(0)
      expect(screen.getAllByText("Dưới chỉ tiêu").length).toBeGreaterThanOrEqual(4)
    })
  })

  it("blocks spot audit submit with 0 shelves and adds 1 history row for selected store and shelves", async () => {
    const user = userEvent.setup()
    renderChainRoute("/chain/spot-audit")

    expect(await screen.findByText("9 lượt")).toBeInTheDocument()

    // Uncheck the default selected shelf checkbox
    const checkboxes = screen.getAllByRole("checkbox")
    for (const cb of checkboxes) {
      if ((cb as HTMLInputElement).checked) {
        await user.click(cb)
      }
    }

    await user.click(screen.getByRole("button", { name: "Gửi kiểm tra đột xuất" }))
    expect(await screen.findByText("Vui lòng chọn 1 cửa hàng và ít nhất 1 kệ.")).toBeInTheDocument()
    expect(screen.getByText("9 lượt")).toBeInTheDocument()

    // Select 2 shelves for the selected store and submit
    const [firstShelfCb, secondShelfCb] = checkboxes
    expect(firstShelfCb).toBeDefined()
    expect(secondShelfCb).toBeDefined()
    await user.click(firstShelfCb!)
    await user.click(secondShelfCb!)
    await user.click(screen.getByRole("button", { name: "Gửi kiểm tra đột xuất" }))

    await waitFor(() => {
      expect(screen.getByText("10 lượt")).toBeInTheDocument()
      expect(screen.getAllByText("Mở").length).toBeGreaterThanOrEqual(2)
    })
  })

  it("creates a cross-check batch, scores both verdicts with a mismatch reason and closes it", async () => {
    const user = userEvent.setup()
    renderChainRoute("/chain/quality")

    expect(await screen.findByText(/Chưa có đợt\. Mặc định 12 ô\/cửa hàng/)).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Tạo đợt chấm" }))
    await user.click(
      within(await screen.findByRole("dialog")).getByRole("button", { name: "Tạo đợt" }),
    )

    await waitFor(() => {
      expect(screen.getByText("0/36 ô")).toBeInTheDocument()
    })
    expect(screen.getAllByRole("button", { name: "Xem chi tiết" })).toHaveLength(20)
    expect(screen.getByText(/1–20 \/ 36/)).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText("Số dòng mỗi trang"), "50")
    await waitFor(() => {
      expect(screen.getAllByRole("button", { name: "Xem chi tiết" })).toHaveLength(36)
    })

    await user.click(screen.getAllByRole("button", { name: "Xem chi tiết" })[0]!)
    const matchDrawer = await screen.findByRole("dialog")
    await user.click(within(matchDrawer).getByRole("button", { name: "Khớp" }))
    await waitFor(() => {
      expect(screen.getByText("1/36 ô")).toBeInTheDocument()
      expect(screen.getByText("1 khớp")).toBeInTheDocument()
    })
    expect(screen.queryByRole("dialog")).toBeNull()

    await user.click(screen.getAllByRole("button", { name: "Xem chi tiết" })[0]!)
    const mismatchDrawer = await screen.findByRole("dialog")
    await user.click(within(mismatchDrawer).getByRole("button", { name: "Lệch" }))
    const reasonSelect = within(mismatchDrawer).getByLabelText(/Lý do lệch/)
    await user.selectOptions(reasonSelect, "Dismiss bừa")

    await waitFor(() => {
      expect(screen.getByText("1 lệch")).toBeInTheDocument()
      expect(screen.getByText("1 lỗi cửa hàng")).toBeInTheDocument()
      expect(screen.queryByLabelText(/Lý do lệch/)).toBeNull()
    })
    expect(screen.getByText("2/30 ô mẫu")).toBeInTheDocument()
    expect(screen.getByText("Dismiss bừa")).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText("Lọc theo kết quả"), "Lệch")
    await waitFor(() => {
      expect(screen.getAllByRole("button", { name: "Xem chi tiết" })).toHaveLength(1)
    })

    await user.click(screen.getByRole("button", { name: "Đóng đợt" }))
    const closeDialog = await screen.findByRole("dialog")
    await user.click(within(closeDialog).getByRole("button", { name: "Đóng sớm" }))

    await waitFor(() => {
      expect(screen.getByText("Đóng sớm")).toBeInTheDocument()
    })
    expect(screen.queryByRole("button", { name: "Khớp" })).toBeNull()
    expect(screen.getByRole("button", { name: "Tạo đợt mới" })).toBeInTheDocument()
  })

  it("creates a batch with the configured sample per store", async () => {
    const user = userEvent.setup()
    renderChainRoute("/chain/quality")

    await user.click(await screen.findByRole("button", { name: "Tạo đợt chấm" }))
    const dialog = await screen.findByRole("dialog")
    const perStore = within(dialog).getByLabelText("Số ô mỗi cửa hàng")
    await user.clear(perStore)
    await user.type(perStore, "99")
    expect(perStore).toHaveValue(36)
    expect(within(dialog).getByText("3 cửa hàng × 36 ô = 108 ô · hạn 48 giờ")).toBeInTheDocument()

    await user.clear(perStore)
    await user.type(perStore, "4")
    expect(within(dialog).getByText("3 cửa hàng × 4 ô = 12 ô · hạn 48 giờ")).toBeInTheDocument()

    await user.click(within(dialog).getByRole("button", { name: "Tạo đợt" }))
    await waitFor(() => {
      expect(screen.getByText("0/12 ô")).toBeInTheDocument()
    })
    expect(screen.getAllByRole("button", { name: "Xem chi tiết" })).toHaveLength(12)
    expect(screen.getByText(/1–12 \/ 12/)).toBeInTheDocument()
  })

  it("shows the trust score with an explicit unit once 30 cells are scored", async () => {
    chainManagerStore.createBatch({ itemsPerStore: 24 })
    for (let round = 0; round < 4; round++) {
      const { items, batch } = chainManagerStore.getQualityData()
      for (const item of items) {
        if (item.storeId === "ck-q1" && item.verdict === "Chưa chấm") {
          chainManagerStore.scoreItem({ itemId: item.id, verdict: "Khớp" })
        }
      }
      const q1 = chainManagerStore
        .getQualityData()
        .snapshots.find((snap) => snap.storeId === "ck-q1")
      if (q1 && q1.sampleSize >= MIN_TRUST_SAMPLE) break
      if (batch) chainManagerStore.closeBatch(batch.id)
      chainManagerStore.createBatch({ itemsPerStore: 24 })
    }

    renderChainRoute("/chain/quality")
    expect(await screen.findByText("100 điểm")).toBeInTheDocument()
  })

  it("persists the mock chain state to localStorage and clears it on reset", () => {
    chainManagerStore.createBatch()

    const raw = window.localStorage.getItem("retaileye:mock:chain-manager:v1")
    expect(raw).toContain("ccb-1")

    resetChainStore()
    expect(window.localStorage.getItem("retaileye:mock:chain-manager:v1")).toBeNull()
  })
})
