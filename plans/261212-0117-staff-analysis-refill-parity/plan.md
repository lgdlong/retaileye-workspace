---
title: "Đồng bộ màn Kết quả phân tích + Lượt châm của ca (web & mobile)"
description: "Thay khối 'N ô cần xử lý' bằng danh sách hàng cần lấy của cả ca, khoá thao tác đi kho tới khi chụp đủ kệ, thêm dải kệ + thang CTA 3 giai đoạn + hộp hỏi khi thoát — giống hệt nhau trên apps/web và apps/mobile."
status: completed
priority: P1
effort: 21.5h
issue:
branch: dev
tags: [feature, ux, staff, web, mobile, parity]
blockedBy: []
blocks: [plans/261211-2045-low-confidence-parallel-flow]
created: 2026-12-12
---

# Đồng bộ màn Kết quả phân tích + Lượt châm của ca

## Overview

Sau khi chụp một kệ, màn **Kết quả phân tích** đang hiển thị khối `N ô cần xử lý` — mỗi ô một card kèm 3 nút.
Khối đó chiếm đúng chỗ mà nhân viên cần thấy thứ quan trọng hơn: **danh sách hàng phải lấy cho cả ca**. Hệ quả
thực địa (do người dùng nêu, và đã có trong plan đã hoàn tất `261211-1957-review-4-issues` mục 13.1 nhưng bị
hiện thực thiếu): nút mở lượt châm xuất hiện **ngay sau khi chụp 1 kệ**, nên nhân viên đi kho lấy hàng cho 1 kệ,
quay lại chụp kệ 2, lại đi kho. Mỗi chuyến thừa là 5–10 phút.

Mục tiêu duy nhất của plan này: **một chuyến kho cho cả ca, một vòng châm qua toàn bộ kệ**, và hai nền tảng
(web + mobile) chạy **cùng một hành vi, cùng một câu chữ**.

Nguồn quyết định: `docs/ux-audit-analysis-screen-shift-context-2026-12-12.md` (NAV-02/03/04/05) + hội thoại
chốt với người dùng ngày 2026-12-12:

1. Khối `N ô cần xử lý` **bị bỏ**; chỗ đó dành cho danh sách hàng của ca.
2. Nhân viên chỉ vào kho **một lần** cho đủ ca → danh sách phải **gộp cả ca, nhóm theo món**, và **không mở
   được** khi còn kệ chưa chụp.
3. Sắp kệ **một lần** toàn bộ → sau khi lấy hàng, danh sách chuyển sang thứ tự đi (theo kệ).
4. Thoát khi còn kệ chưa chụp → **hỏi trước nhưng vẫn cho thoát**; trạng thái **được lưu lại**.
5. Web và mobile **y chang nhau**.

## 0. Phạm vi

**Trong phạm vi**

- `apps/mobile`: `AnalysisScreen`, `RefillRunScreen`, `CellDetailSheet`.
- `apps/web`: `StaffAnalysisPage`, `StaffRefillRunPage`, bottom sheet chi tiết ô.
- `packages/shared`: logic giai đoạn + dải kệ (một nguồn duy nhất cho cả hai app).
- Test web hiện có đang assert câu chữ cũ (`apps/web/tests/unit/staff/staff.test.tsx:79-82`).

**Ngoài phạm vi (ghi nhận, không làm)**

- Lưu tick qua **tắt app / reload** (mock store đang chạy RAM; sẽ thay bằng API — xem §6 Risks).
- Backend/API thật; phía quản lý (alerts, chain-manager).
- Thiết kế lại luồng kiểm tra đột xuất (`taskId`) — chỉ chỉnh câu chữ cho khớp §2.6, không đổi logic.
- Bảng màu / token mới. Màu giữ nguyên theo `DESIGN.md` + 2 bảng meta sẵn có.

## 1. Hiện trạng (evidence)

