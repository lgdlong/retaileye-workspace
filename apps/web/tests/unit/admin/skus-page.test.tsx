import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it } from "vitest"
import { SkusPage } from "@/features/admin"
import { adminStore } from "@/features/admin/api/admin-store"

function renderSkusPage(searchQuery = "") {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <SkusPage searchQuery={searchQuery} />
    </QueryClientProvider>,
  )
}

describe("SkusPage", () => {
  beforeEach(() => {
    adminStore.reset()
  })

  it("filters SKUs by searchQuery and shows empty state when no match", async () => {
    const { rerender } = renderSkusPage("Revive")

    expect(await screen.findByText("Revive 500ml")).toBeInTheDocument()
    expect(screen.queryByText("Sting 330ml")).not.toBeInTheDocument()

    const client = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    })
    rerender(
      <QueryClientProvider client={client}>
        <SkusPage searchQuery="KhongTonTai" />
      </QueryClientProvider>,
    )

    expect(await screen.findByText("Không có SKU phù hợp")).toBeInTheDocument()
  })

  it("keeps SKU when delete confirmation is dismissed and deletes when confirmed", async () => {
    const user = userEvent.setup()
    renderSkusPage()

    expect(await screen.findByText("SP-001")).toBeInTheDocument()

    const deleteButtons = screen.getAllByRole("button", { name: "Xoá" })
    await user.click(deleteButtons[0]!)

    expect(await screen.findByText("Xác nhận xoá SKU")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Huỷ" }))

    await waitFor(() => {
      expect(screen.queryByText("Xác nhận xoá SKU")).not.toBeInTheDocument()
    })
    expect(screen.getByText("SP-001")).toBeInTheDocument()

    await user.click(screen.getAllByRole("button", { name: "Xoá" })[0]!)
    const confirmDialog = await screen.findByRole("alertdialog")
    const confirmBtn = confirmDialog.querySelector("button:last-of-type") as HTMLButtonElement
    await user.click(confirmBtn)

    await waitFor(() => {
      expect(screen.queryByText("SP-001")).not.toBeInTheDocument()
    })
    expect(adminStore.listSkus().some((s) => s.code === "SP-001")).toBe(false)
    expect(adminStore.listLogs()[0]?.action).toBe("xoá SKU SP-001")
  })

  it("closes Add SKU dialog on Escape and returns focus to trigger button", async () => {
    const user = userEvent.setup()
    renderSkusPage()

    const addBtn = await screen.findByRole("button", { name: "Thêm SKU" })
    await user.click(addBtn)

    expect(await screen.findByRole("dialog")).toBeInTheDocument()
    await user.keyboard("{Escape}")

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
      expect(addBtn).toHaveFocus()
    })
  })

  it("imports valid SKUs from uploaded CSV file and skips invalid rows", async () => {
    const user = userEvent.setup()
    renderSkusPage()

    expect(await screen.findByText("SP-001")).toBeInTheDocument()

    const csvContent = [
      "code,barcode,name,group,volume",
      "SP-101,8938503001014,Sữa Đậu Nành 250ml,Nước tăng lực,250ml",
      "SP-102,8938503001018,Checksum Sai,Nước tăng lực,250ml",
    ].join("\n")

    const fileInput = screen.getByLabelText("Chọn file CSV để import SKU")
    const file = new File([csvContent], "skus.csv", { type: "text/csv" })

    await user.upload(fileInput, file)

    expect(await screen.findByText("Sữa Đậu Nành 250ml")).toBeInTheDocument()
    expect(screen.queryByText("Checksum Sai")).not.toBeInTheDocument()
    expect(adminStore.listLogs()[0]?.action).toBe("import 1 SKU từ CSV")
  })
})
