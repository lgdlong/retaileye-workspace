import { z } from "zod"

export const EmployeeSummarySchema = z.object({
  name: z.string().min(1),
  shift: z.string().min(1),
})

export const ShelfSummarySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: z.string().min(1),
  captured: z.string().min(1),
  osa: z.number().min(0).max(100),
  alerts: z.number().int().min(0),
})

export const OsaDayPointSchema = z.object({
  day: z.string().min(1),
  val: z.number().min(0).max(100),
})

export const SlotStatusSchema = z.enum(["ok", "low", "empty", "wrong", "unchecked"])

export const ShelfSlotSchema = z.object({
  code: z.string().min(1),
  sku: z.string().min(1),
  status: SlotStatusSchema,
  facing: z.string().min(1),
  errors7d: z.number().int().min(0),
})

export const AlertTypeSchema = z.enum(["Trống", "Sắp hết", "Sai SKU"])
export const AlertReviewStatusSchema = z.enum([
  "auto_confirmed",
  "pending_review",
  "confirmed",
  "dismissed",
])
export const AlertResolutionStatusSchema = z.enum([
  "Mở",
  "Đã châm",
  "hệ thống nhận diện sai",
  "Hết kho",
  "Bỏ qua",
  "Lật lại",
])

export const ManagerAlertUpdateSchema = z
  .object({
    type: AlertTypeSchema,
    resolutionStatus: AlertResolutionStatusSchema,
    reason: z.string().trim().optional(),
  })
  .refine(
    (value) =>
      !["hệ thống nhận diện sai", "Bỏ qua", "Lật lại"].includes(value.resolutionStatus) ||
      Boolean(value.reason),
    { message: "Vui lòng nhập lý do", path: ["reason"] },
  )

export const AlertSchema = z.object({
  id: z.string().min(1),
  shelf: z.string().min(1),
  slot: z.string().min(1),
  slotIdx: z.number().int().min(0).max(11),
  sku: z.string().min(1),
  type: AlertTypeSchema,
  reviewStatus: AlertReviewStatusSchema.optional(),
  resolutionStatus: AlertResolutionStatusSchema.default("Mở"),
  resolvedBy: z.string().nullable().optional(),
  resolvedAt: z.string().nullable().optional(),
  resolutionReason: z.string().nullable().optional(),
  sourceCaptureId: z.string().nullable().optional(),
  afterCaptureId: z.string().nullable().optional(),
  afterCapturePassed: z.boolean().nullable().optional(),
  confidence: z.number().min(0).max(100),
  facing: z.string().min(1),
  time: z.string().min(1),
  note: z.string(),
})

export const RepeatErrorSchema = z.object({
  shelf: z.string().min(1),
  slot: z.string().min(1),
  sku: z.string().min(1),
  count: z.number().int().min(0),
  hours: z.string().min(1),
})

export const ShiftStatusSchema = z.enum(["Đã xong", "Đang làm", "Không chụp"])

export const ShiftSchema = z.object({
  id: z.string().min(1),
  employee: z.string().min(1),
  shiftName: z.string().min(1),
  time: z.string().min(1),
  shelf: z.string().min(1),
  status: ShiftStatusSchema,
  slots: z.string().min(1),
  missed: z.boolean(),
})

export const TaskPrioritySchema = z.enum(["Bình thường", "Gấp"])
export const TaskStatusSchema = z.enum(["Đang mở", "Hoàn thành"])

export const TaskSchema = z.object({
  id: z.string().min(1),
  target: z.string().min(1),
  employee: z.string().min(1),
  deadline: z.string().min(1),
  priority: TaskPrioritySchema,
  status: TaskStatusSchema,
  note: z.string().optional(),
  alertId: z.string().optional(),
  shelf: z.string().optional(),
  slot: z.string().optional(),
})

export const RestockStatusSchema = z.enum(["Chờ gửi", "Đã ghi nhận"])

export const RestockRequestSchema = z.object({
  skuCode: z.string().min(1),
  name: z.string().min(1),
  stock: z.string().min(1),
  suggest: z.string().min(1),
  reason: z.string().min(1),
  status: RestockStatusSchema,
  source: z.string().min(1),
})

export const PlanogramCellSchema = z.object({
  code: z.string().min(1),
  sku: z.string().min(1),
  min: z.number().int().min(1).max(12),
  cap: z.number().int().min(1).max(20),
})

export const ScheduleSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  freq: z.string().min(1),
  shelf: z.string().min(1),
  start: z.string().min(1),
  duration: z.number().int().min(15).max(180),
  employee: z.string().min(1),
  status: z.string().min(1),
})
