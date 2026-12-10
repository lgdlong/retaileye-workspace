import type {
  AdminUser,
  AuditLog,
  QrStatus,
  Shelf,
  Sku,
  Store,
  Thresholds,
} from "@retaileye/shared"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { adminStore } from "./admin-store"
import { ADMIN_UI } from "@/mock-data/admin/ui"
import { formatAuditTime } from "../lib/format"
import { adminKeys } from "./keys"

export function useCreateStoreMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: Store) => adminStore.createStore(input),
    onSuccess: (created) => {
      adminStore.appendLog({
        time: formatAuditTime(),
        actor: ADMIN_UI.auditActor,
        action: `thêm cửa hàng ${created.name}`,
      })
      void queryClient.invalidateQueries({ queryKey: adminKeys.stores() })
      void queryClient.invalidateQueries({ queryKey: adminKeys.logs() })
    },
  })
}

export function useCreateUserMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: AdminUser) => adminStore.createUser(input),
    onSuccess: (created) => {
      adminStore.appendLog({
        time: formatAuditTime(),
        actor: ADMIN_UI.auditActor,
        action: `thêm người dùng ${created.name}`,
      })
      void queryClient.invalidateQueries({ queryKey: adminKeys.users() })
      void queryClient.invalidateQueries({ queryKey: adminKeys.logs() })
    },
  })
}

export function useCreateShelfMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: Shelf) => adminStore.createShelf(input),
    onSuccess: (created) => {
      adminStore.appendLog({
        time: formatAuditTime(),
        actor: ADMIN_UI.auditActor,
        action: `tạo kệ ${created.code}`,
      })
      void queryClient.invalidateQueries({ queryKey: adminKeys.shelves() })
      void queryClient.invalidateQueries({ queryKey: adminKeys.logs() })
    },
  })
}

export function useUpdateShelfQrStatusMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ code, qrStatus }: { code: string; qrStatus: QrStatus }) =>
      adminStore.updateShelfQrStatus(code, qrStatus),
    onSuccess: (updated) => {
      adminStore.appendLog({
        time: formatAuditTime(),
        actor: ADMIN_UI.auditActor,
        action: `in mã QR ${updated.code}`,
      })
      void queryClient.invalidateQueries({ queryKey: adminKeys.shelves() })
      void queryClient.invalidateQueries({ queryKey: adminKeys.logs() })
    },
  })
}

export function useUpsertSkuMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ sku, isNew }: { sku: Sku; isNew: boolean }) => ({
      saved: adminStore.upsertSku(sku),
      isNew,
    }),
    onSuccess: ({ saved, isNew }) => {
      adminStore.appendLog({
        time: formatAuditTime(),
        actor: ADMIN_UI.auditActor,
        action: isNew ? `thêm SKU ${saved.code}` : `cập nhật SKU ${saved.code}`,
      })
      void queryClient.invalidateQueries({ queryKey: adminKeys.skus() })
      void queryClient.invalidateQueries({ queryKey: adminKeys.logs() })
    },
  })
}

export function useImportSkusMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (inputs: readonly Sku[]) => adminStore.importSkus(inputs),
    onSuccess: (imported) => {
      adminStore.appendLog({
        time: formatAuditTime(),
        actor: ADMIN_UI.auditActor,
        action: `import ${imported.length} SKU từ CSV`,
      })
      void queryClient.invalidateQueries({ queryKey: adminKeys.skus() })
      void queryClient.invalidateQueries({ queryKey: adminKeys.logs() })
    },
  })
}

export function useDeleteSkuMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (code: string) => {
      adminStore.deleteSku(code)
      return code
    },
    onSuccess: (code) => {
      adminStore.appendLog({
        time: formatAuditTime(),
        actor: ADMIN_UI.auditActor,
        action: `xoá SKU ${code}`,
      })
      void queryClient.invalidateQueries({ queryKey: adminKeys.skus() })
      void queryClient.invalidateQueries({ queryKey: adminKeys.logs() })
    },
  })
}

export function useUpdateThresholdsMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: Thresholds) => adminStore.updateThresholds(input),
    onSuccess: (updated) => {
      adminStore.appendLog({
        time: ADMIN_UI.auditThresholdsTime,
        actor: ADMIN_UI.auditActor,
        action: `cập nhật ngưỡng hệ thống (số lượng ≥ ${updated.minFacings}, tin cậy ≥ ${updated.minConfidence}%, bỏ qua ≤ ${updated.maxDismissal}%, độ phủ ≥ ${updated.targetCoverage}%)`,
      })
      void queryClient.invalidateQueries({ queryKey: adminKeys.thresholds() })
      void queryClient.invalidateQueries({ queryKey: adminKeys.logs() })
    },
  })
}

export function useAppendAuditLogMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (entry: AuditLog) => adminStore.appendLog(entry),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.logs() })
    },
  })
}
