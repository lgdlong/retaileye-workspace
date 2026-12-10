import type {
  ChainStore,
  ChainTargets,
  CrossCheckPhoto,
  CrossCheckSummary,
  HeatCell,
  Osa4WeekPoint,
  RandomConfig,
  RecurringZone,
  SpotAudit,
  StoreSlot,
  TopSku,
} from "@retaileye/shared"

export function makeSlots(keName: string, storeId: string): StoreSlot[] {
  if (keName === "Kệ 1 (mát)") {
    const q3Issue = storeId === "ck-q3"
    return [
      { code: "H1·C1", sku: "Sting 330ml", status: "ok", facing: "5/5", time: "09:10" },
      { code: "H1·C2", sku: "Sting 330ml", status: "ok", facing: "4/5", time: "09:10" },
      {
        code: "H1·C3",
        sku: "Number 1",
        status: q3Issue ? "empty" : "low",
        facing: q3Issue ? "0/4" : "1/4",
        time: "09:10",
      },
      { code: "H1·C4", sku: "Number 1", status: "ok", facing: "4/4", time: "09:10" },
      { code: "H2·C1", sku: "Revive", status: "ok", facing: "4/4", time: "09:10" },
      { code: "H2·C2", sku: "Revive", status: "ok", facing: "3/4", time: "09:10" },
      { code: "H2·C3", sku: "Aquafina 500ml", status: "ok", facing: "6/6", time: "09:10" },
      { code: "H2·C4", sku: "Aquafina 500ml", status: "ok", facing: "5/6", time: "09:10" },
      {
        code: "H3·C1",
        sku: "Revive",
        status: storeId === "ck-q1" ? "wrong" : "ok",
        facing: "3/4",
        time: "09:10",
      },
      { code: "H3·C2", sku: "Sting 330ml", status: "ok", facing: "4/4", time: "09:10" },
      { code: "H3·C3", sku: "Number 1", status: "ok", facing: "4/4", time: "09:10" },
      {
        code: "H3·C4",
        sku: "Aquafina 500ml",
        status: storeId === "ck-td" ? "unchecked" : "ok",
        facing: storeId === "ck-td" ? "--/6" : "6/6",
        time: "09:10",
      },
    ]
  }
  if (keName === "Kệ 2 (khô)") {
    return [
      { code: "H1·C1", sku: "Number 1", status: "ok", facing: "4/4", time: "08:55" },
      { code: "H1·C2", sku: "Number 1", status: "ok", facing: "4/4", time: "08:55" },
      { code: "H1·C3", sku: "Number 1", status: "low", facing: "1/4", time: "08:55" },
      { code: "H1·C4", sku: "Sting 330ml", status: "ok", facing: "4/4", time: "08:55" },
      { code: "H2·C1", sku: "Revive", status: "ok", facing: "4/4", time: "08:55" },
      {
        code: "H2·C2",
        sku: "Revive",
        status: storeId === "ck-td" ? "empty" : "low",
        facing: storeId === "ck-td" ? "0/4" : "2/4",
        time: "08:55",
      },
      { code: "H2·C3", sku: "Aquafina 500ml", status: "ok", facing: "5/6", time: "08:55" },
      {
        code: "H2·C4",
        sku: "Aquafina 500ml",
        status: storeId === "ck-q1" ? "empty" : "ok",
        facing: storeId === "ck-q1" ? "0/6" : "5/6",
        time: "08:55",
      },
      { code: "H3·C1", sku: "Sting 330ml", status: "ok", facing: "4/4", time: "08:55" },
      { code: "H3·C2", sku: "Number 1", status: "ok", facing: "4/4", time: "08:55" },
      {
        code: "H3·C3",
        sku: "Aquafina 500ml",
        status: "unchecked",
        facing: storeId === "ck-q1" ? "6/6" : "--/6",
        time: "08:55",
      },
      { code: "H3·C4", sku: "Revive", status: "ok", facing: "4/4", time: "08:55" },
    ]
  }
  // Kệ 3 (mát)
  return [
    { code: "H1·C1", sku: "Sting 330ml", status: "ok", facing: "4/4", time: "09:12" },
    { code: "H1·C2", sku: "Sting 330ml", status: "ok", facing: "4/4", time: "09:12" },
    { code: "H1·C3", sku: "Number 1", status: "ok", facing: "4/4", time: "09:12" },
    { code: "H1·C4", sku: "Revive", status: "ok", facing: "4/4", time: "09:12" },
    { code: "H2·C1", sku: "Sting 330ml", status: "low", facing: "1/4", time: "09:12" },
    { code: "H2·C2", sku: "Sting 330ml", status: "empty", facing: "0/4", time: "09:12" },
    { code: "H2·C3", sku: "Revive", status: "ok", facing: "4/4", time: "09:12" },
    { code: "H2·C4", sku: "Aquafina 500ml", status: "ok", facing: "6/6", time: "09:12" },
    { code: "H3·C1", sku: "Aquafina 500ml", status: "ok", facing: "5/6", time: "09:12" },
    { code: "H3·C2", sku: "Number 1", status: "ok", facing: "4/4", time: "09:12" },
    {
      code: "H3·C3",
      sku: "Revive",
      status: storeId === "ck-td" ? "wrong" : "ok",
      facing: "3/4",
      time: "09:12",
    },
    {
      code: "H3·C4",
      sku: "Aquafina 500ml",
      status: storeId === "ck-q1" ? "ok" : "unchecked",
      facing: storeId === "ck-q1" ? "6/6" : "--/6",
      time: "09:12",
    },
  ]
}

