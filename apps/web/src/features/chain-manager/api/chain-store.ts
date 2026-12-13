import type {
  Alert,
  ChainStore,
  ChainTargets,
  CrossCheckBatch,
  CrossCheckItem,
  CrossCheckMismatchReason,
  CrossCheckStoreClaim,
  CrossCheckVerdict,
  HeatCell,
  Osa4WeekPoint,
  RandomConfig,
  RecurringZone,
  SpotAudit,
  StoreSlotStatus,
  StoreTrustSnapshot,
  TopSku,
} from "@retaileye/shared"
import { computeTrustSnapshot, TRUST_WINDOW_BATCHES } from "@retaileye/shared"
import { alertResolutionsStore, shelfMatches } from "@/mock-data/alert-resolutions"
import {
  INITIAL_OSA_4_WEEKS,
  INITIAL_RANDOM_CONFIG,
  INITIAL_RECURRING_ZONES,
  INITIAL_STORES,
  INITIAL_TARGETS,
  INITIAL_TOP_SKUS,
  INITIAL_TOP_ZONE_HEAT,
} from "@/mock-data/chain-manager/seed"
import { resetSpotAuditStore, spotAuditStore } from "@/mock-data/spot-audit"
import { STORE_ID as STORE_MANAGER_STORE_ID } from "@/mock-data/store-manager/ui"
import {
  compareUi,
  qualityUi,
  shellUi,
  shortageUi,
  spotAuditUi,
  storeDetailUi,
} from "@/mock-data/chain-manager/ui"

interface ChainManagerState {
  targets: ChainTargets
  stores: ChainStore[]
  osa4Weeks: Osa4WeekPoint[]
  topSkus: TopSku[]
  recurringZones: RecurringZone[]
  topZoneHeat: HeatCell[]
  randomConfig: RandomConfig
  crossCheckBatches: CrossCheckBatch[]
  crossCheckItems: CrossCheckItem[]
}

function cloneInitialState(): ChainManagerState {
  return {
    targets: { ...INITIAL_TARGETS },
    stores: structuredClone(INITIAL_STORES),
    osa4Weeks: structuredClone(INITIAL_OSA_4_WEEKS),
    topSkus: structuredClone(INITIAL_TOP_SKUS),
    recurringZones: structuredClone(INITIAL_RECURRING_ZONES),
    topZoneHeat: structuredClone(INITIAL_TOP_ZONE_HEAT),
    randomConfig: {
      ...INITIAL_RANDOM_CONFIG,
      peakWindows: [...INITIAL_RANDOM_CONFIG.peakWindows],
    },
    crossCheckBatches: [],
    crossCheckItems: [],
  }
}

const STORAGE_KEY = "retaileye:mock:chain-manager:v2"

function loadState(): ChainManagerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return cloneInitialState()
    const parsed = JSON.parse(raw) as Partial<ChainManagerState>
    if (!Array.isArray(parsed.stores) || !Array.isArray(parsed.crossCheckBatches)) {
      return cloneInitialState()
    }
    return {
      ...cloneInitialState(),
      ...parsed,
      crossCheckBatches: parsed.crossCheckBatches.map((b) => ({
        ...b,
        periodLabel: periodLabelFor(b.createdAt),
      })),
    }
  } catch {
    return cloneInitialState()
  }
}

function persistState(): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Hết quota hoặc storage bị chặn: mock vẫn chạy trong phiên, chỉ mất khi reload.
  }
}

let state: ChainManagerState = loadState()

export function resetChainStore(): void {
  state = cloneInitialState()
  window.localStorage.removeItem(STORAGE_KEY)
  resetSpotAuditStore()
}

function pad2(n: number): string {
  return String(n).padStart(2, "0")
}

