# Phase 2 — Duyệt cảnh báo và điểm tin cậy

**Commit:** `feat(manager): resolve alerts from staff actions and audit trail`

## Context Links

- Quyết định: `docs/reports/cross-check-business-analysis-2026-12-11.md` mục 13.2.
- Code: `apps/web/src/features/store-manager/{components/alerts-page.tsx,components/dismiss-alert-dialog.tsx,api/store.ts,api/use-manager-queries.ts,api/use-manager-mutations.ts}`; `apps/web/src/features/staff/{api/staff-store.ts,components/analysis-page.tsx}`; `packages/shared/src/schemas/{store-manager,staff}.ts`.

## Overview

Bỏ nút Xác nhận. Cảnh báo do nhân viên xử lý là nguồn dữ liệu chính; Store Manager chỉ đọc kết quả và xử lý ngoại lệ. Thêm hành động "Máy đọc sai" ở màn phân tích (web + mobile). Manager có hai tab Cần xử lý / Đã xử lý, nút Giao việc, Bỏ qua có lý do và Lật lại. Ô bị bỏ qua hoặc bị lật lại tính là chưa kiểm, không phải có hàng.

## Key Insights

- `AlertReviewStatusSchema` hiện chỉ có `pending_review | auto_confirmed`, không chứa hành động của nhân viên. Staff store và manager store là hai singleton riêng; manager phải đọc từ một read-model dùng chung, không import internals của feature staff.
- `dismissAlert` đang `filter` xóa hẳn cảnh báo khỏi danh sách. Phải đổi thành đánh dấu `dismissed` kèm lý do, người, thời điểm.
- Không có trường lưu người xử lý, thời điểm, lý do, ảnh nguồn. Phải thêm vào alert/cell.
- OSA hiện không phân biệt ô bị bỏ qua với ô có hàng. Phải thêm selector `countsAsChecked`.

## Requirements

- Nhân viên tại màn phân tích có ba hành động: Châm, Hết kho, Máy đọc sai. Máy đọc sai bắt buộc lý do.
- Mỗi hành động ghi `{status, by, at, reason, sourceCaptureId}` vào store.
- Manager tab Cần xử lý: hết kho cần nhập hàng, cảnh báo chưa ai xử lý, lỗi lặp. Tab Đã xử lý: mặc định lọc tin cậy thấp/máy đọc sai/bị lật.
- Manager không có nút Xác nhận. Giao việc giữ nguyên. Bỏ qua mở dialog lý do, không xóa. Lật lại bắt buộc lý do.
- Cảnh báo bị bỏ qua/lật lại không tính là đã kiểm trong OSA.

## Architecture / Data Flow

1. Staff mutation `resolveCellWithAction` ghi resolution vào staff store.
2. Manager query `useManagerAlertsQuery` đọc read-model chung `apps/web/src/mock-data/alert-resolutions.ts`, map sang `Alert`, merge ngoại lệ do manager tạo. Cả staff store và manager store cùng đọc/ghi module này; không bên nào import internals của bên kia.
3. Manager mutation `dismissAlert`/`overturnAlert` gọi hàm tương ứng trên staff store.
4. Selector `countsAsChecked(alert)` dùng ở manager overview/chain OSA.

## Related Code Files

- `packages/shared/src/schemas/store-manager.ts`: thêm `AlertActionSchema` (`refilled|out_of_stock|ai_wrong|dismissed|overturned`), `resolutionStatus`, `resolvedBy`, `resolvedAt`, `resolutionReason`, `sourceCaptureId`.
- `packages/shared/src/schemas/staff.ts`: thêm resolution vào `StaffAlert`/cell nếu cần.
- `packages/shared/src/utils/alerts.ts`: `countsAsChecked`, `deriveQueueTab`; test.
- Tạo `apps/web/src/mock-data/alert-resolutions.ts`: read-model chung, một query key `["alert-resolutions"]`; staff và manager cùng invalidate key này. Map `StaffAlert.shelf→Alert.shelf`, `pos→slot`, `sku→sku`, `conf→confidence`, action→`resolutionStatus`.
- `apps/web/src/features/staff/api/staff-store.ts`: ghi resolution vào read-model chung; `resolveCellWithAction`, `dismissWithReason`, `overturn`; giữ `resolveShelfCell` như wrapper.
- `apps/web/src/features/staff/components/analysis-page.tsx`: thêm nút Máy đọc sai + dialog lý do.
- `apps/mobile/src/features/staff/components/analysis-screen.tsx`: thêm hành động + sheet lý do; `api/staff-store.ts`, `api/use-staff-mutations.ts`.
- `apps/web/src/features/store-manager/api/store.ts`: bỏ seed cảnh báo riêng hoặc chuyển sang đọc staff store; `use-manager-queries.ts` map dữ liệu.
- `apps/web/src/features/store-manager/components/alerts-page.tsx`: hai tab, bỏ Xác nhận, thêm Lật lại.
- `apps/web/src/features/store-manager/components/dismiss-alert-dialog.tsx`: lý do bắt buộc.
- Tests: `packages/shared/src/utils/alerts.test.ts`, store unit test cho dismiss/overturn/countsAsChecked.

## Implementation Steps

1. Schema + selector + test.
2. Staff store + mutations web/mobile; dialog lý do.
3. Manager query đọc staff store; mutation dismiss/overturn.
4. UI hai tab, bỏ Xác nhận, thêm Lật lại.
5. Wire OSA.
6. Checks + commit.

## Todo

- [x] Schema và selector.
- [x] Staff web hành động Máy đọc sai.
- [x] Staff mobile hành động Máy đọc sai.
- [x] Manager query/mutation đọc staff store.
- [x] UI hai tab + bỏ Xác nhận + Lật lại.
- [x] OSA dùng `countsAsChecked`.
- [x] Test + checks + commit.

## Success Criteria

- Nhân viên xử lý cảnh báo tại kệ; manager thấy kết quả ngay trong tab Đã xử lý.
- Bỏ qua không làm mất cảnh báo; có lý do, người, thời điểm.
- Không còn nút Xác nhận.
- Ô bỏ qua/lật lại không được tính là có hàng.

## Risks

- Read-model chung nằm ở `apps/web/src/mock-data/` là shortcut cho mock; production thay bằng API. Mobile store và web store tách rời; demo web dùng read-model web, mobile không đẩy sang web.

## Security Considerations

Giữ kiểm tra quyền theo role hiện có. Không lộ dữ liệu cửa hàng khác cho staff.

## Next Steps

Phase 3.