export const INITIAL_TARGETS: ChainTargets = {
  osa: 90,
  coverage: 85,
  dismissal: 15,
  missedPerWeek: 1,
}

export const INITIAL_STORES: ChainStore[] = [
  {
    id: "ck-q1",
    name: "Circle K Q1",
    osa: 92.4,
    coverage: 92.1,
    missed: 1,
    dismissal: 4,
    dismissCount: "4 / 100",
    dismissReason: "Hàng đã có sẵn (3)",
    trust: 92,
    shelves: [
      {
        name: "Kệ 1 (mát)",
        type: "Đồ uống lạnh",
        osa: 94.2,
        coverage: 94.0,
        errorSlots: 1,
        lastPhoto: "12/03 09:10",
        slots: makeSlots("Kệ 1 (mát)", "ck-q1"),
      },
      {
        name: "Kệ 2 (khô)",
        type: "Nước giải khát",
        osa: 88.0,
        coverage: 90.0,
        errorSlots: 2,
        lastPhoto: "12/03 08:55",
        slots: makeSlots("Kệ 2 (khô)", "ck-q1"),
      },
      {
        name: "Kệ 3 (mát)",
        type: "Nước tăng lực",
        osa: 95.0,
        coverage: 92.3,
        errorSlots: 2,
        lastPhoto: "12/03 09:12",
        slots: makeSlots("Kệ 3 (mát)", "ck-q1"),
      },
    ],
  },
  {
    id: "ck-q3",
    name: "Circle K Q3",
    osa: 89.6,
    coverage: 84.3,
    missed: 1,
    dismissal: 9,
    dismissCount: "9 / 100",
    dismissReason: "AI nhận sai (5)",
    trust: 84,
    shelves: [
      {
        name: "Kệ 1 (mát)",
        type: "Đồ uống lạnh",
        osa: 87.5,
        coverage: 85.0,
        errorSlots: 2,
        lastPhoto: "12/03 09:05",
        slots: makeSlots("Kệ 1 (mát)", "ck-q3"),
      },
      {
        name: "Kệ 2 (khô)",
        type: "Nước giải khát",
        osa: 91.2,
        coverage: 82.0,
        errorSlots: 2,
        lastPhoto: "12/03 08:45",
        slots: makeSlots("Kệ 2 (khô)", "ck-q3"),
      },
      {
        name: "Kệ 3 (mát)",
        type: "Nước tăng lực",
        osa: 90.1,
        coverage: 86.0,
        errorSlots: 2,
        lastPhoto: "12/03 09:12",
        slots: makeSlots("Kệ 3 (mát)", "ck-q3"),
      },
    ],
  },
  {
    id: "ck-td",
    name: "Circle K Thủ Đức",
    osa: 90.8,
    coverage: 78.6,
    missed: 1,
    dismissal: 22,
    dismissCount: "22 / 100",
    dismissReason: "AI nhận sai (14)",
    trust: 61,
    shelves: [
      {
        name: "Kệ 1 (mát)",
        type: "Đồ uống lạnh",
        osa: 92.0,
        coverage: 79.0,
        errorSlots: 1,
        lastPhoto: "12/03 08:50",
        slots: makeSlots("Kệ 1 (mát)", "ck-td"),
      },
      {
        name: "Kệ 2 (khô)",
        type: "Nước giải khát",
        osa: 89.4,
        coverage: 76.5,
        errorSlots: 3,
        lastPhoto: "12/03 08:30",
        slots: makeSlots("Kệ 2 (khô)", "ck-td"),
      },
      {
        name: "Kệ 3 (mát)",
        type: "Nước tăng lực",
        osa: 91.0,
        coverage: 80.3,
        errorSlots: 3,
        lastPhoto: "12/03 09:12",
        slots: makeSlots("Kệ 3 (mát)", "ck-td"),
      },
    ],
  },
]

export const INITIAL_OSA_4_WEEKS: Osa4WeekPoint[] = [
  { label: "Tuần 1 (19/02)", val: 88.2 },
  { label: "Tuần 2 (26/02)", val: 89.4 },
  { label: "Tuần 3 (05/03)", val: 90.1 },
  { label: "Tuần 4 (12/03)", val: 90.9, current: true },
]

