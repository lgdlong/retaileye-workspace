import type { z } from "zod"
import type {
  StaffAlertHistoryEntrySchema,
  StaffAlertSchema,
  StaffAlertTabSchema,
  StaffBackroomRequestSchema,
  StaffCaptureSchema,
  StaffNotificationSchema,
  StaffOpenTaskSchema,
  StaffShelfCellSchema,
  StaffShelfSchema,
  StaffShiftActionSchema,
  StaffShiftListSchema,
  StaffShiftSchema,
  StaffShiftStatusSchema,
  StaffStoreInfoSchema,
} from "../schemas/staff"

export type StaffStoreInfo = z.infer<typeof StaffStoreInfoSchema>
export type StaffShelf = z.infer<typeof StaffShelfSchema>
export type StaffShelfCell = z.infer<typeof StaffShelfCellSchema>
export type StaffShiftStatus = z.infer<typeof StaffShiftStatusSchema>
export type StaffShiftAction = z.infer<typeof StaffShiftActionSchema>
export type StaffShift = z.infer<typeof StaffShiftSchema>
export type StaffShiftList = z.infer<typeof StaffShiftListSchema>
export type StaffAlertTab = z.infer<typeof StaffAlertTabSchema>
export type StaffAlertHistoryEntry = z.infer<typeof StaffAlertHistoryEntrySchema>
export type StaffAlert = z.infer<typeof StaffAlertSchema>
export type StaffOpenTask = z.infer<typeof StaffOpenTaskSchema>
export type StaffBackroomRequest = z.infer<typeof StaffBackroomRequestSchema>
export type StaffCapture = z.infer<typeof StaffCaptureSchema>
export type StaffNotification = z.infer<typeof StaffNotificationSchema>
