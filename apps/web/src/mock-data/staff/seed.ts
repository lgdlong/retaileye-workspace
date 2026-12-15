import type {
  SlotStatus,
  SpotAudit,
  StaffAlert,
  StaffNotification,
  StaffShelf,
  StaffShelfCell,
  StaffShiftList,
  StaffStoreInfo,
} from "@retaileye/shared"

export const STAFF_STORE: StaffStoreInfo = {
  store: "Circle K Q1",
  staff: "Nguyễn Văn A",
  planogram: "v3 (12/03)",
}

export const STAFF_SHELVES: readonly StaffShelf[] = [
  { id: "Kệ 1", label: "Kệ 1 (mát)", floor: "Tầng 1", counter: "Kệ 1/3 trong ca" },
  { id: "Kệ 2", label: "Kệ 2 (khô)", floor: "Tầng 1", counter: "Kệ 2/3 trong ca" },
  { id: "Kệ 3", label: "Kệ 3 (mát)", floor: "Tầng 2", counter: "Kệ 2/3 trong ca" },
  { id: "Kệ 4", label: "Kệ 4 (khô)", floor: "Tầng 1", counter: "Kệ 1/1 trong ca" },
]

// Exact 3x4 grid for Kệ 3 (left->right, top->bottom)
export const STAFF_BASE_CELLS: readonly StaffShelfCell[] = [
  {
    pos: "H1·C1",
    row: 0,
    col: 0,
    sku: "Sting 330ml",
    facing: "4/4",
    status: "ok",
    conf: 96,
    skuColor: "#D9534F",
  },
  {
    pos: "H1·C2",
    row: 0,
    col: 1,
    sku: "Sting 330ml",
    facing: "4/4",
    status: "ok",
    conf: 94,
    skuColor: "#D9534F",
  },
  {
    pos: "H1·C3",
    row: 0,
    col: 2,
    sku: "Revive",
    facing: "1/4",
    status: "low",
    conf: 81,
    skuColor: "#1F9BCF",
  },
  {
    pos: "H1·C4",
    row: 0,
    col: 3,
    sku: "Revive",
    facing: "4/4",
    status: "ok",
    conf: 92,
    skuColor: "#1F9BCF",
  },
  {
    pos: "H2·C1",
    row: 1,
    col: 0,
    sku: "Aquafina 500ml",
    facing: "4/4",
    status: "ok",
    conf: 95,
    skuColor: "#3F80EA",
  },
  {
    pos: "H2·C2",
    row: 1,
    col: 1,
    sku: "Sting 330ml",
    facing: "0/4",
    status: "empty",
    conf: 72,
    skuColor: "#D9534F",
  },
  {
    pos: "H2·C3",
    row: 1,
    col: 2,
    sku: "Aquafina 500ml",
    facing: "4/4",
    status: "ok",
    conf: 91,
    skuColor: "#3F80EA",
  },
  {
    pos: "H2·C4",
    row: 1,
    col: 3,
    sku: "Number 1",
    facing: "6/6",
    status: "ok",
    conf: 90,
    skuColor: "#CC8B37",
  },
  {
    pos: "H3·C1",
    row: 2,
    col: 0,
    sku: "Number 1",
    facing: "3/6",
    status: "wrong",
    conf: 68,
    skuColor: "#CC8B37",
  },
  {
    pos: "H3·C2",
    row: 2,
    col: 1,
    sku: "Number 1",
    facing: "0/6",
    status: "empty",
    conf: 76,
    skuColor: "#CC8B37",
  },
  {
    pos: "H3·C3",
    row: 2,
    col: 2,
    sku: "Revive",
    facing: "—",
    status: "unchecked",
    conf: 41,
    skuColor: "#1F9BCF",
  },
  {
    pos: "H3·C4",
    row: 2,
    col: 3,
    sku: "Aquafina 500ml",
    facing: "—",
    status: "unchecked",
    conf: 38,
    skuColor: "#3F80EA",
  },
]

export type StaffCellVariant =
  | SlotStatus
  | {
      status: SlotStatus
      sku?: string
      skuColor?: string
    }

// Mỗi kệ có planogram riêng: cùng lưới 3x4, chỉ khai báo ô lệch so với lưới gốc (Kệ 3).
export const STAFF_PLANOGRAM_VARIANTS: Readonly<
  Record<string, Readonly<Record<string, StaffCellVariant>>>
> = {
  // Kệ 1: sạch, chỉ còn 1 ô sai SKU (H1·C1 = Aquafina, khớp alert a4 đã châm)
  "Kệ 1": {
    "H1·C1": { status: "ok", sku: "Aquafina 500ml", skuColor: "#3F80EA" },
    "H2·C2": "ok",
    "H3·C2": "ok",
    "H3·C3": "ok",
    "H3·C4": "ok",
  },
  // Kệ 2: không còn ô lỗi, chỉ 1 ô sắp hết (Revive)
  "Kệ 2": {
    "H1·C2": { status: "low", sku: "Revive", skuColor: "#1F9BCF" },
    "H2·C2": "ok",
    "H3·C1": "ok",
    "H3·C2": "ok",
    "H3·C3": "ok",
    "H3·C4": "ok",
  },
  // Kệ 4: đã châm xong, không còn ô lỗi nhưng AI còn 2 ô chưa đọc
  "Kệ 4": {
    "H2·C2": "ok",
    "H3·C1": "ok",
    "H3·C2": "ok",
  },
}

