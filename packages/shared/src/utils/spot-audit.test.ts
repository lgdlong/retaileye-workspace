import { describe, expect, it } from "bun:test"
import type { SpotAudit } from "../types"
import { acceptTask, canAccept, completeTask, deriveExpiry } from "./spot-audit"

function makeTask(overrides: Partial<SpotAudit> = {}): SpotAudit {
  return {
    id: "sa-test",
    store: "Circle K Q1",
    shelf: "Kệ 1, Kệ 2",
    shelves: ["Kệ 1", "Kệ 2"],
    timeSlot: "14:00–16:00",
    deadline: "12/03 16:00",
    deadlineIso: "2026-12-11T16:00:00.000Z",
    note: null,
    status: "Mở",
    assignee: null,
    acceptedAt: null,
    completedAt: null,
    overdueReason: null,
    capturedShelves: [],
    badge: "badge-info",
    ...overrides,
  }
}

describe("spot-audit state machine", () => {
  const beforeDeadline = new Date("2026-12-11T15:00:00.000Z")
  const afterDeadline = new Date("2026-12-11T17:00:00.000Z")

  it("allows first staff to accept an open task and blocks second staff", () => {
    const task = makeTask()
    expect(canAccept(task, beforeDeadline)).toBe(true)

    const first = acceptTask(task, "Nguyễn Văn A", beforeDeadline)
    expect(first.ok).toBe(true)
    if (!first.ok) return

    expect(first.task.status).toBe("Đã nhận")
    expect(first.task.assignee).toBe("Nguyễn Văn A")
    expect(canAccept(first.task, beforeDeadline)).toBe(false)

    const second = acceptTask(first.task, "Trần Thị B", beforeDeadline)
    expect(second.ok).toBe(false)
    if (!second.ok) {
      expect(second.reason).toBe("Đã có người nhận")
    }
  })

  it("completes an accepted task only when all shelves are captured", () => {
    const accepted = makeTask({
      status: "Đã nhận",
      assignee: "Nguyễn Văn A",
      capturedShelves: ["Kệ 1"],
    })
    const incomplete = completeTask(accepted, beforeDeadline)
    expect(incomplete.ok).toBe(false)

    const ready = { ...accepted, capturedShelves: ["Kệ 1", "Kệ 2"] }
    const done = completeTask(ready, beforeDeadline)
    expect(done.ok).toBe(true)
    if (done.ok) {
      expect(done.task.status).toBe("Hoàn tất")
      expect(done.task.overdueReason).toBe("none")
    }
  })

  it("derives Quá hạn with no_accept when open task passes deadline", () => {
    const task = makeTask()
    const expired = deriveExpiry(task, afterDeadline)
    expect(expired.status).toBe("Quá hạn")
    expect(expired.overdueReason).toBe("no_accept")
  })

  it("derives Quá hạn with not_completed when accepted task passes deadline", () => {
    const task = makeTask({ status: "Đã nhận", assignee: "Nguyễn Văn A" })
    const expired = deriveExpiry(task, afterDeadline)
    expect(expired.status).toBe("Quá hạn")
    expect(expired.overdueReason).toBe("not_completed")
  })
})
