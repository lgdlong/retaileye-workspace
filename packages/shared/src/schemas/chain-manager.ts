import { z } from "zod"

export const ChainScopeSchema = z.enum(["all", "ck-q1", "ck-q3", "ck-td"])

export const ChainTargetsSchema = z.object({
  osa: z.number(),
  coverage: z.number(),
  dismissal: z.number(),
  missedPerWeek: z.number(),
})

export const StoreSlotStatusSchema = z.enum(["ok", "low", "empty", "wrong", "unchecked"])

export const StoreSlotSchema = z.object({
  code: z.string(),
  sku: z.string(),
  status: StoreSlotStatusSchema,
  facing: z.string(),
  time: z.string(),
})

export const StoreShelfSchema = z.object({
  name: z.string(),
  type: z.string(),
  osa: z.number(),
  coverage: z.number(),
  errorSlots: z.number().int(),
  lastPhoto: z.string(),
  slots: z.array(StoreSlotSchema),
})

export const ChainStoreSchema = z.object({
  id: z.string(),
  name: z.string(),
  osa: z.number(),
  coverage: z.number(),
  missed: z.number().int(),
  dismissal: z.number(),
  dismissCount: z.string(),
  dismissReason: z.string(),
  trust: z.number(),
  shelves: z.array(StoreShelfSchema),
})

export const Osa4WeekPointSchema = z.object({
  label: z.string(),
  val: z.number(),
  current: z.boolean().optional(),
})

export const TopSkuSchema = z.object({
  skuCode: z.string(),
  name: z.string(),
  count: z.number().int(),
  storesAffected: z.string(),
  shelves: z.string(),
})

export const RecurringZoneSchema = z.object({
  zone: z.string(),
  sku: z.string(),
  total: z.number().int(),
  breakdown: z.string(),
})

export const HeatCellSchema = z.object({
  code: z.string(),
  count: z.number().int(),
  level: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
})

export const SpotAuditStatusSchema = z.enum(["Mới gửi", "Đã chụp", "Đang chờ"])

export const SpotAuditSchema = z.object({
  id: z.string(),
  store: z.string(),
  shelf: z.string(),
  timeSlot: z.string(),
  deadline: z.string(),
  status: SpotAuditStatusSchema,
  badge: z.enum(["badge-success", "badge-info", "badge-warning", "badge-danger"]),
})

export const RandomConfigSchema = z.object({
  openHour: z.string(),
  closeHour: z.string(),
  peakWindows: z.array(z.string()),
  photosPerWeek: z.number().int(),
  minDuration: z.number().int(),
})

export const CrossCheckVerdictSchema = z.enum(["Khớp", "Lệch"])

export const CrossCheckThumbCellSchema = z.enum(["ok", "warn", "err"])

export const CrossCheckPhotoSchema = z.object({
  id: z.string(),
  store: z.string(),
  slot: z.string(),
  sku: z.string(),
  aiState: z.string(),
  verdict: CrossCheckVerdictSchema,
  thumbPattern: z.array(CrossCheckThumbCellSchema),
})

export const CrossCheckSummarySchema = z.object({
  total: z.number().int(),
  mismatch: z.number().int(),
  match: z.number().int(),
})
