import { z } from "zod"

export const UserRoleSchema = z.enum(["ADMIN", "CHAIN_MANAGER", "STORE_MANAGER", "STAFF"])

export const UserSchema = z.object({
  id: z.string().min(1),
  email: z.string().email("Email không hợp lệ"),
  fullName: z.string().min(1, "Họ tên không được để trống"),
  role: UserRoleSchema,
  storeId: z.string().optional(),
  avatarUrl: z.string().url().optional(),
})

export const LoginRequestSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
})

export const AuthSessionSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1).optional(),
  expiresAt: z.string().datetime().optional(),
  user: UserSchema,
})