| #   | Nơi                                                                           | Sự thật                                                                                                                                          |
| --- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| E1  | `apps/mobile/.../analysis-screen.tsx:179`                                     | Tiêu đề khối `{issueCells.length} ô can xu lý`, bên dưới là card mỗi ô với 3 nút                                                                 |
| E2  | `apps/mobile/.../analysis-screen.tsx:393-395`                                 | CTA đáy `Mo luot châm cua ca ({issueCells.length} ô)` — hiện ngay khi ≥1 ô lỗi, **không phụ thuộc số kệ đã chụp**                                |
| E3  | `apps/mobile/.../refill-run-screen.tsx:107`                                   | Chỉ chặn khi `capturedCount === 0`; chụp 2/5 kệ vẫn mở được danh sách                                                                            |
| E4  | `apps/web/.../analysis-page.tsx:126`                                          | Cùng khối `{issueItems.length} ô cần xử lý`                                                                                                      |
| E5  | `apps/web/.../analysis-page.tsx:89-98`                                        | Thêm một entry point thứ hai: nút header `Lượt châm của ca` (mobile không có)                                                                    |
| E6  | `apps/web/.../analysis-page.tsx:421-430`                                      | CTA đáy `Mở lượt châm của ca ({issueItems.length} ô)` — cùng lỗi E2                                                                              |
| E7  | `apps/web/.../refill-run-page.tsx:76-84`                                      | Cùng gate yếu như E3 (chỉ chặn `capturedCount === 0`)                                                                                            |
| E8  | `apps/mobile/.../status-meta.ts:11` vs `apps/web/src/mock-data/staff/ui.ts:6` | Nhãn lệch: `Đủ hàng` vs `Đủ`; mobile hiển thị ký hiệu + số, web hiển thị nhãn + số                                                               |
| E9  | `apps/mobile/.../analysis-screen.tsx:96-124` vs web `:84-98`                  | Header lệch hẳn: mobile `← · Kệ 4 · v3 · Chụp lại`, web `Planogram: v3 · Store · [Lượt châm của ca]`                                             |
| E10 | `apps/mobile/.../analysis-screen.tsx:21-30`                                   | Có `shiftId`/`taskId` qua route; web `staffAnalysisSearchSchema` (`route-search.ts:16-19`) **không có** `shiftId`                                |
| E11 | `packages/shared/src/utils/refill-run.ts:30-37`                               | `RefillRun` đã có `pickRows` (gộp theo SKU + `locations` + `totalNeeded`) và `shelfRows` — **không cần tính lại**; thiếu `shelfIds` để vẽ dải kệ |
| E12 | `apps/web/tests/unit/staff/staff.test.tsx:79-82`                              | Test đang khoá câu chữ cũ `1 ô cần xử lý · 2 ô chưa đọc` → phải cập nhật                                                                         |
| E13 | `plans/261211-1957-review-4-issues/plan.md` mục 13.1                          | Quyết định "chụp hết các kệ trước, sau đó mới mở Lượt châm của ca" — code hiện tại **thiếu ràng buộc này**                                       |
| E14 | `apps/web/.../analysis-page.tsx:300-370`                                      | Nhánh `activeTask` (kiểm tra đột xuất) đã có thang riêng — **phải giữ nguyên**, chỉ đổi nhãn nếu lệch                                            |

## 2. Đặc tả chuẩn (nguồn duy nhất cho cả 2 nền tảng)

Mọi phase dưới đây phải đọc mục này và **không tự đặt câu chữ mới**. Khi web/mobile lệch nhau, §2 là trọng tài.

### 2.1 Thứ tự vùng trên màn Kết quả phân tích

```
┌─────────────────────────────────────────┐
│ ←   Kệ 4 · v3 · 2/5 kệ        [Chụp lại]│  1. Header (mobile có ←, web không)
├─────────────────────────────────────────┤
│ ✓K1  ✓K2  ●K4  ○K3  ○K5                 │  2. Dải kệ: mỗi kệ 1 chip, tap = chụp kệ đó
├─────────────────────────────────────────┤
│ [ 3×4 lưới ô ]                          │  3. Lưới ô (giữ nguyên component hiện có)
├─────────────────────────────────────────┤
│ Đủ 8 · Sắp hết 1 · Trống 2 · Sai 1 · Chưa đọc 0 │  4. Chú giải + số đếm
├─────────────────────────────────────────┤
│ Hàng cần lấy · 7 món        Xem tất cả (3)│  5. Danh sách hàng của CA (thay khối cũ)
│ Revive — 7 món — Kệ 1 (3), Kệ 4 (4)     │
│ Sting 330ml — 2 món — Kệ 4 (2)           │
│ ⚠ Chụp hết 5 kệ để gộp đủ hàng — đi kho 1 lần │
├─────────────────────────────────────────┤
│ [ Chụp Kệ 5 (3/5) ]                     │  6. CTA đáy: đúng 1 nút chính theo giai đoạn
└─────────────────────────────────────────┘
```

