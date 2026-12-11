import type {
  ChainStore,
  ChainTargets,
  HeatCell,
  RecurringZone,
  SpotAudit,
  TopSku,
} from "@retaileye/shared"
import { INITIAL_STORES } from "./seed"

const CHAIN_NAME = "Circle K"
const TODAY_LABEL = "12/03"
const SHORTAGE_WINDOW_DAYS = 7
const SPOT_AUDIT_DEFAULT_DEADLINE = "2026-03-12T16:00"
const SPOT_AUDIT_DEFAULT_PEAK_WINDOW = "20:00-21:00"
const SPOT_AUDIT_DEFAULT_STORE_IDS: readonly string[] = ["ck-q1", "ck-td"]
const SPOT_AUDIT_DEFAULT_TIME_SLOT = "14:00–16:00"
const STORE_DETAIL_DEFAULT_SLOT = "H2·C2"
const spotAuditShelfOptions: readonly string[] = [
  ...new Set(INITIAL_STORES.flatMap((s) => s.shelves.map((sh) => sh.name))),
  "Tất cả kệ",
]

function average(values: number[]): number {
  return values.length === 0 ? 0 : values.reduce((sum, v) => sum + v, 0) / values.length
}

function percent(value: number): string {
  return `${value.toFixed(1).replace(".", ",")}%`
}

function topBy<T>(items: T[], score: (item: T) => number): T | null {
  return items.reduce<T | null>(
    (best, item) => (best === null || score(item) > score(best) ? item : best),
    null,
  )
}

export function compareUi(stores: ChainStore[], targets: ChainTargets) {
  const weakestCoverage = stores.reduce<ChainStore | null>(
    (low, s) => (low === null || s.coverage < low.coverage ? s : low),
    null,
  )
  const topDismissal = topBy(stores, (s) => s.dismissal)
  const missedTotal = stores.reduce((sum, s) => sum + s.missed, 0)
  return {
    avgCoverageLabel: percent(average(stores.map((s) => s.coverage))),
    avgDismissalLabel: percent(average(stores.map((s) => s.dismissal))),
    avgDismissalNote: topDismissal
      ? `${topDismissal.name.replace(`${CHAIN_NAME} `, "")} cao (${topDismissal.dismissal}%)`
      : "",
    avgOsaLabel: percent(average(stores.map((s) => s.osa))),
    compareHeading: `So sánh ${stores.length} cửa hàng (bấm vào dòng để xem chi tiết cửa hàng)`,
    coverageExample: weakestCoverage
      ? {
          coverageLabel: percent(weakestCoverage.coverage),
          osaLabel: percent(weakestCoverage.osa),
          storeName: weakestCoverage.name,
        }
      : null,
    dataScopeLabel: `Dữ liệu chuỗi ${CHAIN_NAME} · ${stores.length} cửa hàng`,
    missedNote: `${targets.missedPerWeek} ca/cửa hàng/tuần (Tổng ${missedTotal})`,
    todayLabel: `Hôm nay: ${TODAY_LABEL}`,
  }
}

export function qualityUi(stores: ChainStore[]) {
  return {
    trustHeading: `Điểm tin cậy ${stores.length} cửa hàng`,
  }
}

export function shellUi(stores: ChainStore[], targets: ChainTargets, history: SpotAudit[]) {
  const pendingCount = history.filter((h) => h.status !== "Hoàn tất").length
  const topDismissal = topBy(stores, (s) => s.dismissal)
  return {
    alertMessage: topDismissal
      ? `${topDismissal.name} có tỷ lệ bác bỏ ${topDismissal.dismissal}% (vượt ngưỡng ${targets.dismissal}%) và ${pendingCount} đợt kiểm tra đột xuất đang theo dõi.`
      : "",
    footerLabel: `${CHAIN_NAME} · ${stores.length} cửa hàng · ${TODAY_LABEL}`,
    overThresholdCount: stores.filter((s) => s.dismissal > targets.dismissal).length,
    pendingAuditCount: pendingCount,
    scopeOptions: [
      { value: "all", label: `${CHAIN_NAME} (${stores.length} cửa hàng)` },
      ...stores.map((s) => ({ value: s.id, label: s.name })),
    ],
    userInitial: CHAIN_NAME.charAt(0),
    userTitle: `Quản lý chuỗi — ${CHAIN_NAME}`,
  }
}

export function shortageUi(topSkus: TopSku[], zones: RecurringZone[], heat: HeatCell[]) {
  const peak = topBy(heat, (cell) => cell.count)
  const topZone = topBy(zones, (zone) => zone.total)
  return {
    heatPeakLabel: peak ? `Đỉnh: ${peak.code} (${peak.count} lần)` : "",
    heatShelfLabel: topZone?.zone.split(" · ")[0] ?? "",
    maxCount: topSkus.reduce((max, s) => Math.max(max, s.count), 0),
    rangeLabel: `${SHORTAGE_WINDOW_DAYS} ngày qua (06/03 – ${TODAY_LABEL})`,
    sourceLabel: `Tổng hợp từ ${INITIAL_STORES.length} cửa hàng ${CHAIN_NAME}`,
    windowDays: SHORTAGE_WINDOW_DAYS,
  }
}

export function spotAuditUi() {
  const shelves = INITIAL_STORES[0]?.shelves ?? []
  return {
    configScopeLabel: `Áp dụng cho cả ${INITIAL_STORES.length} cửa hàng ${CHAIN_NAME}`,
    defaults: {
      deadline: SPOT_AUDIT_DEFAULT_DEADLINE,
      peakWindow: SPOT_AUDIT_DEFAULT_PEAK_WINDOW,
      shelf: shelves[shelves.length - 1]?.name ?? "",
      storeId: INITIAL_STORES[0]?.id ?? "ck-q1",
      storeIds: [...SPOT_AUDIT_DEFAULT_STORE_IDS],
      timeSlot: SPOT_AUDIT_DEFAULT_TIME_SLOT,
    },
    historyTitle: `Lịch sử kiểm tra đột xuất hôm nay (${TODAY_LABEL})`,
    notePlaceholder: "Ví dụ: Kiểm tra châm hàng Sting 330ml đầu giờ chiều...",
    peakWindowHint: `Khung giờ (VD: ${SPOT_AUDIT_DEFAULT_PEAK_WINDOW})`,
    shelfOptions: spotAuditShelfOptions,
    timeSlotOptions: [
      "09:30–11:30",
      "11:30–13:00 (Cao điểm)",
      "14:00–16:00",
      "17:00–19:00 (Cao điểm)",
    ],
  }
}

export function storeDetailUi(stores: ChainStore[]) {
  const shelves = stores[0]?.shelves ?? []
  return {
    brand: CHAIN_NAME,
    defaultShelfName: shelves[shelves.length - 1]?.name ?? "",
    defaultSlotCode: STORE_DETAIL_DEFAULT_SLOT,
    defaultStoreId: stores[0]?.id ?? "",
    todayLabel: TODAY_LABEL,
  }
}
