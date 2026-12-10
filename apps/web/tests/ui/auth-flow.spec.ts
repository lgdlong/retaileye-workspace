import { expect, test } from "@playwright/test"

const slowMoMs = Number(process.env.PW_SLOW_MO ?? 0)

test.use({
  launchOptions: {
    slowMo: Number.isFinite(slowMoMs) ? slowMoMs : 0,
  },
})

test.describe("Auth flow", () => {
  test("navigates from dashboard to login and validates invalid email", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("heading", { name: "RetailEye", exact: true })).toBeVisible()
    await expect(page.getByRole("link", { name: /Store Staff/ })).toHaveAttribute("href", "/staff")

    await page.getByRole("link", { name: "Đăng nhập" }).click()
    await expect(page).toHaveURL(/\/login$/)

    await page.getByLabel("Email").fill("khong-hop-le")
    await page.getByLabel("Mật khẩu").fill("123456")
    await page.getByRole("button", { name: "Đăng nhập" }).click()

    await expect(page.getByRole("alert")).toContainText("Email không hợp lệ")
  })

  test("submits valid credentials with mocked API and stores access token", async ({ page }) => {
    await page.route("**/api/v1/auth/login", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          accessToken: "demo-access-token",
          user: {
            id: "usr-1",
            email: "manager@retaileye.vn",
            fullName: "Nguyễn Quản Lý",
            role: "STORE_MANAGER",
          },
        }),
      })
    })

    await page.goto("/login")
    await page.getByLabel("Email").fill("manager@retaileye.vn")
    await page.getByLabel("Mật khẩu").fill("123456")
    await page.getByRole("button", { name: "Đăng nhập" }).click()

    await expect
      .poll(() => page.evaluate(() => window.localStorage.getItem("retaileye_access_token")))
      .toBe("demo-access-token")
  })
})
