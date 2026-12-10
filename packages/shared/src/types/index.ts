import type { z } from "zod"
import type {
  AdminUserSchema,
  ApiErrorSchema,
  AuditLogSchema,
  AuthSessionSchema,
  LoginRequestSchema,
  PaginationMetaSchema,
  QrStatusSchema,
  ShelfSchema,
  ShelfTypeSchema,
  SkuSchema,
  StoreSchema,
  StoreStatusSchema,
  ThresholdsSchema,
  UserRoleSchema,
  UserSchema,
} from "../schemas"

export type PaginationMeta = z.infer<typeof PaginationMetaSchema>
export type ApiErrorPayload = z.infer<typeof ApiErrorSchema>
export type UserRole = z.infer<typeof UserRoleSchema>
export type User = z.infer<typeof UserSchema>
export type LoginRequest = z.infer<typeof LoginRequestSchema>
export type AuthSession = z.infer<typeof AuthSessionSchema>

export type StoreStatus = z.infer<typeof StoreStatusSchema>
export type Store = z.infer<typeof StoreSchema>
export type AdminUser = z.infer<typeof AdminUserSchema>
export type ShelfType = z.infer<typeof ShelfTypeSchema>
export type QrStatus = z.infer<typeof QrStatusSchema>
export type Shelf = z.infer<typeof ShelfSchema>
export type Sku = z.infer<typeof SkuSchema>
export type Thresholds = z.infer<typeof ThresholdsSchema>
export type AuditLog = z.infer<typeof AuditLogSchema>
