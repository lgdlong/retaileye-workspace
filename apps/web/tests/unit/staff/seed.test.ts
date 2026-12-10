import { beforeEach, describe, expect, it } from "vitest"
import { resetStaffStore, staffStore } from "@/features/staff/api/staff-store"
import {
  STAFF_ALERTS,
  STAFF_BASE_CELLS,
  STAFF_NOTIFICATIONS,
  STAFF_SHELVES,
  STAFF_SHIFTS,
} from "@/mock-data/staff/seed"

describe("staff seed & mock store", () => {
  beforeEach(() => {
    resetStaffStore()
  })

  it("keeps seed counts stable", () => {
    expect(STAFF_SHELVES).toHaveLength(4)
    expect(STAFF_BASE_CELLS).toHaveLength(12)
    expect(STAFF_SHIFTS.today).toHaveLength(3)
    expect(STAFF_SHIFTS.week).toHaveLength(2)
    expect(STAFF_ALERTS).toHaveLength(4)
    expect(STAFF_NOTIFICATIONS).toHaveLength(2)
  })

  it("builds 12 cells per shelf with planogram variants matching mock", () => {
    for (const shelf of STAFF_SHELVES) {
      expect(staffStore.cellsFor(shelf.id)).toHaveLength(12)
    }

    const ke1 = staffStore.cellsFor("Kệ 1")
    const ke1H1C1 = ke1.find((c) => c.pos === "H1·C1")
    expect(ke1H1C1?.status).toBe("ok")
    expect(ke1H1C1?.sku).toBe("Aquafina 500ml")
    expect(ke1.filter((c) => c.status === "wrong")).toHaveLength(1)

    const ke2 = staffStore.cellsFor("Kệ 2")
    const ke2H1C2 = ke2.find((c) => c.pos === "H1·C2")
    expect(ke2H1C2?.status).toBe("low")
    expect(ke2H1C2?.sku).toBe("Revive")
    expect(ke2H1C2?.facing).toBe("1/4")
    expect(ke2H1C2?.conf).toBe(80)

    const ke4 = staffStore.cellsFor("Kệ 4")
    expect(ke4.filter((c) => c.status === "unchecked")).toHaveLength(2)
    expect(ke4.filter((c) => c.status === "empty" || c.status === "wrong")).toHaveLength(0)
  })

  it("matches every alert a1-a4 to its corresponding shelf cell sku and status", () => {
    for (const alert of STAFF_ALERTS) {
      const cells = staffStore.cellsFor(alert.shelf)
      const cell = cells.find((c) => c.pos === alert.pos)
      expect(cell).toBeDefined()
      expect(cell?.sku).toBe(alert.sku)
      expect(cell?.status).toBe(alert.status)
    }
  })

  it("keeps unchecked cells on first capture and resolves them only on reshoot", () => {
    staffStore.markShelfCaptured("Kệ 4")
    let ke4 = staffStore.cellsFor("Kệ 4")
    expect(ke4.filter((c) => c.status === "unchecked")).toHaveLength(2)

    staffStore.markShelfCaptured("Kệ 4")
    ke4 = staffStore.cellsFor("Kệ 4")
    expect(ke4.filter((c) => c.status === "unchecked")).toHaveLength(0)
    const h3c3 = ke4.find((c) => c.pos === "H3·C3")
    expect(h3c3?.status).toBe("ok")
    expect(h3c3?.facing).toBe("4/4")
    expect(h3c3?.conf).toBe(88)
  })

  it("dedupes openTasks by shelf + pos when shelf is captured", () => {
    staffStore.markShelfCaptured("Kệ 3")
    const tasks = staffStore.openTasks()
    const ke3H2C2 = tasks.filter((t) => t.shelf === "Kệ 3" && t.pos === "H2·C2")
    expect(ke3H2C2).toHaveLength(1)
    expect(ke3H2C2[0]?.backTo).toBe("s4")
    // Kệ 3 also has H3·C1 (wrong) and H3·C2 (empty) without pending alerts -> backTo "s3"
    const ke3H3C1 = tasks.find((t) => t.shelf === "Kệ 3" && t.pos === "H3·C1")
    expect(ke3H3C1?.backTo).toBe("s3")
  })
})
