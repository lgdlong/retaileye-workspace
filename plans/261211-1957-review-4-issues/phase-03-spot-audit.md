# Phase 3 — Kiểm tra đột xuất

**Commit:** `feat(chain): broadcast spot audit and lock on first accept`

## Context Links

- Quyết định: `docs/reports/cross-check-business-analysis-2026-12-11.md` mục 13.3.
- Code: `apps/web/src/features/chain-manager/{components/spot-audit-page.tsx,api/chain-store.ts,api/use-chain-mutations.ts}`; `apps/mobile/src/features/staff/**`; `apps/web/src/features/staff/**`; `packages/shared/src/schemas/chain-manager.ts`.

## Overview

Chain Manager chọn một cửa hàng trước, rồi chọn nhiều kệ của cửa hàng đó, khung giờ và hạn. Nhiệm vụ phát cho toàn bộ nhân viên đang trong ca tại cửa hàng; ai nhận trước thì khóa. Nhân viên có thời gian đếm ngược, chỉ chụp các kệ trong nhiệm vụ, chụp kệ nào cũng được, mặc định kệ kế tiếp theo mã. Hết hạn thì nhiệm vụ quá hạn, ghi rõ lý do.

## Key Insights

- `SpotAuditSchema` chỉ có một `shelf`, không có người nhận, thời điểm nhận/hoàn thành, lý do quá hạn.
- Trạng thái hiện tại `Mới gửi/Đã chụp/Đang chờ` không đủ. Cần `"Mở" | "Đã nhận" | "Hoàn tất" | "Quá hạn"`, giữ pattern giá trị tiếng Việt trong schema như `AlertType`.
- Chưa có UI nhân viên nhận nhiệm vụ.
- Không có backend; accept lock và broadcast được mô phỏng bằng store cục bộ. Không hứa đồng bộ cross-client.

## Requirements

- Tạo nhiệm vụ: chọn một cửa hàng trước, rồi chọn nhiều kệ của cửa hàng đó, khung giờ, hạn, ghi chú. Không chọn nhiều cửa hàng trong một nhiệm vụ.
- Phát cho mọi nhân viên trong ca của cửa hàng. Không gán trước.
- Nhận việc: một người nhận, người sau thấy "đã có người nhận".
- Màn chụp của nhiệm vụ: đếm ngược, select box kệ, chỉ kệ thuộc nhiệm vụ, nút "Chụp kệ tiếp" theo mã, hết kệ đổi "Hoàn tất nhiệm vụ".
- Không nhận trong khung giờ hoặc không chụp xong trước hạn thì quá hạn, lý do tách hai loại: không ai nhận, đã nhận nhưng chưa xong.
- Staff không xem được nhiệm vụ sau khi hết hạn hoặc sau khi hoàn tất.

## Architecture / Data Flow

1. Shared: mở rộng `SpotAuditSchema`: `shelves: string[]`, `assignee`, `acceptedAt`, `completedAt`, `overdueReason`, `status` dùng `"Mở" | "Đã nhận" | "Hoàn tất" | "Quá hạn"`. Update seed và chain-store theo enum mới.
2. Shared util `spot-audit.ts`: `canAccept`, `acceptTask`, `completeTask`, `deriveExpiry`; test state machine.
3. Shared mock `apps/web/src/mock-data/spot-audit.ts`: `sendSpotAudit` tạo nhiệm vụ cho một cửa hàng với nhiều kệ; `acceptSpotAudit` chỉ thành công khi `assignee` rỗng; `completeSpotAudit`; `deriveExpiry`; selector `listOpenForStore`. Chain store và staff web cùng đọc/ghi module này, không bên nào giữ bản sao riêng.
4. Staff web/mobile: query nhiệm vụ mở của cửa hàng, mutation nhận, điều hướng capture với `taskId`/`shelves`; capture lọc chip theo danh sách; hoàn tất gọi complete.
5. Đếm ngược bằng `deadline`; derive trạng thái khi đọc, không cần job nền trong mock.

## Related Code Files

**Shared:**

- `packages/shared/src/schemas/chain-manager.ts`: schema mới.
- `packages/shared/src/utils/spot-audit.ts` + test.

**Chain manager web:**

- Tạo `apps/web/src/mock-data/spot-audit.ts`: state dùng chung cho chain và staff web, một nguồn duy nhất.
- `api/chain-store.ts`: gọi read-model chung cho send/accept/complete/expire; giữ selector lịch sử.
- `api/use-chain-mutations.ts`, `api/use-chain-queries.ts`, `api/keys.ts`.
- `components/spot-audit-page.tsx`: form chọn một cửa hàng rồi nhiều kệ, bảng trạng thái/người nhận/thời điểm/lý do quá hạn.

**Staff web:**

- `features/staff/api/staff-store.ts`: đọc/ghi nhiệm vụ qua read-model chung `mock-data/spot-audit.ts`; query nhiệm vụ.
- `components/shifts-page.tsx` hoặc `tasks-page.tsx`: thẻ "Nhiệm vụ đột xuất" + nút Nhận.
- `components/capture-page.tsx`: nhận `taskId`, lọc kệ, chặn QR ngoài nhiệm vụ.
- Route/entry.

**Staff mobile:**

- `api/staff-store.ts`, `api/staff-seed.ts`, `api/use-staff-queries.ts`, `api/use-staff-mutations.ts`: nhiệm vụ mẫu, accept/complete.
- `components/tasks-screen.tsx` hoặc `shifts-screen.tsx`: thẻ nhiệm vụ.
- `components/capture-screen.tsx`: lọc kệ theo nhiệm vụ.
- `components/analysis-screen.tsx`: nút Hoàn tất nhiệm vụ khi hết kệ.
- Route nếu cần.

## Implementation Steps

1. Schema + state machine + test.
2. Chain store actions + selectors.
3. Chain UI tạo nhiều kệ + bảng.
4. Staff web nhận/chụp/hoàn tất.
5. Staff mobile nhận/chụp/hoàn tất.
6. Checks + commit.

## Todo

- [x] Schema + util + test.
- [x] Chain store + mutations/queries.
- [x] Chain UI.
- [x] Staff web.
- [x] Staff mobile.
- [x] Checks + commit.

## Success Criteria

- Chain Manager tạo được nhiệm vụ nhiều kệ, thấy trạng thái và người nhận.
- Nhân viên nhận được, người thứ hai bị chặn.
- Chụp đúng kệ, hết kệ thì hoàn tất.
- Quá hạn hiển thị đúng lý do.

## Risks

- Mock không có backend nên broadcast/accept chỉ cục bộ. Hai client không đồng bộ thật.
- Web staff và mobile staff có store riêng; mỗi bên demo độc lập.
- Read-model chung ở `apps/web/src/mock-data/` là shortcut mock; production thay bằng API. Không có đồng bộ cross-client thật.

## Security Considerations

Nhân viên chỉ thấy nhiệm vụ của cửa hàng mình. Không lộ ảnh/kệ cửa hàng khác. Không cho nhận lại sau khi đã có người nhận.

## Next Steps

Chạy `ck-plan` cook để implement tuần tự phase 1 → 2 → 3, mỗi phase commit riêng.