Khối `N ô cần xử lý` **bị xoá** trên cả hai nền tảng. Thao tác từng ô chuyển vào **bảng chi tiết ô** (§2.7):
trên mobile bấm ô ở lưới; trên web bấm ô ở lưới (đã có sẵn `BottomSheet`).

### 2.2 Bảng câu chữ chuẩn (dùng nguyên văn, có dấu tiếng Việt)

| ID   | Chuỗi                                                                                                                                | Ghi chú                                                                                                                                                            |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| C1   | `Kệ 4 · v3 · 2/5 kệ`                                                                                                                 | header; phần ` · 2/5 kệ` chỉ hiện khi xác định được ca                                                                                                             |
| C2   | `Chụp lại`                                                                                                                           | nút header (mobile)                                                                                                                                                |
| C3   | `Đủ 8`, `Sắp hết 1`, `Trống 2`, `Sai SKU 1`, `Chưa đọc 0`                                                                            | nhãn lấy từ meta map; **thứ tự cố định** `ok, empty, low, wrong, unchecked` (theo lưới, không theo bảng chữ cái). Nhãn bị khoá theo bảng dưới, không đổi trong map |
| C4   | `Hàng cần lấy · 7 món`                                                                                                               | `7` = số dòng SKU (`pickRows.length`)                                                                                                                              |
| C5   | `Tạm tính từ 2/5 kệ`                                                                                                                 | chỉ khi giai đoạn `capturing`                                                                                                                                      |
| C6   | `Chụp hết 5 kệ để gộp đủ hàng — đi kho 1 lần`                                                                                        | chỉ khi `capturing`                                                                                                                                                |
| C7   | `Xem tất cả (3)`                                                                                                                     | hiện khi `pickRows.length > 3`                                                                                                                                     |
| C8   | `{sku} — {totalNeeded} món — {locations}`                                                                                            | mỗi vị trí: `Kệ 1 (3)` = kệ + số cần                                                                                                                               |
| C9   | `Chụp Kệ 5 (3/5)`                                                                                                                    | CTA giai đoạn `capturing`; `Kệ 5` = kệ chưa chụp kế tiếp theo `naturalShelfCompare`                                                                                |
| C10  | `Đi lấy hàng (7 món)`                                                                                                                | CTA giai đoạn `picking`                                                                                                                                            |
| C11  | `Châm Kệ 1`                                                                                                                          | chỉ khi `isPickedComplete`; `Kệ 1` = `shelfRows[0].shelf`                                                                                                          |
| C12a | `Kệ 4 đạt chuẩn`                                                                                                                     | card xanh, thay `Kệ đạt chuẩn`                                                                                                                                     |
| C12b | `Còn 3 kệ chưa chụp (Kệ 3, Kệ 5)`                                                                                                    | card xanh, chỉ khi còn kệ                                                                                                                                          |
| C12c | `Chụp Kệ 5`                                                                                                                          | nút trong card xanh (cùng đích với C9)                                                                                                                             |
| C13  | `Đã chụp 2/5 kệ · 7 ô cần châm`                                                                                                      | header màn Lượt châm                                                                                                                                               |
| C14  | `Còn 3 kệ chưa chụp` + `Chụp tiếp`                                                                                                   | banner khoá ở màn Lượt châm                                                                                                                                        |
| C15  | `Cần lấy: 7 món` / `Lấy hàng (3/7)`                                                                                                  | dòng lấy hàng + nhãn tab tiến độ tick — **cả hai nền tảng dùng đúng `Lấy hàng (k/N)`**, không dùng `Đã lấy k/N`                                                    |
| C16  | `Châm kệ (12 ô)`                                                                                                                     | CTA màn Lượt châm khi `picking`/`clean` (không phụ thuộc tick)                                                                                                     |
| C17  | hộp hỏi thoát: `Còn 3 kệ chưa chụp` / `Kệ 3, Kệ 4, Kệ 5 vẫn được giữ lại. Chụp tiếp để chỉ đi kho một lần.` / `Chụp tiếp` / `Để sau` | §2.5                                                                                                                                                               |
| C18  | `Đã đưa 3 ô vào lượt châm của ca`                                                                                                    | toast khi chuyển ô sang danh sách ca                                                                                                                               |

