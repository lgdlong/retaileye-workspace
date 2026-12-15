import type { SlotStatus } from "@retaileye/shared"
import { ArrowLeftRight, Check, Minus, TriangleAlert, X, type LucideIcon } from "lucide-react"

export const STAFF_STATUS_META: Readonly<
  Record<
    SlotStatus,
    { label: string; color: string; bgTint: string; icon: LucideIcon; badgeClass: string }
  >
> = {
  ok: {
    label: "Đủ",
    color: "#4BBF73",
    bgTint: "rgba(75, 191, 115, 0.16)",
    icon: Check,
    badgeClass: "bg-[#4BBF73]/10 text-[#4BBF73] border-[#4BBF73]/20",
  },
  low: {
    label: "Sắp hết",
    color: "#CC8B37",
    bgTint: "rgba(204, 139, 55, 0.18)",
    icon: TriangleAlert,
    badgeClass: "bg-[#CC8B37]/10 text-[#CC8B37] border-[#CC8B37]/20",
  },
  empty: {
    label: "Trống",
    color: "#D9534F",
    bgTint: "rgba(217, 83, 79, 0.20)",
    icon: X,
    badgeClass: "bg-[#D9534F]/10 text-[#E69490] border-[#D9534F]/20",
  },
  wrong: {
    label: "Sai SKU",
    color: "#1F9BCF",
    bgTint: "rgba(31, 155, 207, 0.18)",
    icon: ArrowLeftRight,
    badgeClass: "bg-[#1F9BCF]/10 text-[#88B5E3] border-[#1F9BCF]/20",
  },
  unchecked: {
    label: "Chưa đọc",
    color: "#7F838E",
    bgTint: "rgba(127, 131, 142, 0.18)",
    icon: Minus,
    badgeClass: "bg-[#7F838E]/10 text-[#94989B] border-[#7F838E]/20",
  },
}

export const BACKROOM_PRESET_QUANTITIES = [6, 12, 24, 48] as const

export const STAFF_UI = {
  defaultShelfId: "Kệ 3",
  backroomDefaultQty: 12,
  cameraFallbackHint: "Không mở được camera — đang dùng khung mô phỏng",
  desktopGuard: {
    title: "Chưa hỗ trợ màn hình máy tính",
    description: "Vui lòng mở bằng điện thoại để dùng RetailEye Store Staff.",
    continueLabel: "Vẫn xem tiếp (bản xem trước)",
  },
  toasts: {
    shiftDone: "Ca này đã hoàn thành chụp kiểm tra",
    backroomSubmitted: "Đã ghi nhận, chờ quản lý",
    backroomFailed: "Gửi báo hết kho thất bại, thử lại",
    logoutDemo: "Phiên làm việc vẫn giữ để demo",
    qrRecognized: (shelfId: string) => `Đã nhận diện mã QR: ${shelfId}`,
  },
} as const
