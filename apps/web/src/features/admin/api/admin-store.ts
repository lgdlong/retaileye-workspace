import {
  type AdminUser,
  AdminUserSchema,
  type AuditLog,
  AuditLogSchema,
  type QrStatus,
  type Shelf,
  ShelfSchema,
  type Sku,
  SkuSchema,
  type Store,
  StoreSchema,
  type Thresholds,
  ThresholdsSchema,
} from "@retaileye/shared"
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_SHELVES,
  INITIAL_SKUS,
  INITIAL_STORES,
  INITIAL_THRESHOLDS,
  INITIAL_USERS,
} from "@/mock-data/admin/seed"

type Listener = () => void

function createAdminStore() {
  let stores: Store[] = INITIAL_STORES.map((item) => ({ ...item }))
  let users: AdminUser[] = INITIAL_USERS.map((item) => ({ ...item }))
  let shelves: Shelf[] = INITIAL_SHELVES.map((item) => ({ ...item }))
  let skus: Sku[] = INITIAL_SKUS.map((item) => ({ ...item }))
  let thresholds: Thresholds = { ...INITIAL_THRESHOLDS }
  let auditLogs: AuditLog[] = INITIAL_AUDIT_LOGS.map((item) => ({ ...item }))
  const listeners = new Set<Listener>()

  const notify = () => {
    for (const listener of listeners) {
      listener()
    }
  }

  return {
    subscribe(listener: Listener): () => void {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },

    listStores(): Store[] {
      return stores.map((item) => ({ ...item }))
    },

    listUsers(): AdminUser[] {
      return users.map((item) => ({ ...item }))
    },

    listShelves(): Shelf[] {
      return shelves.map((item) => ({ ...item }))
    },

    listSkus(): Sku[] {
      return skus.map((item) => ({ ...item }))
    },

    getThresholds(): Thresholds {
      return { ...thresholds }
    },

    listLogs(): AuditLog[] {
      return auditLogs.map((item) => ({ ...item }))
    },

    createStore(input: Store): Store {
      const parsed = StoreSchema.parse(input)
      stores = [parsed, ...stores]
      notify()
      return { ...parsed }
    },

    createUser(input: AdminUser): AdminUser {
      const parsed = AdminUserSchema.parse(input)
      if (users.some((item) => item.email.toLowerCase() === parsed.email.toLowerCase())) {
        throw new Error(`Email ${parsed.email} đã tồn tại`)
      }
      users = [parsed, ...users]
      notify()
      return { ...parsed }
    },

    createShelf(input: Shelf): Shelf {
      const parsed = ShelfSchema.parse(input)
      if (shelves.some((item) => item.code.toLowerCase() === parsed.code.toLowerCase())) {
        throw new Error(`Mã kệ ${parsed.code} đã tồn tại`)
      }
      shelves = [...shelves, parsed]
      notify()
      return { ...parsed }
    },

    updateShelfQrStatus(code: string, qrStatus: QrStatus): Shelf {
      const idx = shelves.findIndex((item) => item.code === code)
      if (idx === -1) {
        throw new Error(`Không tìm thấy kệ ${code}`)
      }
      const updated = ShelfSchema.parse({ ...shelves[idx]!, qrStatus })
      shelves = shelves.map((item, i) => (i === idx ? updated : item))
      notify()
      return { ...updated }
    },

    upsertSku(input: Sku): Sku {
      const parsed = SkuSchema.parse(input)
      const idx = skus.findIndex((item) => item.code === parsed.code)
      if (idx === -1) {
        skus = [parsed, ...skus]
      } else {
        skus = skus.map((item, i) => (i === idx ? parsed : item))
      }
      notify()
      return { ...parsed }
    },

    importSkus(inputs: readonly Sku[]): Sku[] {
      const parsed = SkuSchema.array().parse(inputs)
      for (const sku of parsed) {
        const idx = skus.findIndex((item) => item.code === sku.code)
        if (idx === -1) {
          skus = [sku, ...skus]
        } else {
          skus = skus.map((item, i) => (i === idx ? sku : item))
        }
      }
      notify()
      return parsed.map((item) => ({ ...item }))
    },

    deleteSku(code: string): void {
      const next = skus.filter((item) => item.code !== code)
      if (next.length === skus.length) {
        throw new Error(`Không tìm thấy SKU ${code}`)
      }
      skus = next
      notify()
    },

    updateThresholds(input: Thresholds): Thresholds {
      thresholds = ThresholdsSchema.parse(input)
      notify()
      return { ...thresholds }
    },

    appendLog(entry: AuditLog): AuditLog {
      const parsed = AuditLogSchema.parse(entry)
      auditLogs = [parsed, ...auditLogs]
      notify()
      return { ...parsed }
    },

    reset(): void {
      stores = INITIAL_STORES.map((item) => ({ ...item }))
      users = INITIAL_USERS.map((item) => ({ ...item }))
      shelves = INITIAL_SHELVES.map((item) => ({ ...item }))
      skus = INITIAL_SKUS.map((item) => ({ ...item }))
      thresholds = { ...INITIAL_THRESHOLDS }
      auditLogs = INITIAL_AUDIT_LOGS.map((item) => ({ ...item }))
      notify()
    },
  }
}

export const adminStore = createAdminStore()
