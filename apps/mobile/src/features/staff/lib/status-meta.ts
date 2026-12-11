import type { SlotStatus } from "@retaileye/shared"
import {
  ArrowLeftRight,
  Check,
  Minus,
  TriangleAlert,
  X,
  type LucideIcon,
} from "lucide-react-native"

export interface SlotStatusVisual {
  label: string
  color: string
  bgTint: string
  Icon: LucideIcon
}

export const SLOT_STATUS_VISUAL: Record<SlotStatus, SlotStatusVisual> = {
  ok: {
    label: "Đủ",
    color: "#4BBF73",
    bgTint: "rgba(75, 191, 115, 0.16)",
    Icon: Check,
  },
  low: {
    label: "Sắp hết",
    color: "#CC8B37",
    bgTint: "rgba(204, 139, 55, 0.18)",
    Icon: TriangleAlert,
  },
  empty: {
    label: "Trống",
    color: "#D9534F",
    bgTint: "rgba(217, 83, 79, 0.20)",
    Icon: X,
  },
  wrong: {
    label: "Sai SKU",
    color: "#1F9BCF",
    bgTint: "rgba(31, 155, 207, 0.18)",
    Icon: ArrowLeftRight,
  },
  unchecked: {
    label: "Chưa đọc",
    color: "#7F838E",
    bgTint: "rgba(127, 131, 142, 0.18)",
    Icon: Minus,
  },
}

export const BACKROOM_PRESET_QUANTITIES = [6, 12, 24, 48] as const