export const STAFF_SHIFTS: StaffShiftList = {
  today: [
    {
      id: "shift-1",
      title: "Ca định kỳ · 08:00–10:00",
      shelves: "Kệ 1, 2, 3",
      progress: "0/3 kệ chụp",
      status: "Chưa chụp",
      urgent: false,
      action: "capture",
    },
    {
      id: "shift-2",
      titlePrefix: "Đột xuất · ",
      countdown: "còn 2g15p",
      shelves: "Kệ 4",
      progress: "0/1 kệ chụp",
      status: "Chưa chụp",
      urgent: true,
      action: "capture",
    },
    {
      id: "shift-3",
      title: "Ca định kỳ · 14:00–16:00",
      shelves: "Kệ 1, 2",
      progress: "2/2 kệ chụp",
      status: "Đã xong",
      urgent: false,
      action: "done",
    },
  ],
  week: [
    {
      id: "week-1",
      title: "Thứ 3 · Ca sáng 08:00–10:00",
      shelves: "Kệ 1, 2, 3",
      progress: "3/3 kệ chụp",
      status: "Đã xong",
      urgent: false,
      action: "done",
    },
    {
      id: "week-2",
      title: "Thứ 4 · Kiểm tra Planogram v3",
      shelves: "Kệ 3",
      progress: "1/1 kệ chụp",
      status: "Đã xong",
      urgent: false,
      action: "done",
    },
  ],
}

export const STAFF_ALERTS: readonly StaffAlert[] = [
  {
    id: "a1",
    tab: "pending",
    shelf: "Kệ 3",
    pos: "H2·C2",
    row: 1,
    col: 1,
    sku: "Sting 330ml",
    facing: "0/4",
    status: "empty",
    time: "09:12",
    duration: "Mất hàng từ 09:12 · 2 giờ",
    pendingApproval: true,
    skuColor: "#D9534F",
    history: [
      { time: "09:12", label: "Trống", status: "empty" },
      { time: "08:40", label: "Đủ", status: "ok" },
    ],
  },
  {
    id: "a2",
    tab: "pending",
    shelf: "Kệ 1",
    pos: "H3·C1",
    row: 2,
    col: 0,
    sku: "Number 1",
    facing: "3/6",
    status: "wrong",
    time: "08:55",
    duration: "Phát hiện sai SKU từ 08:55",
    pendingApproval: false,
    skuColor: "#CC8B37",
    history: [
      { time: "08:55", label: "Sai SKU", status: "wrong" },
      { time: "07:30", label: "Đủ", status: "ok" },
    ],
  },
  {
    id: "a3",
    tab: "pending",
    shelf: "Kệ 2",
    pos: "H1·C2",
    row: 0,
    col: 1,
    sku: "Revive",
    facing: "1/4",
    status: "low",
    time: "08:40",
    duration: "Sắp hết từ 08:40",
    pendingApproval: false,
    skuColor: "#1F9BCF",
    history: [
      { time: "08:40", label: "Sắp hết", status: "low" },
      { time: "07:00", label: "Đủ", status: "ok" },
    ],
  },
  {
    id: "a4",
    tab: "done",
    shelf: "Kệ 1",
    pos: "H1·C1",
    row: 0,
    col: 0,
    sku: "Aquafina 500ml",
    facing: "4/4",
    status: "ok",
    time: "07:50",
    duration: "Đã châm xong lúc 07:50",
    pendingApproval: false,
    skuColor: "#3F80EA",
    history: [
      { time: "07:50", label: "Đủ", status: "ok" },
      { time: "07:15", label: "Trống", status: "empty" },
    ],
  },
]

export const STAFF_NOTIFICATIONS: readonly StaffNotification[] = [
  {
    id: "n1",
    title: "Ca đột xuất mới: Kệ 4",
    subtitle: "Hạn hoàn thành còn 2g15p",
  },
  {
    id: "n2",
    title: "Planogram Kệ 3 đã cập nhật v3 (12/03)",
    subtitle: "Áp dụng từ ca sáng hôm nay",
  },
]

export function createStaffSpotAudits(nowMs: number = Date.now()): SpotAudit[] {
  return [
    {
      id: "sa-mobile-1",
      store: "Circle K Q1",
      shelf: "Kệ 1 (mát), Kệ 2 (khô)",
      shelves: ["Kệ 1 (mát)", "Kệ 2 (khô)"],
      timeSlot: "14:00–16:00",
      deadline: "12/03 16:00",
      deadlineIso: new Date(nowMs + 90 * 60 * 1000).toISOString(),
      note: "Kiểm tra đột xuất đầu ca chiều",
      status: "Mở",
      assignee: null,
      acceptedAt: null,
      completedAt: null,
      overdueReason: null,
      capturedShelves: [],
      badge: "badge-info",
    },
    {
      id: "sa-mobile-2",
      store: "Circle K Q1",
      shelf: "Kệ 4 (khô)",
      shelves: ["Kệ 4 (khô)"],
      timeSlot: "17:00–19:00",
      deadline: "12/03 19:00",
      deadlineIso: new Date(nowMs + 180 * 60 * 1000).toISOString(),
      note: null,
      status: "Mở",
      assignee: null,
      acceptedAt: null,
      completedAt: null,
      overdueReason: null,
      capturedShelves: [],
      badge: "badge-info",
    },
  ]
}

export const STAFF_SPOT_AUDITS: readonly SpotAudit[] = createStaffSpotAudits()
