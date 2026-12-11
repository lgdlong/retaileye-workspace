---
title: "Triển khai 3 quyết định review: luồng châm hàng, duyệt cảnh báo, kiểm tra đột xuất"
description: "Tách chụp khỏi châm với màn Lượt châm của ca; đưa duyệt cảnh báo về tab audit của quản lý; phát kiểm tra đột xuất cho staff và khóa theo người nhận."
status: completed
priority: P1
effort: 24h
issue:
branch: feat/staff-mobile-ux
tags: [feature, frontend, staff, store-manager, chain-manager, mobile, web]
blockedBy: []
blocks: []
created: 2026-12-11
---

# Triển khai 3 quyết định review 4 điểm

## Overview

Thực hiện 3 vấn đề đã chốt trong `docs/reports/cross-check-business-analysis-2026-12-11.md` mục 13, lần lượt và commit ngay sau từng vấn đề.

1. **Luồng kiểm kê của Staff (mục 13.1).** Chụp hết các kệ trong ca trước, thứ tự tùy ý. Sau khi chụp xong, mở màn "Lượt châm của ca" với hai tab: Lấy hàng nhóm theo SKU và Theo kệ sắp theo mã kệ. Dùng chung cho web và mobile.
2. **Cảnh báo tin cậy thấp (mục 13.2).** Nhân viên chốt tại kệ với Châm, Hết kho, Máy đọc sai kèm lý do. Trang `/manager/alerts` thành hai tab: Cần xử lý (việc chuyển cấp) và Đã xử lý (audit, mặc định lọc tin cậy thấp, máy đọc sai, đã lật kết quả). Bỏ nút Xác nhận; Bỏ qua không xóa cảnh báo; lý do và người xử lý được lưu; ô bị bác bỏ tính là chưa kiểm.
3. **Kiểm tra đột xuất (mục 13.3).** Quản lý chuỗi tạo nhiệm vụ nhiều kệ. Hệ thống phát cho staff đang trong ca; ai nhận trước thì khóa. Màn chụp giới hạn theo nhiệm vụ, có select box đổi kệ, mặc định đi theo mã kệ. Trạng thái mở, đã nhận, hoàn tất, quá hạn.

Mỗi vấn đề là một phase. Code xong phase nào chạy đủ kiểm tra và commit ngay phase đó, không gom. **Không push khi chưa hỏi người dùng.**

## Cross-Plan Dependencies

Năm plan cũ đang `pending`:

- `261210-0827-admin-react-migration`
- `261210-0900-chain-manager-react-migration`
- `261210-0900-store-manager-react-migration`
- `261210-1636-staff-react-migration`
- `261211-1128-staff-mobile-app`

Bốn plan migration (staff web, staff mobile, store-manager, chain-manager) mô tả luồng cũ. Plan này **thay thế** phần luồng chụp/châm, duyệt cảnh báo và kiểm tra đột xuất trong các plan đó. Không đánh dấu `blockedBy` vì các plan migration đã có code trong nhánh `feat/staff-mobile-ux`; đây là lớp thay đổi hành vi trên code hiện có, không phải phụ thuộc thứ tự. Nếu kích hoạt lại các plan cũ, phải đối chiếu với plan này trước.

## Baseline (bước 0)

Trước khi sửa dòng code đầu tiên, chạy từ root và ghi lại kết quả:

```powershell
bun run check
bun run test
bun run build --filter=web
bun run fmt:check
```

Baseline đỏ thì ghi rõ lỗi có sẵn. Lỗi có sẵn không sửa trong commit của issue 1; nếu nó chặn commit, sửa ở commit riêng trước.

## Phases

| #   | Phase                               | File                                      | Commit dự kiến                                                     |
| --- | ----------------------------------- | ----------------------------------------- | ------------------------------------------------------------------ |
| 1   | Lượt châm của ca (staff refill run) | [Phase 1](./phase-01-staff-refill-run.md) | `feat(staff): group shift refill into pick list and shelf tabs`    |
| 2   | Duyệt cảnh báo và audit             | [Phase 2](./phase-02-alert-review.md)     | `feat(manager): resolve alerts from staff actions and audit trail` |
| 3   | Kiểm tra đột xuất                   | [Phase 3](./phase-03-spot-audit.md)       | `feat(chain): broadcast spot audit and lock on first accept`       |

## Commit & Verification

Trước mỗi commit, chạy từ root:

```powershell
bun run fmt
bun run check
bun run test
bun run build --filter=web
bun run fmt:check
```

Mobile có kiểm tra riêng: `bun run --filter=mobile check` (hoặc `cd apps/mobile; bun run check`). Nếu lệnh nào thất bại, dừng lại, sửa, chạy lại, không commit khi kiểm tra chưa xanh.

Quy tắc commit: Conventional Commits, đơn vị logic nhỏ, một commit cho mỗi vấn đề. Chỉ add các file của phase đó. Không `git push` khi chưa được phép. **Mỗi commit phải cập nhật test ngay trong commit đó**, không dồn sang phase cuối: `apps/web/tests/unit/staff/staff.test.tsx`, `apps/web/tests/unit/store-manager/store-manager.test.tsx`, `seed.test.ts` (đang assert `pending_review`, `Xác nhận`, `Bỏ qua`), cộng smoke spec nếu thêm route.

## Definition of Done

- **Phase 1:** Web và mobile có màn Lượt châm của ca; nhóm theo SKU và theo kệ; sắp xếp mã kệ tăng dần; nhân viên chọn kệ chụp thứ tự tùy ý; hàm gom/nhóm có unit test; commit.
- **Phase 2:** Staff có hành động Máy đọc sai kèm lý do; quản lý có hai tab Cần xử lý / Đã xử lý; Bỏ qua không xóa; lý do, người xử lý, thời điểm được lưu; ô bị bác bỏ tính là chưa kiểm; selector độ khả dụng có test; commit.
- **Phase 3:** Chain Manager tạo nhiệm vụ nhiều kệ; staff nhận việc và khóa người nhận; chụp giới hạn theo nhiệm vụ; đủ trạng thái mở/đã nhận/hoàn tất/quá hạn; state machine có test; commit.
- Toàn bộ kiểm tra ở trên xanh sau phase cuối.

## Nguồn tham chiếu

- Báo cáo quyết định: `docs/reports/cross-check-business-analysis-2026-12-11.md` mục 13.1, 13.2, 13.3.
- Đặc tả gốc: `docs/dky2.docx` (Store Manager review low-confidence; alert thành task; spot audit; cross-check).
- Quy ước: `AGENTS.md`, `apps/web/AGENTS.md`, `apps/mobile/AGENTS.md`, `DESIGN.md`.
