import { beforeEach, describe, expect, it } from "vitest"
import { chainManagerStore, resetChainStore } from "@/features/chain-manager"
import {
  INITIAL_CROSS_CHECK_PHOTOS,
  INITIAL_CROSS_CHECK_SUMMARY,
  INITIAL_OSA_4_WEEKS,
  INITIAL_RANDOM_CONFIG,
  INITIAL_RECURRING_ZONES,
  INITIAL_SPOT_AUDIT_HISTORY,
  INITIAL_STORES,
  INITIAL_TARGETS,
  INITIAL_TOP_SKUS,
  INITIAL_TOP_ZONE_HEAT,
} from "@/mock-data/chain-manager/seed"

describe("chain-manager seed & store", () => {
  beforeEach(() => {
    resetChainStore()
  })

  it("keeps seed counts stable for the chain-manager screens", () => {
    expect(INITIAL_STORES).toHaveLength(3)
    for (const store of INITIAL_STORES) {
      expect(store.shelves).toHaveLength(3)
      for (const shelf of store.shelves) {
        expect(shelf.slots).toHaveLength(12)
      }
    }
    expect(INITIAL_TARGETS).toEqual({
      osa: 90,
      coverage: 85,
      dismissal: 15,
      missedPerWeek: 1,
    })
    expect(INITIAL_OSA_4_WEEKS).toHaveLength(4)
    expect(INITIAL_TOP_SKUS).toHaveLength(8)
    expect(INITIAL_RECURRING_ZONES).toHaveLength(6)
    expect(INITIAL_TOP_ZONE_HEAT).toHaveLength(12)
    expect(INITIAL_SPOT_AUDIT_HISTORY).toHaveLength(9)
    expect(INITIAL_RANDOM_CONFIG.peakWindows).toEqual(["11:30-13:00", "17:00-19:00"])
    expect(INITIAL_CROSS_CHECK_PHOTOS).toHaveLength(9)
    expect(INITIAL_CROSS_CHECK_SUMMARY).toEqual({ total: 9, mismatch: 3, match: 6 })
  })

  it("preserves store trust scores and store-specific slot variants", () => {
    const stores = chainManagerStore.getStores()
    expect(stores.map((s) => s.trust)).toEqual([92, 84, 61])

    const q1 = stores.find((s) => s.id === "ck-q1")
    const q3 = stores.find((s) => s.id === "ck-q3")
    const td = stores.find((s) => s.id === "ck-td")

    expect(q3?.shelves[0]?.slots.find((sl) => sl.code === "H1·C3")?.status).toBe("empty")
    expect(q1?.shelves[0]?.slots.find((sl) => sl.code === "H3·C1")?.status).toBe("wrong")
    expect(td?.shelves[0]?.slots.find((sl) => sl.code === "H3·C4")?.status).toBe("unchecked")
  })
})