**Nhãn trạng thái — một chuỗi cho mỗi trạng thái** (hiện đang lệch: web `Đủ`, mobile `Đủ hàng`):

| `status`    | Chuỗi chuẩn | File phải sửa                                              |
| ----------- | ----------- | ---------------------------------------------------------- |
| `ok`        | `Đủ`        | `apps/mobile/.../lib/status-meta.ts:11` (`Đủ hàng` → `Đủ`) |
| `low`       | `Sắp hết`   | khớp sẵn                                                   |
| `empty`     | `Trống`     | khớp sẵn                                                   |
| `wrong`     | `Sai SKU`   | khớp sẵn                                                   |
| `unchecked` | `Chưa đọc`  | khớp sẵn                                                   |

Quy tắc trình bày (bắt buộc, theo `DESIGN.md`): body `400`, tiêu đề/badge/nút `500`, `700` chỉ cho header bảng;
số liệu dùng `tabular-nums` ở web; mọi nút chỉ icon phải có `accessibilityLabel`.

### 2.3 Trạng thái màn hình (một nguồn: `@retaileye/shared`)

Một hàm duy nhất cho **màn Kết quả phân tích**:

`deriveShiftPhase({ capturedCount, shelfCount, totalCells }) → "capturing" | "picking" | "clean"`

| Giai đoạn   | Điều kiện                            | Danh sách                  | CTA đáy                                                                 | Thao tác bị khoá                                     |
| ----------- | ------------------------------------ | -------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------- |
| `capturing` | `capturedCount < shelfCount`         | `C4` + `C5` mờ + `C6`      | `C9`                                                                    | Mọi đường tới màn Lượt châm (CTA, banner, deep link) |
| `picking`   | đã chụp đủ **và** `totalCells > 0`   | `C4` đậm, không có `C5/C6` | `C10`, đổi thành `C11` khi `isPickedComplete(run.pickRows, picked)`     | —                                                    |
| `clean`     | đã chụp đủ **và** `totalCells === 0` | card xanh `C12`            | **không có nút** — danh sách lấy hàng rỗng nên `C10`/`C11` đều vô nghĩa | —                                                    |

`shelfCount === 0` ⇒ không có ca đang mở: hiển thị như `clean` (không dải kệ, không hộp hỏi, không CTA).

**Màn Lượt châm** dùng đúng `deriveShiftPhase` cho cổng chặn (2 trạng thái, không có trạng thái thứ ba):

| Điều kiện           | Màn hình                                    | CTA                                                  |
| ------------------- | ------------------------------------------- | ---------------------------------------------------- |
| `capturing`         | banner khoá `C14`                           | `Chụp tiếp` (không có nút bắt đầu)                   |
| `picking` / `clean` | hai tab như hiện tại + tiến độ `Đã lấy 3/7` | `Châm kệ (12 ô)` — luôn bấm được; `clean` thì ẩn nút |

Tick **không bao giờ** là cổng. Nếu buộc phải tick đủ mới châm được, người đã lấy đủ nhưng quên tick sẽ bị kẹt
ở ngoài kho — đúng thứ đang muốn tránh. `isPickedComplete(run.pickRows, picked)` chỉ dùng để đổi nhãn `C11` trên màn Kết quả phân tích
(một lối tắt, không phải điều kiện nghiệp vụ).

