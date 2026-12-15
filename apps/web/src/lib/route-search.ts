// Search-param schemas cho route. Nằm ngoài features để route file không phải
// import barrel của feature — import đó kéo toàn bộ component của mọi role vào
// bundle khởi động (TanStack Router đã tách `component` thành chunk riêng).
import { type ChainScope, UserRoleSchema } from "@retaileye/shared"
import { z } from "zod"

/* ------------------------------- staff ---------------------------------- */

export const staffCaptureSearchSchema = z.object({
  shelf: z.string().optional().catch(undefined),
  mode: z.enum(["qr", "camera"]).optional().catch(undefined),
  free: z.boolean().optional().catch(undefined),
  taskId: z.string().optional().catch(undefined),
  shiftId: z.string().optional().catch(undefined),
})

export const staffAnalysisSearchSchema = z.object({
  shelf: z.string().optional().catch(undefined),
  taskId: z.string().optional().catch(undefined),
  shiftId: z.string().optional().catch(undefined),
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
  shiftId: z.string().optional().catch(undefined),
  taskId: z.string().optional().catch(undefined),
  // Router JSON-parse query values nên JSON queue có thể đến dưới dạng array.
  queue: z
    .preprocess(
      (value) => (Array.isArray(value) ? JSON.stringify(value) : value),
      z.string().optional(),
    )
    .catch(undefined),
  back: z.enum(["s3", "s4"]).optional().catch(undefined),
  idx: z.coerce.number().int().min(0).optional().catch(undefined),
  // Giữ tab/chip/từ khoá + alert đang xem của S4 để back từ S5 về đúng trạng thái mock.
  view: z.enum(["pending", "done"]).optional().catch(undefined),
  filter: z.enum(["all", "empty", "wrong", "pending_approval"]).optional().catch(undefined),
  q: z.string().optional().catch(undefined),
  alert: z.string().optional().catch(undefined),
  // Bộ nút "Mô phỏng:" chỉ hiện khi mở ?demo=1, tránh rò scaffolding vào buổi demo.
  // Router JSON-parse value trong query: `?demo=1` có thể đến dưới dạng number 1.
  demo: z
    .union([z.literal(1), z.literal("1"), z.literal(true)])
    .optional()
    .catch(undefined),
})

export const staffRefillRunSearchSchema = z.object({
  shiftId: z.string().optional().catch(undefined),
  taskId: z.string().optional().catch(undefined),
  view: z.enum(["pick", "shelf"]).optional().catch(undefined),
})

export type StaffCaptureSearch = z.infer<typeof staffCaptureSearchSchema>
export type StaffAnalysisSearch = z.infer<typeof staffAnalysisSearchSchema>
export type StaffAlertsSearch = z.infer<typeof staffAlertsSearchSchema>
export type StaffTasksSearch = z.infer<typeof staffTasksSearchSchema>
export type StaffRefillRunSearch = z.infer<typeof staffRefillRunSearchSchema>

/* ------------------------------- admin ---------------------------------- */

export const adminSearchSchema = z.object({
  q: z.string().optional().catch(undefined),
})

export const usersSearchSchema = z.object({
  q: z.string().optional().catch(undefined),
  role: UserRoleSchema.optional().catch(undefined),
})

export type AdminSearch = z.infer<typeof adminSearchSchema>
export type UsersSearch = z.infer<typeof usersSearchSchema>

/* ---------------------------- store-manager ------------------------------ */

export const managerAlertsSearchSchema = z.object({
  q: z.string().optional().catch(undefined),
})

export type ManagerAlertsSearch = z.infer<typeof managerAlertsSearchSchema>

/* ---------------------------- chain-manager ------------------------------ */

export interface ChainSearchParams {
  q?: string
  scope?: ChainScope
  store?: string
  tab?: "send" | "config"
}

const VALID_SCOPES: Record<string, true> = {
  all: true,
  "ck-q1": true,
  "ck-q3": true,
  "ck-td": true,
}
const VALID_STORES: Record<string, true> = { "ck-q1": true, "ck-q3": true, "ck-td": true }

export function validateChainSearch(search: Record<string, unknown>): ChainSearchParams {
  const q = typeof search.q === "string" && search.q.length > 0 ? search.q : undefined
  const scope =
    typeof search.scope === "string" && Object.hasOwn(VALID_SCOPES, search.scope)
      ? (search.scope as ChainScope)
      : undefined
  const store =
    typeof search.store === "string" && Object.hasOwn(VALID_STORES, search.store)
      ? search.store
      : undefined
  const tab = search.tab === "send" || search.tab === "config" ? search.tab : undefined

  return { q, scope, store, tab }
}
