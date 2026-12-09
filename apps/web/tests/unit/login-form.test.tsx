import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"
import { LoginForm } from "@/features/auth"

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)
}

describe("LoginForm", () => {
  it("shows Zod validation message when submitted with invalid email", async () => {
    const user = userEvent.setup()
    renderWithQuery(<LoginForm />)

    await user.type(screen.getByLabelText("Email"), "not-an-email")
    await user.type(screen.getByLabelText("Mật khẩu"), "123456")
    await user.click(screen.getByRole("button", { name: "Đăng nhập" }))

    expect(await screen.findByRole("alert")).toHaveTextContent("Email không hợp lệ")
  })
})
