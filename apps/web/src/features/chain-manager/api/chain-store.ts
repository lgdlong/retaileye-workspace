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
  TopSku,
} from "@retaileye/shared"
import { alertResolutionsStore } from "@/mock-data/alert-resolutions"
import {
  INITIAL_CROSS_CHECK_PHOTOS,
  INITIAL_CROSS_CHECK_SUMMARY,
  INITIAL_OSA_4_WEEKS,
  INITIAL_RANDOM_CONFIG,
  INITIAL_RECURRING_ZONES,
  INITIAL_STORES,
  INITIAL_TARGETS,
  INITIAL_TOP_SKUS,
  INITIAL_TOP_ZONE_HEAT,
} from "@/mock-data/chain-manager/seed"
import { resetSpotAuditStore, spotAuditStore } from "@/mock-data/spot-audit"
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
  crossCheckSummary: CrossCheckSummary
  crossCheckPhotos: CrossCheckPhoto[]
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
    crossCheckSummary: { ...INITIAL_CROSS_CHECK_SUMMARY },
    crossCheckPhotos: structuredClone(INITIAL_CROSS_CHECK_PHOTOS),
  }
}

let state: ChainManagerState = cloneInitialState()

export function resetChainStore(): void {
  state = cloneInitialState()
  resetSpotAuditStore()
}

function pad2(n: number): string {
  return String(n).padStart(2, "0")
}

export function formatDeadlineDisplay(value: string): string {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

export const chainManagerStore = {
  getCompareData() {
    return {
      targets: { ...state.targets },
      stores: state.stores,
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
      stores: state.stores,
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
    return {
      targets: { ...state.targets },
      stores: state.stores,
      crossCheckSummary: { ...state.crossCheckSummary },
      crossCheckPhotos: state.crossCheckPhotos,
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
    return {
      ...state.randomConfig,
      peakWindows: [...state.randomConfig.peakWindows],
    }
  },

  markMismatch(photoId: string): CrossCheckPhoto | null {
    const target = state.crossCheckPhotos.find((p) => p.id === photoId)
    if (!target || target.verdict === "Lệch") return null
    state.crossCheckPhotos = state.crossCheckPhotos.map((p) =>
      p.id === photoId ? { ...p, verdict: "Lệch" } : p,
    )
    state.crossCheckSummary = {
      ...state.crossCheckSummary,
      mismatch: state.crossCheckSummary.mismatch + 1,
      match: Math.max(0, state.crossCheckSummary.match - 1),
    }
    return { ...target, verdict: "Lệch" }
  },
}
