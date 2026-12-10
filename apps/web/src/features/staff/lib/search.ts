import { z } from "zod"

export const staffCaptureSearchSchema = z.object({
  shelf: z.string().optional().catch(undefined),
  mode: z.enum(["qr", "camera"]).optional().catch(undefined),
  free: z.boolean().optional().catch(undefined),
})

export const staffAnalysisSearchSchema = z.object({
  shelf: z.string().optional().catch(undefined),
})

export const staffAlertsSearchSchema = z.object({
  // tên `view` không phải `tab`: chain-manager đã dùng `tab` với giá trị khác,
  // trùng tên làm union search của router xung đột.
  view: z.enum(["pending", "done"]).optional().catch(undefined),
  filter: z.enum(["all", "empty", "wrong", "pending_approval"]).optional().catch(undefined),
  q: z.string().optional().catch(undefined),
  alert: z.string().optional().catch(undefined),
})

export const staffTasksSearchSchema = z.object({
  shelf: z.string().optional().catch(undefined),
  queue: z.string().optional().catch(undefined),
  back: z.enum(["s3", "s4"]).optional().catch(undefined),
  idx: z.coerce.number().int().min(0).optional().catch(undefined),
  // Giữ tab/chip/từ khoá của S4 để back từ S5 về đúng trạng thái mock.
  view: z.enum(["pending", "done"]).optional().catch(undefined),
  filter: z.enum(["all", "empty", "wrong", "pending_approval"]).optional().catch(undefined),
  q: z.string().optional().catch(undefined),
  alert: z.string().optional().catch(undefined),
})

export type StaffCaptureSearch = z.infer<typeof staffCaptureSearchSchema>
export type StaffAnalysisSearch = z.infer<typeof staffAnalysisSearchSchema>
export type StaffAlertsSearch = z.infer<typeof staffAlertsSearchSchema>
export type StaffTasksSearch = z.infer<typeof staffTasksSearchSchema>
