# Phase 3 — Store Manager Confirm/Dismiss & Chain Manager Link

**Commit:** `feat(manager): restore confirm/dismiss workflow and link chain dismissal rate`

## Context Links

- Report: `docs/reports/low-confidence-alert-flow-2026-12-11.md` (mục 3.2, 3.4, 4)
- Existing files:
  - `apps/web/src/features/store-manager/components/alerts-page.tsx`
  - `apps/web/src/features/store-manager/components/dismiss-alert-dialog.tsx`
  - `apps/web/src/features/store-manager/api/store.ts`
  - `apps/web/src/features/store-manager/api/use-manager-mutations.ts`
  - `apps/web/src/features/chain-manager/api/chain-store.ts`
  - `apps/web/src/features/chain-manager/components/quality-page.tsx`

## Overview

- **Date:** 2026-12-11 | **Priority:** P1 | **Status:** pending
- Khôi phục nút **`Xác nhận` (`Confirm`)** cho các alert `pending_review` ở Store Manager theo đúng `docs/dky2.docx`, kết hợp xử lý _after-photo_ sớm và chống trùng task. Đồng thời nối dữ liệu `Dismiss` (lý do + ảnh) sang màn Chain Manager.

## Key Insights

- `alerts-page.tsx` hiện chỉ có `Bỏ qua` và `Lật lại`, đã bỏ nút `Xác nhận`. Cần đưa `Xác nhận` trở lại **chỉ cho `pending_review`**.
- `chain-store.ts` hiện đọc tỷ lệ bác bỏ tĩnh (`dismissal: 4, 9, 22`) từ seed, chưa đọc từ `alertResolutionsStore`.

## Requirements

- **Store Manager `Confirm` (`confirmAlert`):**
  - Đổi `reviewStatus = "confirmed"`, ghi `resolvedBy`, `resolvedAt`.
  - Nếu `afterCapturePassed === true` → tạo task ở trạng thái `Hoàn thành` ngay (`closed`), không làm phiền Staff.
  - Nếu chưa có _after-photo_ đạt → kiểm tra `hasOpenTaskForCell(tasks, alert.shelf, alert.slot)`: chưa có mới tạo 1 task `Đang mở`; có rồi thì không tạo trùng.
- **Store Manager `Dismiss` (`dismissAlert`):**
  - Mở `dismiss-alert-dialog.tsx` bắt buộc chọn lý do (+ ghi chú khi chọn _Khác_).
  - Đặt `reviewStatus = "dismissed"`, `resolutionStatus = "Bỏ qua"`, giữ nguyên bản ghi trong tab `Đã xử lý`.
- **Chain Manager link:**
  - `chain-store.ts` / `quality-page.tsx` đọc danh sách alert đã `dismissed` từ `alertResolutionsStore` (thay số tĩnh cho cửa hàng hiện tại) và hiển thị kèm lý do bác bỏ khi rà soát / chấm chéo.

## Related Code Files

- `apps/web/src/mock-data/alert-resolutions.ts`
- `apps/web/src/features/store-manager/api/store.ts`
- `apps/web/src/features/store-manager/api/use-manager-mutations.ts`
- `apps/web/src/features/store-manager/components/alerts-page.tsx`
- `apps/web/src/features/chain-manager/api/chain-store.ts`
- `apps/web/src/features/chain-manager/components/quality-page.tsx`
- `apps/web/tests/unit/store-manager/store-manager.test.tsx`
- `apps/web/tests/unit/store-manager/seed.test.ts`
- `apps/web/tests/unit/chain-manager/chain-manager.test.tsx`

## Implementation Steps

1. Thêm `confirmAlert` vào `alertResolutionsStore` và `store-manager/api/store.ts` (xử lý 2 nhánh: có _after-photo_ đạt → đóng ngay; chưa có → kiểm tra `hasOpenTaskForCell` rồi mới tạo 1 task `Đang mở`).
2. Thêm mutation `useConfirmAlertMutation` và khôi phục nút `Xác nhận` cho alert `pending_review` trong `alerts-page.tsx`.
3. Nối tập alert `dismissed` từ `alertResolutionsStore` sang `chain-store.ts` (hiển thị tỷ lệ bác bỏ thật + lý do bác bỏ trong `quality-page.tsx`).
4. Cập nhật unit tests (`store-manager.test.tsx`, `seed.test.ts`, `chain-manager.test.tsx`).
5. Chạy full verification suite từ root (`fmt`, `check`, `test`, `build --filter=web`, `fmt:check`).

## Todo

- [ ] `confirmAlert` + early after-photo auto-close + task dedup.
- [ ] Khôi phục nút `Xác nhận` trong `alerts-page.tsx`.
- [ ] Nối `dismissed` alerts + lý do sang `chain-manager`.
- [ ] Cập nhật tests cho `store-manager` và `chain-manager`.
- [ ] Chạy full pre-completion verification checklist.

## Success Criteria

- `Confirm` alert đã có _after-photo_ đạt → task đóng ngay, không sinh task mới.
- `Confirm` alert chưa có _after-photo_ → sinh tối đa 1 task `Đang mở` cho ô đó.
- `Dismiss` lưu lý do/ghi chú, giữ nguyên bản ghi, và phản ánh ngay sang màn Chain Manager.
- Toàn bộ `bun run check`, `bun run test`, `bun run build --filter=web`, `bun run fmt:check` xanh.

## Risk Assessment

- Cần tuân thủ ranh giới feature trong `AGENTS.md`: `store-manager` và `chain-manager` cùng đọc qua shared mock-data `apps/web/src/mock-data/alert-resolutions.ts`, không import chéo internals giữa hai feature.

## Security Considerations

- Giữ nguyên phân quyền RBAC: Staff chỉ thao tác trên cửa hàng mình và không có quyền `Dismiss`; Store Manager chỉ duyệt alert thuộc cửa hàng mình; Chain Manager xem toàn chuỗi.
