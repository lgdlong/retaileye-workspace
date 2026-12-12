import type { OsaDayPoint, ShelfSummary, Shift } from "@retaileye/shared"
import { INITIAL_STORES, INITIAL_TARGETS } from "@/mock-data/chain-manager/seed"
import {
  INITIAL_ALERTS,
  INITIAL_M7_GRID,
  INITIAL_OSA_7_DAYS,
  INITIAL_SHELVES,
  INITIAL_SHIFTS,
  INITIAL_TASKS,
} from "./seed"

const CHAIN_NAME = "Circle K"
export const STORE_ID = "ck-q1"
const STORE_NAME =
  INITIAL_STORES.find((s) => s.id === STORE_ID)?.name ?? INITIAL_STORES[0]?.name ?? "Circle K Q1"
const FIRST_DAY = INITIAL_OSA_7_DAYS[0]?.day ?? "06/03"
const TODAY = INITIAL_OSA_7_DAYS[INITIAL_OSA_7_DAYS.length - 1]?.day ?? "12/03"
const TARGET_OSA = INITIAL_TARGETS.osa
const SHELF_NAMES = INITIAL_SHELVES.map((s) => s.name)
const COMBINED_SHELVES_LABEL = SHELF_NAMES.map((n) => n.split(" (")[0]).join(", ")

function formatPercent(value: number): string {
  return `${value.toFixed(1).replace(".", ",")}%`
}

export function deriveCoverageStats(shelves: readonly ShelfSummary[]) {
  let capturedSlots = 0
  let totalSlots = 0
  for (const shelf of shelves) {
    const [doneRaw, totalRaw] = shelf.captured.replace(" ô", "").split("/")
    const done = Number(doneRaw)
    const total = Number(totalRaw)
    if (!Number.isNaN(done) && !Number.isNaN(total)) {
      capturedSlots += done
      totalSlots += total
    }
  }
  const pct = totalSlots > 0 ? Math.round((capturedSlots / totalSlots) * 1000) / 10 : 0
  return {
    capturedSlots,
    coverageLabel: formatPercent(pct),
    totalSlots,
  }
}

export function deriveOverviewUi(
  shelves: readonly ShelfSummary[],
  osa7Days: readonly OsaDayPoint[],
  shifts: readonly Shift[],
) {
  const osaToday = osa7Days[osa7Days.length - 1]?.val ?? 0
  const delta = Number((osaToday - TARGET_OSA).toFixed(1))
  const deltaPrefix = delta >= 0 ? "▲ +" : "▼ -"
  const missedShifts = shifts.filter((s) => s.missed)
  const missedCount = missedShifts.length
  const missedFirst = missedShifts[0]
  const meetsTarget = osaToday >= TARGET_OSA

  return {
    chainCompareHeading: `So sánh chỉ tiêu chuỗi ${CHAIN_NAME} (${INITIAL_STORES.length} cửa hàng)`,
    chainStoresSummary: INITIAL_STORES.map(
      (s) => `${s.name.replace(`${CHAIN_NAME} `, "")}: ${formatPercent(s.osa)}`,
    ).join(" · "),
    chartTitle: `Xu hướng OSA ${osa7Days.length} ngày gần nhất — ${STORE_NAME}`,
    coverage: deriveCoverageStats(shelves),
    dateRangeOptions: [
      { value: "7d", label: `${osa7Days.length} ngày gần nhất (${FIRST_DAY} – ${TODAY})` },
      { value: "today", label: `Hôm nay (${TODAY})` },
      { value: "month", label: "Tháng 03/2026" },
    ] as const,
    meetsTarget,
    missedCount,
    missedSummary: missedFirst ? `${missedFirst.shiftName} · ${missedFirst.shelf}` : "",
    osaDeltaLabel: `${deltaPrefix}${formatPercent(Math.abs(delta))} so với chỉ tiêu chuỗi (${TARGET_OSA}%)`,
    osaToday,
    osaTodayLabel: formatPercent(osaToday),
    shelvesHeading: `Tình trạng ${shelves.length} kệ hôm nay (${TODAY})`,
    targetBadgeLabel: `Chỉ tiêu ${TARGET_OSA}%`,
    targetOsa: TARGET_OSA,
    targetStatusLabel: meetsTarget
      ? `Đạt chỉ tiêu chuỗi (${TARGET_OSA}%)`
      : `Chưa đạt chỉ tiêu chuỗi (${TARGET_OSA}%)`,
  }
}

export const SM_UI = {
  avgResponseTime: "1g 45p",
  brandSubtitle: `Store Manager · ${STORE_NAME}`,
  defaultAlertId: INITIAL_ALERTS[0]?.id ?? "",
  defaultLastUpdated: "09:15",
  defaultPlanogramShelf: SHELF_NAMES[SHELF_NAMES.length - 1] ?? "",
  defaultPlanogramSlot: INITIAL_M7_GRID[0]?.code ?? "",
  defaultPlanogramVersion: "v3",
  defaultScheduleDuration: 30, // Thời lượng mặc định (phút) khi tạo ca kiểm tra mới
  defaultScheduleShelf: SHELF_NAMES[0] ?? "",
  defaultScheduleStart: "10:00",
  defaultShelfAnalysisShelf: SHELF_NAMES[SHELF_NAMES.length - 1] ?? "",
  defaultShelfAnalysisSlot: INITIAL_ALERTS[0]?.slot ?? "",
  defaultTaskDeadline: `${TODAY} 14:00`,
  defaultTaskTarget: INITIAL_TASKS[0]?.target ?? "",
  defaultTaskTargetShelf: SHELF_NAMES[0] ?? "",
  footerText: `${STORE_NAME} · Ngày ${TODAY}`,
  planogramVersions: [
    { value: "v3", label: `Planogram v3 (${TODAY})` },
    { value: "v2", label: "Planogram v2 (05/03)" },
  ] as const,
  refreshToast: `Đã làm mới số liệu ${STORE_NAME}`,
  restockHeading: `Danh sách đề nghị nhập hàng — ${STORE_NAME}`,
  scheduleShelfOptions: [...SHELF_NAMES, COMBINED_SHELVES_LABEL] as readonly string[],
  schedulesHeading: `Lịch kiểm tra ${INITIAL_OSA_7_DAYS.length} ngày — ${STORE_NAME}`,
  shelfNames: SHELF_NAMES as readonly string[],
  shiftsHeading: `Nhật ký ca chụp ảnh kệ — ${STORE_NAME}`,
  storeName: STORE_NAME,
  today: TODAY,
  userInitial: "A",
  userTitle: `Quản lý cửa hàng — ${STORE_NAME}`,
} as const
