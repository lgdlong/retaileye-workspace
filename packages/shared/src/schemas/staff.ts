import { z } from "zod"
import { SlotStatusSchema } from "./store-manager"

export const StaffStoreInfoSchema = z.object({
  store: z.string().min(1),
  staff: z.string().min(1),
  planogram: z.string().min(1),
})

export const StaffShelfSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  floor: z.string().min(1),
  counter: z.string().min(1),
})

export const StaffShelfCellSchema = z.object({
  pos: z.string().min(1),
  row: z.number().int().min(0),
  col: z.number().int().min(0),
  sku: z.string().min(1),
  facing: z.string().min(1),
  status: SlotStatusSchema,
  conf: z.number().min(0).max(100),
  skuColor: z.string().min(1),
})

export const StaffShiftStatusSchema = z.enum(["Chưa chụp", "Đang làm", "Đã xong"])
export const StaffShiftActionSchema = z.enum(["capture", "done"])

export const StaffShiftSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).optional(),
  titlePrefix: z.string().min(1).optional(),
  countdown: z.string().min(1).optional(),
  shelves: z.string().min(1),
  progress: z.string().min(1),
  status: StaffShiftStatusSchema,
  urgent: z.boolean(),
  action: StaffShiftActionSchema,
})

export const StaffShiftListSchema = z.object({
  today: z.array(StaffShiftSchema),
  week: z.array(StaffShiftSchema),
})

export const StaffAlertTabSchema = z.enum(["pending", "done"])

export const StaffAlertHistoryEntrySchema = z.object({
  time: z.string().min(1),
  label: z.string().min(1),
  status: SlotStatusSchema,
})

export const StaffAlertSchema = z.object({
  id: z.string().min(1),
  tab: StaffAlertTabSchema,
  shelf: z.string().min(1),
  pos: z.string().min(1),
  row: z.number().int().min(0),
  col: z.number().int().min(0),
  sku: z.string().min(1),
  facing: z.string().min(1),
  status: SlotStatusSchema,
  time: z.string().min(1),
  duration: z.string().min(1),
  pendingApproval: z.boolean(),
  skuColor: z.string().min(1),
  history: z.array(StaffAlertHistoryEntrySchema),
})

export const StaffOpenTaskSchema = z.object({
  shelf: z.string().min(1),
  pos: z.string().min(1),
  sku: z.string().min(1),
  facing: z.string().min(1),
  status: SlotStatusSchema,
  backTo: z.enum(["s3", "s4"]),
})

export const StaffBackroomRequestSchema = z.object({
  sku: z.string().min(1),
  qty: z.number().int().min(1).optional(),
  note: z.string(),
})

export const StaffCaptureSchema = z.object({
  shelf: z.string().min(1),
  photoDataUrl: z.string(),
})

export const StaffNotificationSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
})
