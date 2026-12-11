import type { SlotStatus } from "@retaileye/shared"

export interface SlotStatusVisual {
  label: string
  color: string
  bgTint: string
  symbol: string
}

export const SLOT_STATUS_VISUAL: Record<SlotStatus, SlotStatusVisual> = {
  ok: {
    label: "Đủ hàng",
    color: "#4BBF73",
    bgTint: "rgba(75, 191, 115, 0.16)",
    symbol: "✓",
  },
  low: {
    label: "Sắp hết",
    color: "#CC8B37",
    bgTint: "rgba(204, 139, 55, 0.18)",
    symbol: "!",
  },
  empty: {
    label: "Trống",
    color: "#D9534F",
    bgTint: "rgba(217, 83, 79, 0.20)",
    symbol: "×",
  },
  wrong: {
    label: "Sai SKU",
    color: "#1F9BCF",
    bgTint: "rgba(31, 155, 207, 0.18)",
    symbol: "?",
  },
  unchecked: {
    label: "Chưa đọc",
    color: "#7F838E",
    bgTint: "rgba(127, 131, 142, 0.18)",
    symbol: "—",
  },
}

export const BACKROOM_PRESET_QUANTITIES = [6, 12, 24, 48] as const