export const INITIAL_TOP_SKUS: TopSku[] = [
  {
    skuCode: "89385290170",
    name: "Sting 330ml",
    count: 9,
    storesAffected: "3/3 cửa hàng",
    shelves: "Kệ 3 (mát), Kệ 1 (mát)",
  },
  {
    skuCode: "89385438173",
    name: "Number 1",
    count: 6,
    storesAffected: "2/3 cửa hàng",
    shelves: "Kệ 1 (mát), Kệ 2 (khô)",
  },
  {
    skuCode: "89352971029",
    name: "Revive",
    count: 4,
    storesAffected: "2/3 cửa hàng",
    shelves: "Kệ 3 (mát), Kệ 2 (khô)",
  },
  {
    skuCode: "89345880121",
    name: "Aquafina 500ml",
    count: 3,
    storesAffected: "1/3 cửa hàng",
    shelves: "Kệ 2 (khô)",
  },
]

export const INITIAL_RECURRING_ZONES: RecurringZone[] = [
  {
    zone: "Kệ 3 (mát) · H2·C2",
    sku: "Sting 330ml",
    total: 5,
    breakdown: "Circle K Q1 (3), Circle K Thủ Đức (2)",
  },
  {
    zone: "Kệ 1 (mát) · H1·C3",
    sku: "Number 1",
    total: 3,
    breakdown: "Circle K Q3 (2), Circle K Q1 (1)",
  },
]

export const INITIAL_TOP_ZONE_HEAT: HeatCell[] = [
  { code: "H1·C1", count: 1, level: 1 },
  { code: "H1·C2", count: 0, level: 0 },
  { code: "H1·C3", count: 0, level: 0 },
  { code: "H1·C4", count: 0, level: 0 },
  { code: "H2·C1", count: 2, level: 2 },
  { code: "H2·C2", count: 5, level: 3 },
  { code: "H2·C3", count: 1, level: 1 },
  { code: "H2·C4", count: 0, level: 0 },
  { code: "H3·C1", count: 0, level: 0 },
  { code: "H3·C2", count: 0, level: 0 },
  { code: "H3·C3", count: 1, level: 1 },
  { code: "H3·C4", count: 0, level: 0 },
]

export const INITIAL_SPOT_AUDIT_HISTORY: SpotAudit[] = [
  {
    id: "sa-1",
    store: "Circle K Thủ Đức",
    shelf: "Kệ 3 (mát)",
    timeSlot: "09:00–11:00",
    deadline: "12/03 11:00",
    status: "Đã chụp",
    badge: "badge-success",
  },
  {
    id: "sa-2",
    store: "Circle K Q3",
    shelf: "Kệ 1 (mát)",
    timeSlot: "13:30–15:30",
    deadline: "12/03 15:30",
    status: "Đang chờ",
    badge: "badge-info",
  },
]

export const INITIAL_RANDOM_CONFIG: RandomConfig = {
  openHour: "06:00",
  closeHour: "22:00",
  peakWindows: ["11:30-13:00", "17:00-19:00"],
  photosPerWeek: 6,
  minDuration: 60,
}

export const INITIAL_CROSS_CHECK_SUMMARY: CrossCheckSummary = {
  total: 12,
  mismatch: 3,
  match: 9,
}

export const INITIAL_CROSS_CHECK_PHOTOS: CrossCheckPhoto[] = [
  {
    id: "cc-1",
    store: "Circle K Thủ Đức",
    slot: "Kệ 3 (mát) · H2·C2",
    sku: "Sting 330ml",
    aiState: "Đủ",
    verdict: "Khớp",
    thumbPattern: ["ok", "ok", "ok", "ok", "warn", "ok"],
  },
  {
    id: "cc-2",
    store: "Circle K Thủ Đức",
    slot: "Kệ 2 (khô) · H2·C2",
    sku: "Revive",
    aiState: "Trống",
    verdict: "Lệch",
    thumbPattern: ["ok", "err", "ok", "ok", "err", "ok"],
  },
  {
    id: "cc-3",
    store: "Circle K Q3",
    slot: "Kệ 1 (mát) · H1·C3",
    sku: "Number 1",
    aiState: "Sắp hết",
    verdict: "Khớp",
    thumbPattern: ["ok", "ok", "warn", "ok", "ok", "ok"],
  },
  {
    id: "cc-4",
    store: "Circle K Q1",
    slot: "Kệ 3 (mát) · H2·C2",
    sku: "Sting 330ml",
    aiState: "Trống",
    verdict: "Khớp",
    thumbPattern: ["ok", "ok", "ok", "ok", "err", "ok"],
  },
  {
    id: "cc-5",
    store: "Circle K Thủ Đức",
    slot: "Kệ 1 (mát) · H3·C4",
    sku: "Aquafina 500ml",
    aiState: "Đủ",
    verdict: "Lệch",
    thumbPattern: ["ok", "ok", "ok", "warn", "ok", "err"],
  },
]
