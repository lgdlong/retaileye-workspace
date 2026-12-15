import { describe, expect, it } from "bun:test"
import {
  countsAsChecked,
  deriveQueueTab,
  findOpenTaskForCell,
  hasOpenTaskForCell,
  isAuditAttentionAlert,
  isLowConfidence,
} from "./alerts"

describe("alerts utils", () => {
  it("treats Bỏ qua, Lật lại, hệ thống nhận diện sai, and dismissed as not checked", () => {
    expect(countsAsChecked({ resolutionStatus: "Bỏ qua" })).toBe(false)
    expect(countsAsChecked({ resolutionStatus: "Lật lại" })).toBe(false)
    expect(countsAsChecked({ resolutionStatus: "hệ thống nhận diện sai" })).toBe(false)
    expect(countsAsChecked({ resolutionStatus: "Mở", reviewStatus: "dismissed" })).toBe(false)
    expect(countsAsChecked({ resolutionStatus: "Đã châm" })).toBe(true)
    expect(countsAsChecked({ resolutionStatus: "Hết kho" })).toBe(true)
    expect(countsAsChecked({ resolutionStatus: "Mở" })).toBe(true)
  })

  it("derives queue tab correctly including pending_review", () => {
    expect(deriveQueueTab({ resolutionStatus: "Mở" })).toBe("needs_action")
    expect(deriveQueueTab({ resolutionStatus: "Hết kho" })).toBe("needs_action")
    expect(deriveQueueTab({ resolutionStatus: "Lật lại" })).toBe("needs_action")
    expect(deriveQueueTab({ resolutionStatus: "Đã châm", reviewStatus: "pending_review" })).toBe(
      "needs_action",
    )
    expect(deriveQueueTab({ resolutionStatus: "Đã châm" })).toBe("resolved")
    expect(deriveQueueTab({ resolutionStatus: "hệ thống nhận diện sai" })).toBe("resolved")
    expect(deriveQueueTab({ resolutionStatus: "Bỏ qua" })).toBe("resolved")
  })

  it("flags low-confidence, dismissed, ai_wrong, and overturned alerts for audit", () => {
    expect(isLowConfidence(74)).toBe(true)
    expect(isLowConfidence(75)).toBe(false)
    expect(isAuditAttentionAlert({ confidence: 65, resolutionStatus: "Đã châm" })).toBe(true)
    expect(
      isAuditAttentionAlert({ confidence: 92, resolutionStatus: "Mở", reviewStatus: "dismissed" }),
    ).toBe(true)
    expect(
      isAuditAttentionAlert({ confidence: 92, resolutionStatus: "hệ thống nhận diện sai" }),
    ).toBe(true)
    expect(isAuditAttentionAlert({ confidence: 92, resolutionStatus: "Lật lại" })).toBe(true)
    expect(isAuditAttentionAlert({ confidence: 92, resolutionStatus: "Đã châm" })).toBe(false)
  })

  it("deduplicates open tasks per shelf cell", () => {
    const tasks = [
      { target: "K2 — H1·C3", status: "Đang mở" as const },
      { target: "K1 — H2·C1", status: "Hoàn thành" as const },
    ]
    expect(hasOpenTaskForCell(tasks, "K2 Sữa tươi", "H1·C3")).toBe(true)
    expect(hasOpenTaskForCell(tasks, "K1 Nước ngọt", "H2·C1")).toBe(false)
    expect(hasOpenTaskForCell(tasks, "K2 Sữa tươi", "H1·C4")).toBe(false)
  })

  it("does not cross-match different Kệ shelves with the same slot", () => {
    const tasks = [{ target: "Kệ 1 (mát) · H1·C2 — Sting 330ml", status: "Đang mở" as const }]
    expect(hasOpenTaskForCell(tasks, "Kệ 3 (mát)", "H1·C2")).toBe(false)
    expect(hasOpenTaskForCell(tasks, "Kệ 1 (mát)", "H1·C2")).toBe(true)
  })

  it("matches structured shelf and slot before target text", () => {
    const tasks = [
      {
        target: "Kệ 3 (mát) · H2·C2 — Sting 330ml",
        status: "Đang mở" as const,
        shelf: "Kệ 3 (mát)",
        slot: "H2·C2",
      },
    ]
    expect(findOpenTaskForCell(tasks, "Kệ 3 (mát)", "H2·C2")).toBe(tasks[0])
    expect(hasOpenTaskForCell(tasks, "Kệ 3 (mát)", "H2·C1")).toBe(false)
  })
})
