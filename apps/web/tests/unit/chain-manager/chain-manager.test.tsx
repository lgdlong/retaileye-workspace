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
import { ComparePage, QualityPage, resetChainStore, SpotAuditPage } from "@/features/chain-manager"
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

  it("updates cross-check summary and verdict when marking a photo as mismatch on C5", async () => {
    const user = userEvent.setup()
    renderChainRoute("/chain/quality")

    const markBtns = await screen.findAllByRole("button", { name: "Đánh dấu lệch" })
    expect(markBtns).toHaveLength(6)
    expect(screen.getByText("6 ảnh khớp")).toBeInTheDocument()
    expect(screen.getByText("3 ảnh lệch")).toBeInTheDocument()

    const firstMarkBtn = markBtns[0]
    expect(firstMarkBtn).toBeDefined()
    await user.click(firstMarkBtn!)

    await waitFor(() => {
      expect(screen.getByText("5 ảnh khớp")).toBeInTheDocument()
      expect(screen.getByText("4 ảnh lệch")).toBeInTheDocument()
      const rows = screen.getAllByRole("row")
      const updatedRow = rows.find((r) => within(r).queryByText("Kệ 3 (mát) · H2·C2"))
      expect(updatedRow).toBeDefined()
      expect(within(updatedRow!).getByText("Đã đánh dấu lệch")).toBeInTheDocument()
    })
  })
})
