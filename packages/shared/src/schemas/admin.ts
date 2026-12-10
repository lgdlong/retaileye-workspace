import { z } from "zod"
import { UserRoleSchema } from "./auth"

export const StoreStatusSchema = z.enum(["active", "paused"])
export const StoreSchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  address: z.string().min(1),
  shelvesCount: z.number().int().min(0),
  status: StoreStatusSchema,
})

export const AdminUserSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  role: UserRoleSchema,
  store: z.string().min(1),
  status: StoreStatusSchema,
})

export const ShelfTypeSchema = z.enum(["chilled", "dry"])
export const QrStatusSchema = z.enum(["printed", "pending"])
export const ShelfSchema = z.object({
  code: z.string().min(1),
  store: z.string().min(1),
  type: ShelfTypeSchema,
  slots: z.number().int().min(1).max(200),
  qrStatus: QrStatusSchema,
})

export const SkuSchema = z.object({
  code: z.string().regex(/^SP-\d{3,}$/),
  barcode: z.string().regex(/^\d{8}$|^\d{12,14}$/),
  name: z.string().min(1),
  group: z.string().min(1),
  volume: z.string().min(1),
  hasPhoto: z.boolean(),
  abbr: z.string().min(1).max(3),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
})

export const ThresholdsSchema = z.object({
  minFacings: z.number().int().min(1).max(20),
  minConfidence: z.number().int().min(50).max(99),
  maxDismissal: z.number().int().min(1).max(50),
  targetCoverage: z.number().int().min(50).max(100),
})

export const AuditLogSchema = z.object({
  time: z.string().min(1),
  actor: z.string().min(1),
  action: z.string().min(1),
})
