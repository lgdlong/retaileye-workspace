import { expect, test } from "@playwright/test"

test("renders dashboard home and navigates to login", async ({ page }) => {
  await page.goto("/")

  await expect(page.getByRole("heading", { name: "RetailEye", exact: true })).toBeVisible()
  await expect(page.getByRole("link", { name: /Store Staff/ })).toHaveAttribute("href", "/staff")
  await page.getByRole("link", { name: "Đăng nhập" }).click()

  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByRole("heading", { name: "Đăng nhập RetailEye" })).toBeVisible()
})
