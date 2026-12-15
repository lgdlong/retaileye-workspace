import type { z } from "zod"
import type {
  AdminUserSchema,
  AlertResolutionStatusSchema,
  AlertReviewStatusSchema,
  AlertSchema,
  AlertTypeSchema,
  ApiErrorSchema,
  AuditLogSchema,
  AuthSessionSchema,
  EmployeeSummarySchema,
  LoginRequestSchema,
  ManagerAlertUpdateSchema,
  OsaDayPointSchema,
  PaginationMetaSchema,
  PlanogramCellSchema,
  QrStatusSchema,
  RepeatErrorSchema,
  RestockRequestSchema,
  RestockStatusSchema,
  ScheduleSchema,
  ShelfSchema,
  ShelfSlotSchema,
  ShelfSummarySchema,
  ShelfTypeSchema,
  ShiftSchema,
  ShiftStatusSchema,
  SkuSchema,
  SlotStatusSchema,
  StoreSchema,
  StoreStatusSchema,
  TaskPrioritySchema,
  TaskSchema,
  TaskStatusSchema,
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

export type EmployeeSummary = z.infer<typeof EmployeeSummarySchema>
export type ShelfSummary = z.infer<typeof ShelfSummarySchema>
export type OsaDayPoint = z.infer<typeof OsaDayPointSchema>
export type SlotStatus = z.infer<typeof SlotStatusSchema>
export type ShelfSlot = z.infer<typeof ShelfSlotSchema>
export type AlertType = z.infer<typeof AlertTypeSchema>
export type AlertReviewStatus = z.infer<typeof AlertReviewStatusSchema>
export type AlertResolutionStatus = z.infer<typeof AlertResolutionStatusSchema>
export type Alert = z.infer<typeof AlertSchema>
export type ManagerAlertUpdate = z.infer<typeof ManagerAlertUpdateSchema>
export type RepeatError = z.infer<typeof RepeatErrorSchema>
export type ShiftStatus = z.infer<typeof ShiftStatusSchema>
export type Shift = z.infer<typeof ShiftSchema>
export type TaskPriority = z.infer<typeof TaskPrioritySchema>
export type TaskStatus = z.infer<typeof TaskStatusSchema>
export type Task = z.infer<typeof TaskSchema>
export type RestockStatus = z.infer<typeof RestockStatusSchema>
export type RestockRequest = z.infer<typeof RestockRequestSchema>
export type PlanogramCell = z.infer<typeof PlanogramCellSchema>
export type Schedule = z.infer<typeof ScheduleSchema>

export * from "./chain-manager"
export * from "./staff"
