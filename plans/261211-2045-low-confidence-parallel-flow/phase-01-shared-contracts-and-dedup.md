# Phase 1 — Shared Contracts, Early After-Photo & Task Deduplication

**Commit:** `feat(shared): support pending_review, early after-photo and task dedup`

## Context Links

- Report: `docs/reports/low-confidence-alert-flow-2026-12-11.md` (mục 3.1, 3.2, 3.4)
- Existing files:
  - `packages/shared/src/schemas/store-manager.ts`
  - `packages/shared/src/utils/alerts.ts`
  - `packages/shared/src/utils/alerts.test.ts`

## Overview

- **Date:** 2026-12-11 | **Priority:** P1 | **Status:** pending
- Chuẩn hóa schema và helper dùng chung ở `@retaileye/shared` để hỗ trợ:
  1. Trạng thái duyệt của Alert (`auto_confirmed | pending_review | confirmed | dismissed`).
  2. Lưu `afterCaptureId` / `afterCapturePassed` khi Staff chủ động sửa và chụp _after-photo_ trước khi Store Manager duyệt.
  3. Luật chống trùng `Restocking Task` theo ô kệ (`shelf` + `slot`).

## Key Insights

- Hiện `AlertSchema` đã có `resolutionStatus`, `resolvedBy`, `resolvedAt`, `resolutionReason`, `sourceCaptureId`, nhưng thiếu trạng thái `reviewStatus` tách bạch vòng đời duyệt (`pending_review` vs `confirmed`/`dismissed`) và thiếu trường gắn _after-photo_ sớm.
- `packages/shared/src/utils/alerts.ts` hiện coi `"Máy đọc sai"` là status hợp lệ trong `UNCHECKED_STATUSES`; cần giữ tương thích ngược nếu seed cũ còn dùng hoặc chuyển sạch sang `"Bỏ qua"` (`dismissed`).

## Requirements

- `AlertReviewStatusSchema = z.enum(["auto_confirmed", "pending_review", "confirmed", "dismissed"])`.
- `AlertSchema` bổ sung:
  - `reviewStatus: AlertReviewStatusSchema.default("auto_confirmed")`
  - `afterCaptureId: z.string().nullable().optional()`
  - `afterCapturePassed: z.boolean().nullable().optional()`
- `packages/shared/src/utils/alerts.ts` bổ sung:
  - `hasOpenTaskForCell(tasks, shelf, slot)`: trả `true` nếu đã có task `Đang mở` cho ô đó (chống đẻ task trùng khi Manager `Confirm`).
  - Cập nhật `deriveQueueTab`: `pending_review` luôn nằm ở tab `needs_action` (`Cần xử lý`) để Store Manager duyệt `Confirm`/`Dismiss`.
  - Cập nhật `countsAsChecked`: trả `false` cho `reviewStatus === "dismissed"` hoặc `resolutionStatus === "Bỏ qua"` / `"Lật lại"`.

## Related Code Files

- `packages/shared/src/schemas/store-manager.ts`
- `packages/shared/src/utils/alerts.ts`
- `packages/shared/src/utils/alerts.test.ts`

## Implementation Steps

1. Thêm `AlertReviewStatusSchema` và 3 field (`reviewStatus`, `afterCaptureId`, `afterCapturePassed`) vào `AlertSchema` trong `packages/shared/src/schemas/store-manager.ts`.
2. Cập nhật `deriveQueueTab`, `countsAsChecked`, `isAuditAttentionAlert` và thêm `hasOpenTaskForCell` trong `packages/shared/src/utils/alerts.ts`.
3. Viết unit test đầy đủ trong `packages/shared/src/utils/alerts.test.ts` cho: `pending_review` vào `needs_action`, `dismissed` tính là `not_checked`, và `hasOpenTaskForCell` chống trùng task.
4. Chạy `bun run check` và `bun run test` cho `packages/shared`.

## Todo

- [ ] Cập nhật `AlertSchema` (`reviewStatus`, `afterCaptureId`, `afterCapturePassed`).
- [ ] Cập nhật `alerts.ts` (`deriveQueueTab`, `countsAsChecked`, `hasOpenTaskForCell`).
- [ ] Thêm unit test `alerts.test.ts`.
- [ ] Chạy check & test xanh.

## Success Criteria

- `packages/shared` build/typecheck xanh, test `alerts.test.ts` pass 100%.

## Risk Assessment

- Seed hiện tại (`apps/web/src/mock-data/store-manager/seed.ts`) có thể chưa gán `reviewStatus` → đặt `.default("auto_confirmed")` ở Zod schema để không vỡ dữ liệu cũ.
