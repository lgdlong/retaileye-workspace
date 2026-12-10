import { describe, expect, test } from "bun:test"
import {
  AuthSessionSchema,
  createApiResponseSchema,
  formatCurrencyVnd,
  LoginRequestSchema,
  UserSchema,
} from "../src"

describe("@retaileye/shared schemas & utils", () => {
  test("validates LoginRequestSchema", () => {
    const valid = LoginRequestSchema.safeParse({
      email: "staff@retaileye.vn",
      password: "secret123",
    })
    expect(valid.success).toBe(true)

    const invalid = LoginRequestSchema.safeParse({
      email: "bad-email",
      password: "123",
    })
    expect(invalid.success).toBe(false)
  })

  test("validates AuthSessionSchema wrapped in ApiResponseSchema", () => {
    const ResponseSchema = createApiResponseSchema(AuthSessionSchema)
    const parsed = ResponseSchema.safeParse({
      success: true,
      data: {
        accessToken: "jwt-token",
        user: {
          id: "usr_01",
          email: "manager@retaileye.vn",
          fullName: "Nguyen Van A",
          role: "STORE_MANAGER",
        },
      },
    })
    expect(parsed.success).toBe(true)
  })

  test("rejects unknown user role", () => {
    const parsed = UserSchema.safeParse({
      id: "usr_01",
      email: "a@b.com",
      fullName: "Test",
      role: "SUPERUSER",
    })
    expect(parsed.success).toBe(false)
  })

  test("formats VND currency", () => {
    expect(formatCurrencyVnd(125000)).toContain("125.000")
  })
})
