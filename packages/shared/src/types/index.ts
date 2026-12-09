import type { z } from "zod"
import type {
  ApiErrorSchema,
  AuthSessionSchema,
  LoginRequestSchema,
  PaginationMetaSchema,
  UserRoleSchema,
  UserSchema,
} from "../schemas"

export type PaginationMeta = z.infer<typeof PaginationMetaSchema>
export type ApiErrorPayload = z.infer<typeof ApiErrorSchema>
export type UserRole = z.infer<typeof UserRoleSchema>
export type User = z.infer<typeof UserSchema>
export type LoginRequest = z.infer<typeof LoginRequestSchema>
export type AuthSession = z.infer<typeof AuthSessionSchema>
