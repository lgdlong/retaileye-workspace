---
title: "Triển khai Luồng Song Song Không Chặn cho Cảnh báo Độ tin cậy thấp"
description: "Điều chỉnh từ mô hình Staff tự chốt sang Luồng song song (dky2.docx): Staff sửa/châm + chụp after-photo ngay không cần chờ; Store Manager giữ quyền Confirm/Dismiss kèm lý do; chống trùng Task theo ô và nối dữ liệu sang Chain Manager."
status: pending
priority: P1
effort: 12h
branch: feat/staff-mobile-ux
tags: [feature, shared, staff, store-manager, chain-manager, web, mobile]
blockedBy: [plans/261212-0117-staff-analysis-refill-parity]
blocks: []
created: 2026-12-11
---

# Plan: Luồng Song Song Không Chặn (Low-Confidence Alert Flow)

## Overview

Bám sát kết luận tại `docs/reports/low-confidence-alert-flow-2026-12-11.md` và đặc tả gốc `docs/dky2.docx`, điều chỉnh phần code đã triển khai dở theo `plans/261211-1957-review-4-issues/phase-02-alert-review.md` sang **Luồng song song không chặn**:

1. **Staff không bị chặn:** Thấy nhãn _"AI chưa chắc"_ (`confidence < 75`), nếu kệ có lỗi thật thì sửa/châm và chụp _after-photo_ sẵn; nếu kệ ổn thì bỏ qua sang kệ khác (**bỏ nút `Máy đọc sai` của Staff**). Lượt chụp / `Spot Audit` đóng ngay khi đủ ảnh.
2. **Store Manager giữ quyền `Confirm` / `Dismiss`:** `Confirm` kiểm tra _after-photo_ sớm để đóng task ngay hoặc sinh tối đa 1 task `Đang mở` cho ô đó; `Dismiss` lưu lý do + ghi chú, tính ô là `not_checked`.
3. **Nối dữ liệu Chain Manager:** Alert bị `Dismiss` (kèm lý do + ảnh) cấp dữ liệu thật cho `alert-dismissal rate` và nguồn mẫu `cross-check`.

## Phases

| #   | Phase                                                    | File                                                            | Commit dự kiến                                                                  | Status  |
| --- | -------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------- |
| 1   | Shared schemas, early after-photo & task dedup           | [Phase 1](./phase-01-shared-contracts-and-dedup.md)             | `feat(shared): support pending_review, early after-photo and task dedup`        | pending |
| 2   | Staff non-blocking UI & early after-photo (Web + Mobile) | [Phase 2](./phase-02-staff-non-blocking-capture.md)             | `feat(staff): replace self-dismiss with non-blocking low-confidence flow`       | pending |
| 3   | Manager Confirm/Dismiss & Chain Manager link             | [Phase 3](./phase-03-manager-confirm-dismiss-and-chain-link.md) | `feat(manager): restore confirm/dismiss workflow and link chain dismissal rate` | pending |

## Cross-Plan Dependencies

- `plans/261212-0117-staff-analysis-refill-parity` (mới, 2026-12-12) **xoá khối `N ô cần xử lý`** trên màn Kết
  quả phân tích ở **cả web và mobile** và chuyển thao tác từng ô vào bảng chi tiết ô.
- Ảnh hưởng **chỉ Phase 2** của plan này: các bước sửa badge `Hệ thống chưa chắc`, nút `Sửa & chụp After`,
  `Máy đọc sai` phải nhắm vào **bảng chi tiết ô** (`CellDetailSheet` / `BottomSheet` chi tiết ô) thay vì card
  trong khối đã bị xoá.
- Phase 1 (shared) và Phase 3 (manager) của plan này **không bị chặn** — có thể chạy trước.
- Khi plan kia hoàn tất, gỡ `blockedBy` và cập nhật lại đường dẫn mục tiêu của Phase 2.

## Verification Checklist (Run after each phase)

```powershell
bun run fmt; if ($LASTEXITCODE -eq 0) { bun run check }; if ($LASTEXITCODE -eq 0) { bun run test }; if ($LASTEXITCODE -eq 0) { bun run build --filter=web }; if ($LASTEXITCODE -eq 0) { bun run fmt:check }
```

Mobile check: `bun run --filter=mobile check`.

## References

- Report: `docs/reports/low-confidence-alert-flow-2026-12-11.md`
- Diagram: `docs/reports/low-confidence-alert-flow-2026-12-11.png`
- Register: `docs/dky2.docx`
