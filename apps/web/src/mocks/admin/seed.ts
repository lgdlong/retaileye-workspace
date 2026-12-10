import {
  type AdminUser,
  AdminUserSchema,
  type AuditLog,
  AuditLogSchema,
  type Shelf,
  ShelfSchema,
  type Sku,
  SkuSchema,
  type Store,
  StoreSchema,
  type Thresholds,
  ThresholdsSchema,
} from "@retaileye/shared"

// Note: mock timestamps ("12/03") are kept verbatim to match mock-ui/admin/app.js.
export const INITIAL_STORES: readonly Store[] = StoreSchema.array().parse([
  {
    code: "CH-01",
    name: "Circle K Q1",
    address: "12 Lê Lợi, Q1",
    shelvesCount: 3,
    status: "active",
  },
  {
    code: "CH-02",
    name: "Circle K Q3",
    address: "88 Nguyễn Thị Minh Khai, Q3",
    shelvesCount: 2,
    status: "active",
  },
  {
    code: "CH-03",
    name: "Circle K Thủ Đức",
    address: "5 Võ Văn Ngân, Thủ Đức",
    shelvesCount: 2,
    status: "paused",
  },
])

export const INITIAL_USERS: readonly AdminUser[] = AdminUserSchema.array().parse([
  {
    name: "Nguyễn Văn A",
    email: "a.nguyen@circleK.vn",
    role: "STAFF",
    store: "Q1",
    status: "active",
  },
  {
    name: "Trần Thị B",
    email: "b.tran@circleK.vn",
    role: "STAFF",
    store: "Q1",
    status: "active",
  },
  {
    name: "Võ Thị F",
    email: "f.vo@circleK.vn",
    role: "STAFF",
    store: "Q3",
    status: "active",
  },
  {
    name: "Phạm Minh D",
    email: "d.pham@circleK.vn",
    role: "STORE_MANAGER",
    store: "Q1",
    status: "active",
  },
  {
    name: "Hoàng Thu E",
    email: "e.hoang@circleK.vn",
    role: "CHAIN_MANAGER",
    store: "Toàn chuỗi",
    status: "active",
  },
])

export const INITIAL_SHELVES: readonly Shelf[] = ShelfSchema.array().parse([
  { code: "KE-Q1-01", store: "Circle K Q1", type: "chilled", slots: 12, qrStatus: "printed" },
  { code: "KE-Q1-02", store: "Circle K Q1", type: "dry", slots: 12, qrStatus: "printed" },
  { code: "KE-Q1-03", store: "Circle K Q1", type: "chilled", slots: 12, qrStatus: "pending" },
])

export const INITIAL_SKUS: readonly Sku[] = SkuSchema.array().parse([
  {
    code: "SP-001",
    barcode: "8938503000017",
    name: "Sting 330ml",
    group: "Nước tăng lực",
    volume: "330ml",
    hasPhoto: true,
    abbr: "ST",
    color: "#D9534F",
  },
  {
    code: "SP-002",
    barcode: "8938503000024",
    name: "Number 1 330ml",
    group: "Nước tăng lực",
    volume: "330ml",
    hasPhoto: true,
    abbr: "N1",
    color: "#CC8B37",
  },
  {
    code: "SP-003",
    barcode: "8938503000031",
    name: "Revive 500ml",
    group: "Nước thể thao",
    volume: "500ml",
    hasPhoto: true,
    abbr: "RV",
    color: "#1F9BCF",
  },
  {
    code: "SP-004",
    barcode: "8938503000048",
    name: "Aquafina 500ml",
    group: "Nước suối",
    volume: "500ml",
    hasPhoto: true,
    abbr: "AQ",
    color: "#3F80EA",
  },
])

export const INITIAL_THRESHOLDS: Thresholds = ThresholdsSchema.parse({
  minFacings: 3,
  minConfidence: 70,
  maxDismissal: 15,
  targetCoverage: 85,
})

export const INITIAL_AUDIT_LOGS: readonly AuditLog[] = AuditLogSchema.array().parse([
  { time: "12/03 09:15", actor: "Phạm Minh D", action: "đổi ngưỡng Confidence 65%→70%" },
  { time: "12/03 08:40", actor: "Nguyễn Văn A", action: "chụp Kệ 3 (32 ô)" },
  { time: "12/03 07:55", actor: "Hoàng Thu E", action: "gửi kiểm tra đột xuất tới Q3" },
  { time: "11/03 18:20", actor: "Phạm Minh D", action: "duyệt 12 cảnh báo" },
  { time: "11/03 16:05", actor: "Admin", action: "tạo kệ KE-Q1-03" },
  { time: "11/03 09:30", actor: "Trần Thị B", action: "bỏ qua 1 cảnh báo (AI nhận sai)" },
])