### 2.3b Xác định "ca" của màn hình

Mọi thứ ở §2.3–§2.5 tính trên **một ca**, không phải "các ca hôm nay". Hiện `getRefillRun(shiftId?)` khi không
có `shiftId` sẽ gộp toàn bộ kệ của các ca hôm nay + kệ đã chụp (`apps/web/.../staff-store.ts:296-307`,
`apps/mobile/.../staff-store.ts` tương đương) — với màn này, `shelfCount` đó không phải "số kệ của ca".

Quy tắc: `effectiveShiftId = shiftId (từ route) ?? staffStore.activeShiftId(shelf)`.
`activeShiftId(shelfId?)` (thêm vào cả 2 store) ưu tiên ca hôm nay **chưa "Đã xong"** có chứa kệ đang xem, rồi tới
ca mở đầu tiên, cuối cùng là ca đầu ngày. Không có ca nào thì `null`.

- Có `effectiveShiftId` → dùng nó cho dải kệ, header, gate, và khi điều hướng sang màn chụp / màn Lượt châm.
- `null` → coi như không có ca: ẩn dải kệ + `2/5 kệ`, không gate, không hộp hỏi (§2.3 dòng `shelfCount === 0`).
- **Không đổi** fallback của `getRefillRun()` (màn khác đang dùng); chỉ dùng `activeShiftId()` ở các call site mới.

### 2.4 Màn Lượt châm của ca

- Header `C13`. Hai tab **giữ nguyên** (`Lấy hàng`, `Theo kệ`) vì đã đúng hai công việc thực địa.
- Giai đoạn `capturing`: thay toàn bộ danh sách bằng banner khoá `C14` + nút `Chụp tiếp` (điều hướng về màn chụp
  kệ chưa chụp kế tiếp). **Không render nút bắt đầu**, kể cả deep link / nav bar.
- Giai đoạn `picking`: mỗi dòng `Lấy hàng` có ô tick `Đã lấy`; tiến độ `C15` hiện cạnh tiêu đề tab
  (`Lấy hàng (3/7)`).
- Tick **không** khoá nút `Châm kệ` và **không** ẩn tab (nhân viên có thể đã lấy đủ nhưng quên tick).
- Tick lưu vào store theo `shiftKey + sku` (Phase 4), sống qua điều hướng; nguồn render là state cục bộ (Phase 4.6).

### 2.5 Hộp hỏi khi thoát (chỉ khi `capturing`)

- Nội dung `C17`. `Để sau` **luôn** thoát. Không hỏi lại lần hai trong cùng một lần rời.
- **Mobile — đủ 3 đường**: nút `←`, nút back cứng Android, gesture vuốt cạnh của `Stack`
  (`src/app/(app)/_layout.tsx` — màn `analysis/[captureId]` là con của `Stack`, không có tab bar).
- **Web — đường thực tế**: điều hướng trong app (nav bar, link, `navigate`) qua `useBlocker` của
  `@tanstack/react-router@1.171.0` (đã xác nhận export tồn tại). `beforeunload` (đóng tab) **ngoài phạm vi**:
  dữ liệu mock không mất, và hộp thoại native của trình duyệt không mang được câu chữ `C17`.
- Không chặn khi đang mở sheet chi tiết / bàn phím (kiểm ở Phase 2/3 checklist).

### 2.6 Bất biến (không được phá)

1. **Kiểm tra đột xuất (`taskId`)**: nhánh riêng trong `analysis-page.tsx:300-370` giữ nguyên logic (thang
   `Kệ tiếp` / `Chụp After` / `Hoàn tất nhiệm vụ`). Chỉ đồng bộ nhãn nếu lệch giữa 2 app.
2. **Cảnh báo tin cậy thấp**: badge `Hệ thống chưa chắc` và nhánh `Sửa & chụp After` vẫn phải tồn tại sau khi
   xoá khối card. Xem §4 — plan `261211-2045` đang chờ và có thể xoá nút `Máy đọc sai` của Staff.
