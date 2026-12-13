import { describe, expect, it } from "bun:test"
import type { CrossCheckItem } from "../types"
import { computeTrustSnapshot, isStoreFaultReason, MIN_TRUST_SAMPLE } from "./cross-check"

function item(overrides: Partial<CrossCheckItem>): CrossCheckItem {
  return {
    id: "cc-1",
    batchId: "b1",
    captureId: "cap-1",
    storeId: "ck-q1",
    storeName: "Circle K Q1",
    shelfName: "Kệ 1 (mát)",
    slotCode: "H1·C1",
    slotIdx: 0,
    sku: "Sting 330ml",
    aiState: "ok",
    confidence: 90,
    photoCells: ["ok"],
    beforeImageUrl: null,
    storeClaim: null,
    verdict: "Khớp",
    mismatchReason: null,
    scoredAt: "2026-03-12T09:00:00.000Z",
    isControlItem: false,
    expectedVerdict: null,
    ...overrides,
  }
}

describe("cross-check trust", () => {
  it("counts only store-fault reasons against the store", () => {
    expect(isStoreFaultReason("Dismiss bừa")).toBe(true)
    expect(isStoreFaultReason("AI đọc sai")).toBe(false)
    expect(isStoreFaultReason("Ảnh mờ/ô không đọc được")).toBe(false)
    expect(isStoreFaultReason(null)).toBe(false)
  })

  it("hides the score below the minimum sample and ignores unscored items", () => {
    const items = Array.from({ length: MIN_TRUST_SAMPLE - 1 }, (_, i) => item({ id: `cc-${i}` }))
    items.push(item({ id: "pending", verdict: "Chưa chấm" }))

    const snapshot = computeTrustSnapshot("ck-q1", items)

    expect(snapshot.sampleSize).toBe(MIN_TRUST_SAMPLE - 1)
    expect(snapshot.trustScore).toBe(null)
  })

  it("scores 100 minus the store-fault rate once the sample is large enough", () => {
    const items = Array.from({ length: MIN_TRUST_SAMPLE }, (_, i) =>
      item({
        id: `cc-${i}`,
        verdict: i < 3 ? "Lệch" : "Khớp",
        mismatchReason: i < 2 ? "Che khuất ô" : i === 2 ? "AI đọc sai" : null,
      }),
    )

    const snapshot = computeTrustSnapshot("ck-q1", items)

    expect(snapshot.sampleSize).toBe(MIN_TRUST_SAMPLE)
    expect(snapshot.matchCount).toBe(MIN_TRUST_SAMPLE - 3)
    expect(snapshot.storeFaultCount).toBe(2)
    expect(snapshot.storeFaultRate).toBe(7)
    expect(snapshot.trustScore).toBe(93)
  })
})
