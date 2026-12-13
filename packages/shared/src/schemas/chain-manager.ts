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
  // Kết quả AI đọc từ ảnh; khác `status` (trạng thái thật) khi AI đọc sai.
  aiStatus: StoreSlotStatusSchema.optional(),
  facing: z.string(),
  time: z.string(),
  confidence: z.number().int().min(0).max(100),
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
  trust: z.number().nullable(),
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

export const SpotAuditStatusSchema = z.enum(["Mở", "Đã nhận", "Hoàn tất", "Quá hạn"])

export const SpotAuditOverdueReasonSchema = z.enum(["none", "no_accept", "not_completed"])

export const SpotAuditSchema = z.object({
  id: z.string(),
  store: z.string(),
  shelf: z.string(),
  shelves: z.array(z.string()).default([]),
  timeSlot: z.string(),
  deadline: z.string(),
  deadlineIso: z.string().nullable().optional(),
  note: z.string().nullable().optional(),
  status: SpotAuditStatusSchema,
  assignee: z.string().nullable().default(null),
  acceptedAt: z.string().nullable().default(null),
  completedAt: z.string().nullable().default(null),
  overdueReason: SpotAuditOverdueReasonSchema.nullable().default(null),
  capturedShelves: z.array(z.string()).default([]),
  badge: z.enum(["badge-success", "badge-info", "badge-warning", "badge-danger"]),
})

export const RandomConfigSchema = z.object({
  openHour: z.string(),
  closeHour: z.string(),
  peakWindows: z.array(z.string()),
  photosPerWeek: z.number().int(),
  minDuration: z.number().int(),
})

export const CrossCheckVerdictSchema = z.enum(["Chưa chấm", "Khớp", "Lệch"])

export const CrossCheckMismatchReasonSchema = z.enum([
  "Chụp lại màn hình/ảnh in",
  "Đặt bao bì gần giống",
  "Che khuất ô",
  "Dismiss bừa",
  "AI đọc sai",
  "Ảnh mờ/ô không đọc được",
])

export const CrossCheckBatchStatusSchema = z.enum([
  "Mở",
  "Đang chấm",
  "Hoàn tất",
  "Đóng sớm",
  "Quá hạn",
])

export const CrossCheckStoreClaimSchema = z.object({
  action: z.enum(["confirm", "dismiss", "complete"]),
  state: StoreSlotStatusSchema,
  reason: z.string().nullable().default(null),
  by: z.string().nullable().default(null),
  at: z.string().nullable().default(null),
  afterImageUrl: z.string().nullable().default(null),
})

export const CrossCheckItemSchema = z.object({
  id: z.string(),
  batchId: z.string(),
  captureId: z.string(),
  storeId: z.string(),
  storeName: z.string(),
  shelfName: z.string(),
  slotCode: z.string(),
  slotIdx: z.number().int(),
  sku: z.string(),
  aiState: StoreSlotStatusSchema,
  confidence: z.number().int().min(0).max(100),
  photoCells: z.array(StoreSlotStatusSchema),
  beforeImageUrl: z.string().nullable().default(null),
  storeClaim: CrossCheckStoreClaimSchema.nullable().default(null),
  verdict: CrossCheckVerdictSchema,
  mismatchReason: CrossCheckMismatchReasonSchema.nullable().default(null),
  scoredAt: z.string().nullable().default(null),
  isControlItem: z.boolean().default(false),
  expectedVerdict: CrossCheckVerdictSchema.nullable().default(null),
})

export const CrossCheckBatchSchema = z.object({
  id: z.string(),
  periodLabel: z.string(),
  createdBy: z.string(),
  assigneeId: z.string(),
  status: CrossCheckBatchStatusSchema,
  createdAt: z.string(),
  deadlineAt: z.string(),
  completedAt: z.string().nullable().default(null),
  isAnonymous: z.boolean().default(false),
  totalItems: z.number().int(),
  scoredItems: z.number().int(),
})

export const StoreTrustSnapshotSchema = z.object({
  storeId: z.string(),
  sampleSize: z.number().int(),
  matchCount: z.number().int(),
  storeFaultCount: z.number().int(),
  matchRate: z.number().nullable(),
  storeFaultRate: z.number().nullable(),
  trustScore: z.number().nullable(),
})