3. **Kệ sạch**: card xanh vẫn phải dẫn được tới kệ chưa chụp kế tiếp, không được là ngõ cụt.
4. **Một entry point**: mỗi nền tảng chỉ còn **một** đường vào màn Lượt châm từ màn này (CTA đáy). Nút header
   `Lượt châm của ca` trên web bị xoá (E5) — nếu giữ, nó bypass gate khi `capturing`.
5. **Không mất dữ liệu**: xoá khối card không được làm mất đường báo `Hết kho`, `Hệ thống nhận diện sai`,
   `Chụp After` — cả 3 phải có trong bảng chi tiết ô (§2.7).

### 2.7 Bảng chi tiết ô (bù cho khối card bị xoá)

Cùng nội dung trên 2 nền tảng, thứ tự nút cố định: `Châm ô này` (primary) · `Hết kho` · `Hệ thống nhận diện sai`
(+ ô lý do, nút `Ghi nhận` disabled tới khi có chữ).
Mobile hiện thiếu ô lý do (`cell-detail-sheet.tsx` chỉ có `Hết kho` + `Châm ô này`); web thiếu cả 3
(`analysis-page.tsx:459-470`).

Không có nút `Đưa vào lượt châm` (khác bản plan đầu): lượt châm **tự gộp** mọi ô `low/empty/wrong` của kệ đã
chụp, nên nút chỉ có tác dụng duy nhất là gọi `addToRefillRun` — mà hàm đó lại đánh dấu kệ "đã chụp", mở khoá
đúng cái gate của plan này. Đã xoá ở cả 2 app (2026-12-12).

## 3. Phases

| #   | Phase                                                        | File                                             | Phạm vi                     | Ước lượng | Status |
| --- | ------------------------------------------------------------ | ------------------------------------------------ | --------------------------- | --------- | ------ |
| 1   | Hợp đồng shared: dải kệ + giai đoạn + `activeShiftId` + test | [Phase 1](./phase-01-shared-phase-contract.md)   | `packages/shared` + 2 store | 2.5h      | done   |
| 2   | Mobile: màn Kết quả phân tích                                | [Phase 2](./phase-02-mobile-analysis-screen.md)  | `apps/mobile`               | 5h        | done   |
| 3   | Web: màn Kết quả phân tích                                   | [Phase 3](./phase-03-web-analysis-page.md)       | `apps/web`                  | 5h        | done   |
| 4   | Lượt châm của ca: gate + tick (cả 2 app)                     | [Phase 4](./phase-04-refill-run-both.md)         | 2 app                       | 4h        | done   |
| 5   | Hộp hỏi khi thoát + lưu tick                                 | [Phase 5](./phase-05-leave-guard-persistence.md) | 2 app + store               | 3h        | done   |
| 6   | Đồng bộ + kiểm chứng cuối                                    | [Phase 6](./phase-06-parity-verification.md)     | cả repo                     | 2h        | done   |

Thứ tự bắt buộc: 1 → (2 ∥ 3) → 4 → 5 → 6. Phase 4 phụ thuộc API shared của Phase 1; Phase 5 phụ thuộc chỗ đặt
tick của Phase 4.

Mỗi phase **một commit** (Conventional Commits), chạy kiểm tra phase đó rồi mới sang phase sau. **Không push khi
chưa hỏi người dùng** (AGENTS.md Rule 3).

## 4. Phụ thuộc chéo plan

- **`plans/261211-1957-review-4-issues` (completed)**: mục 13.1 đã quyết "chụp hết kệ rồi mới mở lượt châm".
  Plan này **hoàn tất phần hiện thực thiếu** đó. Không sửa plan cũ.
- **`plans/261211-1957-review-4-issues` phase-02** đã **thêm** nút `Máy đọc sai` + dialog lý do vào cả hai màn
  phân tích (mục `analysis-page.tsx`: "thêm nút Máy đọc sai + dialog lý do").
