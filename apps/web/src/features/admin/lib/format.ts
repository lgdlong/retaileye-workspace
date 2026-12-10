import type { QrStatus, ShelfType, StoreStatus, UserRole } from "@retaileye/shared"
import type { BadgeVariant } from "../components/badge"

export const STORE_STATUS_LABELS: Record<StoreStatus, string> = {
  active: "Hoạt động",
  paused: "Tạm dừng",
}

export const STORE_STATUS_BADGE: Record<StoreStatus, BadgeVariant> = {
  active: "success",
  paused: "muted",
}

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  STAFF: "Store Staff",
  STORE_MANAGER: "Store Manager",
  CHAIN_MANAGER: "Chain Manager",
  ADMIN: "System Admin",
}

export const USER_ROLE_BADGE: Record<UserRole, BadgeVariant> = {
  STAFF: "muted",
  STORE_MANAGER: "warning",
  CHAIN_MANAGER: "info",
  ADMIN: "info",
}

export const USER_ROLE_OPTIONS: ReadonlyArray<{
  readonly value: UserRole
  readonly label: string
}> = [
  { value: "STAFF", label: "Store Staff" },
  { value: "STORE_MANAGER", label: "Store Manager" },
  { value: "CHAIN_MANAGER", label: "Chain Manager" },
  { value: "ADMIN", label: "System Admin" },
]

export const SHELF_TYPE_LABELS: Record<ShelfType, string> = {
  chilled: "Mát",
  dry: "Khô",
}

export const QR_STATUS_LABELS: Record<QrStatus, string> = {
  printed: "Đã in",
  pending: "Chưa in",
}

export const QR_STATUS_BADGE: Record<QrStatus, BadgeVariant> = {
  printed: "success",
  pending: "warning",
}

export function matchesSearch(
  fields: ReadonlyArray<string | number | undefined>,
  query: string,
): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return fields.some((field) =>
    String(field ?? "")
      .toLowerCase()
      .includes(q),
  )
}

export function formatAuditTime(date = new Date()): string {
  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const hours = String(date.getHours()).padStart(2, "0")
  const minutes = String(date.getMinutes()).padStart(2, "0")
  return `${day}/${month} ${hours}:${minutes}`
}
