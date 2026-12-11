# Phase 2 — Staff Non-Blocking Flow & Early After-Photo (Web + Mobile)

**Commit:** `feat(staff): replace self-dismiss with non-blocking low-confidence flow`

## Context Links

- Report: `docs/reports/low-confidence-alert-flow-2026-12-11.md` (mục 3.1, 3.4)
- Existing files:
  - `apps/web/src/mock-data/alert-resolutions.ts`
  - `apps/web/src/features/staff/api/staff-store.ts`
  - `apps/web/src/features/staff/components/analysis-page.tsx`
  - `apps/mobile/src/features/staff/api/staff-store.ts`
  - `apps/mobile/src/features/staff/components/analysis-screen.tsx`

## Overview

- **Date:** 2026-12-11 | **Priority:** P1 | **Status:** pending
- Loại bỏ quyền tự `Dismiss` (`Máy đọc sai`) của Staff; thay bằng trải nghiệm **không chặn** cho ô `confidence < 75` (`pending_review`):
  - Hiển thị nhãn _"AI chưa chắc (Độ tin cậy thấp)"_.
  - Staff thấy lỗi thật → sửa/châm và chụp _after-photo_ sẵn (lưu `afterCaptureId` + `afterCapturePassed` vào `Alert`).
  - Staff thấy kệ ổn → bỏ qua sang kệ khác (không chụp _after-photo_, không tự `Dismiss`).
  - Lượt chụp định kỳ / `Spot Audit` đóng ngay khi chụp đủ ảnh kệ.

## Key Insights

- `apps/web/src/features/staff/components/analysis-page.tsx` và `apps/mobile/.../analysis-screen.tsx` đang có nút `"Máy đọc sai"` + dialog lý do (từ plan cũ). Cần gỡ bỏ để đúng `dky2.docx`.
- `alertResolutionsStore` (`apps/web/src/mock-data/alert-resolutions.ts`) đã là cầu nối chung giữa Staff và Store Manager trên web — chỉ cần thêm method `recordEarlyAfterPhoto`.

## Requirements

- **Web (`analysis-page.tsx`):**
  - Gỡ nút & dialog `"Máy đọc sai"`.
  - Ô `confidence < 75`: hiện badge cảnh báo _"AI chưa chắc"_ + nút _"Châm/Sửa & chụp After"_ (gắn `afterCaptureId` vào `alertResolutionsStore`) hoặc _"Báo hết kho"_. Không bắt buộc thao tác nếu kệ ổn.
- **Mobile (`analysis-screen.tsx`):**
  - Gỡ nút/sheet `"Máy đọc sai"`.
  - Đồng bộ nhãn _"AI chưa chắc"_ và nút chụp _after-photo_ sớm.
- **Shared Web Store (`alert-resolutions.ts`):**
  - Thêm `recordEarlyAfterPhoto({ shelf, pos, afterCaptureId, passed, by })` giữ `reviewStatus = "pending_review"` nhưng lưu sẵn ảnh _after_ để Manager bấm `Confirm` là đóng task ngay.

## Related Code Files

- `apps/web/src/mock-data/alert-resolutions.ts`
- `apps/web/src/features/staff/api/staff-store.ts`
- `apps/web/src/features/staff/api/use-staff-mutations.ts`
- `apps/web/src/features/staff/components/analysis-page.tsx`
- `apps/mobile/src/features/staff/api/staff-store.ts`
- `apps/mobile/src/features/staff/api/use-staff-mutations.ts`
- `apps/mobile/src/features/staff/components/analysis-screen.tsx`
- `apps/web/tests/unit/staff/staff.test.tsx`

## Implementation Steps

1. Thêm `recordEarlyAfterPhoto` vào `alertResolutionsStore` và mutation tương ứng ở `staff-store.ts` / `use-staff-mutations.ts`.
2. Cập nhật `analysis-page.tsx` (web): gỡ `"Máy đọc sai"`, thêm badge _"AI chưa chắc"_ và hành động chụp _after-photo_ sớm cho ô `confidence < 75`.
3. Cập nhật `analysis-screen.tsx` (mobile): đồng bộ hành vi tương tự web.
4. Cập nhật `apps/web/tests/unit/staff/staff.test.tsx` kiểm tra không còn nút tự `Dismiss` ở Staff và có thể gắn _after-photo_ sớm cho ô tin cậy thấp.
5. Chạy verification (web + mobile check).

## Todo

- [ ] `recordEarlyAfterPhoto` trong `alert-resolutions.ts` & `staff-store.ts`.
- [ ] Cập nhật `analysis-page.tsx` (web).
- [ ] Cập nhật `analysis-screen.tsx` (mobile).
- [ ] Cập nhật unit test `staff.test.tsx`.
- [ ] Chạy check, test, build web & check mobile.

## Success Criteria

- Staff không thể tự `Dismiss` cảnh báo.
- Staff có thể hoàn tất lượt chụp / `Spot Audit` mà không bị chặn bởi ô `pending_review`.
- Ảnh _after-photo_ sớm được lưu gắn với alert `pending_review`.

## Risk Assessment

- Mobile và web dùng 2 local store riêng (mock mode); cần đảm bảo parity hành vi UI/state giữa `analysis-page.tsx` và `analysis-screen.tsx`.
