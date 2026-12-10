# Phase 1 — Shared schema & mock data

**Priority:** P1 · **Status:** pending · **Effort:** 2h · **Blocks:** phase 2–7

## Context Links

- `packages/shared/src/schemas/auth.ts`, `common.ts`, `index.ts`; `packages/shared/src/types/index.ts`
- `packages/shared/tests/schemas.test.ts`
- `apps/web/src/mocks/users.ts`, `apps/web/tests/ui/auth-flow.spec.ts`
- Seed gốc: `mock-ui/admin/app.js:13-147`
- Quyết định: [decisions-ui-authority.md](./decisions-ui-authority.md) (mục #17, #10–#12 ảnh hưởng schema)

## Overview

Định nghĩa DTO Zod một lần trong `packages/shared`; dựng store giả trong RAM có validate seed.
Không tạo endpoint `@retaileye/api-client` nào (backend chưa có → dead code).

## Requirements

1. `UserRoleSchema` = `ADMIN | CHAIN_MANAGER | STORE_MANAGER | STAFF`; `MANAGER` → `STORE_MANAGER`.
2. Schema mới: `StoreSchema`, `ShelfSchema`, `SkuSchema`, `ThresholdsSchema`, `AuditLogSchema` (+ enum trạng thái).
3. Type suy ra bằng `z.infer` trong `types/index.ts`; export ở `schemas/index.ts`.
4. Seed = đúng dữ liệu mock (3 cửa hàng, 5 người dùng, 3 kệ, 4 SKU, 4 ngưỡng, 6 log), parse qua schema lúc module load. Chuyển nhãn display → enum máy đọc: `Hoạt động/Tạm dừng` → `active/paused`, `Mát/Khô` → `chilled/dry`, `Đã in/Chưa in` → `printed/pending`; vai trò `Store Staff/Store Manager/Chain Manager/System Admin` → `STAFF/STORE_MANAGER/CHAIN_MANAGER/ADMIN`.
5. Store giả có: `list*/create*/update*/delete*/appendLog/importSkus/updateThresholds` + `subscribe()` để Query invalidate.

## Related Code Files

**Modify**

- `packages/shared/src/schemas/auth.ts` — enum 4 vai trò
- `packages/shared/src/schemas/index.ts`, `packages/shared/src/types/index.ts`
- `apps/web/src/mocks/users.ts` — role `STORE_MANAGER`, thêm 1 user `CHAIN_MANAGER`
- `apps/web/tests/ui/auth-flow.spec.ts:37`, `packages/shared/tests/schemas.test.ts:35`

**Create**

- `packages/shared/src/schemas/admin.ts`
- `apps/web/src/mocks/admin/seed.ts`
- `apps/web/src/mocks/admin/store.ts`

## Architecture

```ts
// packages/shared/src/schemas/admin.ts
// Giá trị máy đọc (DTO sau này); nhãn tiếng Việt map ở component, không nằm trong schema.
export const StoreStatusSchema = z.enum(["active", "paused"])
export const StoreSchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  address: z.string().min(1),
  shelvesCount: z.number().int().min(0),
  status: StoreStatusSchema,
})

export const ShelfTypeSchema = z.enum(["chilled", "dry"])
export const QrStatusSchema = z.enum(["printed", "pending"])
export const ShelfSchema = z.object({
  code: z.string().min(1),
  store: z.string().min(1),
  type: ShelfTypeSchema,
  slots: z.number().int().min(1).max(200),
  qrStatus: QrStatusSchema,
})

export const SkuSchema = z.object({
  code: z.string().regex(/^SP-\d{3,}$/),
  barcode: z.string().regex(/^\d{8}$|^\d{12,14}$/), // checksum kiểm ở lib/gtin
  name: z.string().min(1),
  group: z.string().min(1),
  volume: z.string().min(1),
  hasPhoto: z.boolean(),
  abbr: z.string().min(1).max(3),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
})

export const ThresholdsSchema = z.object({
  minFacings: z.number().int().min(1).max(20),
  minConfidence: z.number().int().min(50).max(99),
  maxDismissal: z.number().int().min(1).max(50),
  targetCoverage: z.number().int().min(50).max(100),
})

export const AuditLogSchema = z.object({
  time: z.string().min(1),
  actor: z.string().min(1),
  action: z.string().min(1),
})
```

Nhãn hiển thị (UI, không đưa vào DTO):

```ts
// features/admin/lib/labels.ts
export const STORE_STATUS_LABEL = { active: "Hoạt động", paused: "Tạm dừng" } as const
export const SHELF_TYPE_LABEL = { chilled: "Mát", dry: "Khô" } as const
export const QR_STATUS_LABEL = { printed: "Đã in", pending: "Chưa in" } as const
```

`store.ts`: object `adminStore` giữ mảng trong closure; mỗi mutation gọi `notify()`; `getSnapshot` trả mảng đã copy.
Query hook (phase 2) dùng `adminStore.list*()` làm `queryFn`; mutation gọi method → `queryClient.invalidateQueries`.

## Implementation Steps

1. Sửa `UserRoleSchema`; sửa 3 fixture/test đang dùng `"MANAGER"`.
2. Viết `admin.ts`, export ở `schemas/index.ts`, thêm type ở `types/index.ts`.
3. Viết `seed.ts` (copy giá trị từ `mock-ui/admin/app.js` nhưng dịch nhãn display sang enum theo Requirements 4), parse bằng `z.array(...).parse(...)`.
4. Viết `store.ts` với API: `listStores/listUsers/listShelves/listSkus/getThresholds/listLogs/createStore/createUser/createShelf/upsertSku/deleteSku/updateThresholds/appendLog`.
5. `bun install` không cần; không thêm dependency ở phase này.

## Todo List

- [ ] Enum 4 vai trò + cập nhật fixture/test
- [ ] `admin.ts` schemas + export + types
- [ ] `seed.ts` validate
- [ ] `store.ts` CRUD + subscribe
- [ ] `bun run check`, `bun run test`

## Success Criteria

- `bun run check` pass toàn repo; `bun run test` pass (`MOCK_USERS` vẫn parse).
- Import `adminStore` trong một script tạm: `listShelves()` trả 3 phần tử, `createShelf` trùng mã ném lỗi.
- Seed sai kiểu (vd `slots: "12"`) làm module ném lỗi ngay khi load.

## Risk Assessment

| Rủi ro                                  | Giảm thiểu                                           |
| --------------------------------------- | ---------------------------------------------------- |
| Đổi enum làm vỡ test UI auth            | Chạy `bun run test:ui` sau khi sửa fixture           |
| Seed hard-code `"12/03"` lệch khi mở A5 | Chấp nhận (giống mock); ghi chú trong seed           |
| Store giả không reactive                | `notify()` gọi `invalidateQueries` thay vì tự render |

## Security Considerations

- Không log barcode/email ra console.
- Store giả chỉ dùng dev/mock; không đưa vào `dist` ngoài bundle của SPA (chấp nhận vì mock build).

## Next Steps

Phase 2 dựng shell + route; phase 3 trở đi dùng `adminStore` qua hook.