- **`plans/261211-2045-low-confidence-parallel-flow` phase-02** lại **gỡ** đúng nút đó khỏi hai file ấy (mục
  "Gỡ nút & dialog `Máy đọc sai`", theo `docs/dky2.docx`). Hai plan mâu thuẫn nhau về vòng đời của nút; **không**
  plan nào đã hoàn tất phần này trong repo.
  ⇒ Plan này **không quyết định thay**: bước chuyển nút vào bảng chi tiết ô (Phase 2.14–2.16, Phase 3.9–3.11) kiểm
  bằng `grep` trên code thực tế. Nút còn → chuyển; đã bị gỡ → bỏ qua, ghi chú PR. Làm ngược (chuyển một nút sắp bị
  xoá) là công cốc, nhưng xoá luôn một nút còn tồn tại là mất đường phản hồi model — nên phải đọc code, không đọc status.
- Quan hệ frontmatter: plan này `blocks`, `261211-2045` `blockedBy` — vì Phase 2 của nó sửa chính vùng card
  `ô cần xử lý` trên cả web và mobile (badge `Hệ thống chưa chắc`, nút `Sửa & chụp After`, nút `Máy đọc sai`).
  Sau khi plan này xoá khối card, Phase 2 của nó phải nhắm vào **bảng chi tiết ô** thay vì card.
  Phạm vi ảnh hưởng **chỉ Phase 2** của nó; Phase 1 (shared) và Phase 3 (manager) chạy độc lập.
- **`plans/261211-1128-staff-mobile-app` (pending nhưng code đã có trong repo)**: trùng file, không phụ thuộc;
  không cập nhật plan đó (status lệch là chuyện riêng, xử lý khi archive).

## 5. Kiểm chứng (chạy sau mỗi phase, đầy đủ ở Phase 6)

```powershell
bun run fmt; if ($LASTEXITCODE -eq 0) { bun run check }; if ($LASTEXITCODE -eq 0) { bun run test }; if ($LASTEXITCODE -eq 0) { bun run build --filter=web }; if ($LASTEXITCODE -eq 0) { bun run fmt:check }
```

Mobile: `bun run --filter=mobile check`. Test shared: `bun test packages/shared`.

## 6. Rủi ro

| Rủi ro                                                                    | Ảnh hưởng                                            | Giảm thiểu                                                                                                                              |
| ------------------------------------------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Tick `Đã lấy` chỉ sống trong RAM (mock store)                             | Reload/khôi phục app mất tick → nhân viên hoang mang | Ghi rõ ngoài phạm vi ở §0; Phase 4 thêm 1 dòng comment `shortcut:` + mở issue khi có API thật. Trong phiên (điều hướng qua lại) vẫn giữ |
| Xoá khối card làm mất đường `Hệ thống nhận diện sai`                      | Mất dữ liệu huấn luyện/phản hồi model                | §2.7 bắt buộc 4 thao tác trong sheet; checklist Phase 2/3 kiểm từng nút; §2.6 điều 2                                                    |
| `useBlocker` chặn cả điều hướng do chính màn hình phát ra (vd. mở camera) | Kẹt luồng                                            | Guard chỉ bật khi `phase === "capturing"` và bỏ qua điều hướng do chính màn hình chủ động (capture/refill) — checklist Phase 3          |
| Gate ở màn Lượt châm chặn nhầm khi mở từ tab khác                         | Nhân viên bị khoá không lối thoát                    | Banner khoá luôn kèm nút `Chụp tiếp`; nếu không xác định được ca (`shelfCount === 0`) thì không chặn                                    |
| Hai app lệch nhau lần nữa sau này                                         | Người dùng thấy 2 sản phẩm khác nhau                 | §2 là nguồn duy nhất; Phase 6 có checklist đối chiếu từng chuỗi `C1–C18`                                                                |

## 7. Tham chiếu

- Audit: `docs/ux-audit-analysis-screen-shift-context-2026-12-12.md` (NAV-02, NAV-03, NAV-04, NAV-05)
- Quy ước: `AGENTS.md`, `DESIGN.md`, `apps/web/AGENTS.md`, `apps/mobile/AGENTS.md`
- Code: `packages/shared/src/utils/refill-run.ts`, `packages/shared/src/utils/shift-shelves.ts`,
  `apps/mobile/src/features/staff/{components,api}`, `apps/web/src/features/staff/{components,api}`,
  `apps/web/src/lib/route-search.ts`
