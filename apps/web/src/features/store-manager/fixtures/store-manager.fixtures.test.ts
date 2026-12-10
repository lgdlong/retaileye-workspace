import { beforeEach, describe, expect, it } from "vitest"
import { resetStore, storeManagerStore } from "../api/store"
import {
  INITIAL_ALERTS,
  INITIAL_EMPLOYEES,
  INITIAL_M3_SLOTS_BY_SHELF,
  INITIAL_M7_GRID,
  INITIAL_OSA_7_DAYS,
  INITIAL_REPEAT_ERRORS,
  INITIAL_RESTOCK_REQUESTS,
  INITIAL_SCHEDULES,
  INITIAL_SHELVES,
  INITIAL_SKUS,
  INITIAL_SHIFTS,
  INITIAL_TASKS,
} from "./store-manager.fixtures"

describe("store-manager fixtures & store", () => {
  beforeEach(() => {
    resetStore()
  })

  it("matches exact seed counts from mock-ui/store-manager/app.js", () => {
    expect(INITIAL_SKUS).toHaveLength(4)
    expect(INITIAL_EMPLOYEES).toHaveLength(3)
    expect(INITIAL_SHELVES).toHaveLength(3)
    expect(INITIAL_OSA_7_DAYS).toHaveLength(7)
    expect(INITIAL_ALERTS).toHaveLength(5)
    expect(Object.keys(INITIAL_M3_SLOTS_BY_SHELF)).toHaveLength(3)
    expect(INITIAL_M3_SLOTS_BY_SHELF["Kệ 1 (mát)"]).toHaveLength(12)
    expect(INITIAL_M3_SLOTS_BY_SHELF["Kệ 2 (khô)"]).toHaveLength(12)
    expect(INITIAL_M3_SLOTS_BY_SHELF["Kệ 3 (mát)"]).toHaveLength(12)
    expect(INITIAL_REPEAT_ERRORS).toHaveLength(4)
    expect(INITIAL_SHIFTS).toHaveLength(6)
    expect(INITIAL_TASKS).toHaveLength(2)
    expect(INITIAL_RESTOCK_REQUESTS).toHaveLength(4)
    expect(INITIAL_M7_GRID).toHaveLength(12)
    expect(INITIAL_SCHEDULES).toHaveLength(5)
  })

  it("includes at least 1 alert of each type and respects confidence thresholds", () => {
    const alerts = storeManagerStore.listAlerts()
    const types = new Set(alerts.map((a) => a.type))
    expect(types.has("Trống")).toBe(true)
    expect(types.has("Sắp hết")).toBe(true)
    expect(types.has("Sai SKU")).toBe(true)

    const pending = alerts.filter((a) => a.reviewStatus === "pending_review")
    const autoConfirmed = alerts.filter((a) => a.reviewStatus === "auto_confirmed")
    expect(pending).toHaveLength(4)
    expect(autoConfirmed).toHaveLength(1)
    expect(autoConfirmed[0]?.confidence).toBeGreaterThan(90)
    for (const item of pending) {
      expect(item.confidence).toBeLessThanOrEqual(90)
    }
  })
})