export function formatDeadlineDisplay(value: string): string {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

function periodLabelFor(createdAt: string): string {
  const d = new Date(createdAt)
  if (Number.isNaN(d.getTime())) return "Tuần"
  return `Tuần ${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`
}

const CROSS_CHECK_SAMPLE_PER_STORE = 12
const CROSS_CHECK_DEADLINE_HOURS = 48

function hash(value: string): number {
  let h = 2166136261
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function settleExpiredBatches(): void {
  const now = Date.now()
  let changed = false
  state.crossCheckBatches = state.crossCheckBatches.map((b) => {
    if ((b.status === "Mở" || b.status === "Đang chấm") && new Date(b.deadlineAt).getTime() < now) {
      changed = true
      return { ...b, status: "Quá hạn", completedAt: b.completedAt ?? new Date(now).toISOString() }
    }
    return b
  })
  if (changed) persistState()
}

function trustSnapshots(): StoreTrustSnapshot[] {
  settleExpiredBatches()
  const closedBatchIds = state.crossCheckBatches
    .filter((b) => b.status === "Hoàn tất" || b.status === "Đóng sớm" || b.status === "Quá hạn")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, TRUST_WINDOW_BATCHES)
    .map((b) => b.id)
  // Cộng cả đợt đang chấm để số ô mẫu nhích ngay khi chấm, không phải chờ đóng đợt.
  const active = state.crossCheckBatches.find((b) => b.status === "Mở" || b.status === "Đang chấm")
  const batchIds = active ? [...closedBatchIds, active.id] : closedBatchIds
  const items = state.crossCheckItems.filter(
    (i) => batchIds.includes(i.batchId) && i.verdict !== "Chưa chấm",
  )
  return state.stores.map((s) => computeTrustSnapshot(s.id, items))
}

function withComputedTrust(stores: ChainStore[]): ChainStore[] {
  const snapshots = trustSnapshots()
  return stores.map((s) => ({
    ...s,
    trust: snapshots.find((snap) => snap.storeId === s.id)?.trustScore ?? null,
  }))
}

const ALERT_TYPE_STATE: Record<Alert["type"], StoreSlotStatus> = {
  Trống: "empty",
  "Sắp hết": "low",
  "Sai SKU": "wrong",
}

/** Lời khai của cửa hàng cho một ô: việc Store Manager đã làm với cảnh báo, kèm lý do. */
function storeClaimFromAlert(alert: Alert): CrossCheckStoreClaim {
  const base = {
    reason: alert.resolutionReason ?? null,
    by: alert.resolvedBy ?? null,
    at: alert.resolvedAt ?? null,
    afterImageUrl: null,
  }
  if (alert.reviewStatus === "dismissed") {
    return { action: "dismiss", state: "ok", ...base }
  }
  if (alert.resolutionStatus === "Đã châm") {
    return { action: "complete", state: "ok", ...base }
  }
  return { action: "confirm", state: ALERT_TYPE_STATE[alert.type], ...base }
}

function sampledItems(batch: CrossCheckBatch, batchNo: number, perStore: number): CrossCheckItem[] {
  const items: CrossCheckItem[] = []
  const alerts = alertResolutionsStore.listAlerts()
  for (const store of state.stores) {
    // Mock chỉ có dữ liệu xử lý cảnh báo của cửa hàng Store Manager; cửa hàng khác chưa có lời khai.
    const storeAlerts = store.id === STORE_MANAGER_STORE_ID ? alerts : []
    const pool = store.shelves.flatMap((shelf, shelfIdx) =>
      shelf.slots.map((slot, slotIdx) => {
        const alert = storeAlerts.find(
          (a) => a.slot === slot.code && shelfMatches(a.shelf, shelf.name),
        )
        const item: CrossCheckItem = {
          id: `${batch.id}-${store.id}-${shelfIdx}-${slotIdx}`,
          batchId: batch.id,
          captureId: `cap-${store.id}-${shelfIdx}`,
          storeId: store.id,
          storeName: store.name,
          shelfName: shelf.name,
          slotCode: slot.code,
          slotIdx,
          sku: slot.sku,
          aiState: slot.aiStatus ?? slot.status,
          confidence: slot.confidence,
          photoCells: shelf.slots.map((s) => s.status),
          beforeImageUrl: null,
          storeClaim: alert ? storeClaimFromAlert(alert) : null,
          verdict: "Chưa chấm",
          mismatchReason: null,
          scoredAt: null,
          isControlItem: false,
          expectedVerdict: null,
        }
        return { item, dismissed: alert?.reviewStatus === "dismissed" }
      }),
    )
    const sampled = pool
      .map((entry) => ({ ...entry, tie: hash(`${entry.item.id}-${batchNo}`) }))
      .sort(
        (a, b) =>
          Number(b.dismissed) - Number(a.dismissed) ||
          a.item.confidence - b.item.confidence ||
          a.tie - b.tie,
      )
      .slice(0, perStore)
      .map((entry) => entry.item)
    items.push(...sampled)
  }
  return items
}

export const chainManagerStore = {
  getCompareData() {
    return {
      targets: { ...state.targets },
      stores: withComputedTrust(state.stores),
      osa4Weeks: state.osa4Weeks,
      ui: compareUi(state.stores, state.targets),
    }
  },

  getShortageData() {
    return {
      topSkus: state.topSkus,
      recurringZones: state.recurringZones,
      topZoneHeat: state.topZoneHeat,
      ui: shortageUi(state.topSkus, state.recurringZones, state.topZoneHeat),
    }
  },

  getStores(): ChainStore[] {
    return state.stores
  },

  getTargets(): ChainTargets {
    return { ...state.targets }
  },

  getSpotAuditData() {
    return {
      stores: state.stores,
      history: spotAuditStore.listHistory(),
      randomConfig: {
        ...state.randomConfig,
        peakWindows: [...state.randomConfig.peakWindows],
      },
      ui: spotAuditUi(),
    }
  },

  getStoreDetailData() {
    return {
      stores: withComputedTrust(state.stores),
      targets: { ...state.targets },
      ui: storeDetailUi(state.stores),
    }
  },

  getShellData() {
    return {
      ui: shellUi(state.stores, state.targets, spotAuditStore.listHistory()),
    }
  },

  getQualityData() {
    settleExpiredBatches()
    const latest = state.crossCheckBatches[state.crossCheckBatches.length - 1]
    const batch = latest ?? null
    const items = batch ? state.crossCheckItems.filter((item) => item.batchId === batch.id) : []
    return {
      targets: { ...state.targets },
      stores: withComputedTrust(state.stores),
      batch: batch
        ? {
            ...batch,
            scoredItems: items.filter((item) => item.verdict !== "Chưa chấm").length,
          }
        : null,
      items,
      snapshots: trustSnapshots(),
      dismissedAlerts: alertResolutionsStore.listDismissedAlerts(),
      ui: qualityUi(state.stores),
    }
  },

  saveTargets(input: { osa: number; coverage: number; dismissal: number }): ChainTargets {
    state.targets = {
      ...state.targets,
      osa: input.osa,
      coverage: input.coverage,
      dismissal: input.dismissal,
    }
    persistState()
    return { ...state.targets }
  },

  sendSpotAudit(input: {
    storeId: string
    shelves: string[]
    timeSlot: string
    deadline: string
    note?: string
  }): SpotAudit {
    const storeObj = state.stores.find((s) => s.id === input.storeId) ?? state.stores[0]
    return spotAuditStore.sendSpotAudit({
      storeName: storeObj?.name ?? input.storeId,
      shelves: input.shelves,
      timeSlot: input.timeSlot,
      deadline: input.deadline,
      note: input.note,
    })
  },

  addPeakWindow(windowValue: string): RandomConfig {
    const trimmed = windowValue.trim()
    if (trimmed && !state.randomConfig.peakWindows.includes(trimmed)) {
      state.randomConfig = {
        ...state.randomConfig,
        peakWindows: [...state.randomConfig.peakWindows, trimmed],
      }
      persistState()
    }
    return {
      ...state.randomConfig,
      peakWindows: [...state.randomConfig.peakWindows],
    }
  },

  removePeakWindow(windowValue: string): RandomConfig {
    state.randomConfig = {
      ...state.randomConfig,
      peakWindows: state.randomConfig.peakWindows.filter((w) => w !== windowValue),
    }
    persistState()
    return {
      ...state.randomConfig,
      peakWindows: [...state.randomConfig.peakWindows],
    }
  },

  saveRandomConfig(input: {
    openHour: string
    closeHour: string
    photosPerWeek: number
    minDuration: number
  }): RandomConfig {
    state.randomConfig = {
      ...state.randomConfig,
      openHour: input.openHour.trim() || INITIAL_RANDOM_CONFIG.openHour,
      closeHour: input.closeHour.trim() || INITIAL_RANDOM_CONFIG.closeHour,
      photosPerWeek: input.photosPerWeek || INITIAL_RANDOM_CONFIG.photosPerWeek,
      minDuration: input.minDuration || INITIAL_RANDOM_CONFIG.minDuration,
    }
    persistState()
    return {
      ...state.randomConfig,
      peakWindows: [...state.randomConfig.peakWindows],
    }
  },

  createBatch(input?: { itemsPerStore?: number }): CrossCheckBatch | null {
    settleExpiredBatches()
    const active = state.crossCheckBatches.find(
      (b) => b.status === "Mở" || b.status === "Đang chấm",
    )
    if (active) return null
    const poolCap = Math.min(
      ...state.stores.map((s) => s.shelves.reduce((n, shelf) => n + shelf.slots.length, 0)),
    )
    const perStore = Math.min(
      Math.max(1, Math.floor(input?.itemsPerStore ?? CROSS_CHECK_SAMPLE_PER_STORE)),
      poolCap,
    )

    const createdAt = new Date().toISOString()
    const created = new Date(createdAt)
    const batch: CrossCheckBatch = {
      id: `ccb-${state.crossCheckBatches.length + 1}`,
      periodLabel: periodLabelFor(createdAt),
      createdBy: "Chain Manager",
      assigneeId: "chain-manager",
      status: "Mở",
      createdAt,
      deadlineAt: new Date(
        created.getTime() + CROSS_CHECK_DEADLINE_HOURS * 3600 * 1000,
      ).toISOString(),
      completedAt: null,
      isAnonymous: false,
      totalItems: 0,
      scoredItems: 0,
    }
    const items = sampledItems(batch, state.crossCheckBatches.length + 1, perStore)
    batch.totalItems = items.length
    state.crossCheckBatches = [...state.crossCheckBatches, batch]
    state.crossCheckItems = [...state.crossCheckItems, ...items]
    persistState()
    return { ...batch }
  },

  scoreItem(input: {
    itemId: string
    verdict: Exclude<CrossCheckVerdict, "Chưa chấm">
    reason?: CrossCheckMismatchReason | null
  }): CrossCheckItem | null {
    const item = state.crossCheckItems.find((i) => i.id === input.itemId)
    if (!item) return null
    settleExpiredBatches()
    const batch = state.crossCheckBatches.find((b) => b.id === item.batchId)
    if (!batch) return null
    if (batch.status !== "Mở" && batch.status !== "Đang chấm") return null
    if (input.verdict === "Lệch" && !input.reason) return null

    const updated: CrossCheckItem = {
      ...item,
      verdict: input.verdict,
      mismatchReason: input.verdict === "Lệch" ? (input.reason ?? null) : null,
      scoredAt: new Date().toISOString(),
    }
    state.crossCheckItems = state.crossCheckItems.map((i) => (i.id === item.id ? updated : i))
    state.crossCheckBatches = state.crossCheckBatches.map((b) =>
      b.id === batch.id
        ? {
            ...b,
            status: "Đang chấm",
            scoredItems: state.crossCheckItems.filter(
              (i) => i.batchId === b.id && i.verdict !== "Chưa chấm",
            ).length,
          }
        : b,
    )
    persistState()
    return { ...updated }
  },

  closeBatch(batchId: string): CrossCheckBatch | null {
    settleExpiredBatches()
    const batch = state.crossCheckBatches.find((b) => b.id === batchId)
    if (!batch) return null
    if (batch.status !== "Mở" && batch.status !== "Đang chấm") return null

    const scoredItems = state.crossCheckItems.filter(
      (i) => i.batchId === batchId && i.verdict !== "Chưa chấm",
    ).length
    const closed: CrossCheckBatch = {
      ...batch,
      // Đóng tay khi còn ô chưa chấm là "đóng sớm", không phải ca bỏ sót.
      status: scoredItems === batch.totalItems ? "Hoàn tất" : "Đóng sớm",
      scoredItems,
      completedAt: new Date().toISOString(),
    }
    state.crossCheckBatches = state.crossCheckBatches.map((b) => (b.id === batchId ? closed : b))
    persistState()
    return { ...closed }
  },
}
