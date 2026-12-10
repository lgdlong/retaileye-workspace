---
title: "Port mock-ui/chain-manager → React (Chain Manager)"
description: "Chuyển 5 màn chain-manager từ mock tĩnh sang feature React thật trong apps/web: route /chain/*, TanStack Query, Zod, Phosphor thin, UI parity."
status: pending
priority: P1
effort: 11h
issue:
branch: dev
tags: [frontend, refactor, feature]
blockedBy:
  [plans/261210-0827-admin-react-migration, plans/261210-0900-store-manager-react-migration]
blocks: []
created: 2026-12-10
---

# Port `mock-ui/chain-manager` → React (Chain Manager)

## Overview

Thay `mock-ui/chain-manager` (hash `#c1`–`#c5`, 1 modal dùng chung) bằng feature thật trong `apps/web`:
route `/chain/*`, Zod + TanStack Query trên store giả RAM, Phosphor thin, dialog shadcn, UI giống mock.
Nguồn UI = mock (như admin/store-manager); `docs/ux/UX-Chain-Manager.md` có mà mock chưa có → backlog, không
nằm trong plan này.

Nguồn: `mock-ui/chain-manager/{index.html,app.js,screens-1.js,screens-2.js,events.js,styles.css,components.css,chain.css}`.

## Phases

| #   | Phase                                       | Effort |
| --- | ------------------------------------------- | ------ |
| 1   | Shared schema + mock store + hooks          | 1.5h   |
| 2   | `/chain` shell (dùng shell chung) + 5 route | 1.5h   |
| 3   | C1 So sánh chuỗi + C2 Phân tích thiếu hàng  | 2h     |
| 4   | C3 Chi tiết cửa hàng                        | 1.5h   |
| 5   | C4 Kiểm tra đột xuất (2 tab + 1 modal)      | 2h     |
| 6   | C5 Kiểm soát chất lượng                     | 1h     |
| 7   | Parity, a11y, test                          | 1h     |

---

## Phase 1 — Shared schema, mock store, hooks

**Create**

- `packages/shared/src/schemas/chain-manager.ts`: `ChainTargets`, `StoreSlot` (`ok|low|empty|wrong|unchecked`),
  `StoreShelf`, `ChainStore` (id/name/osa/coverage/missed/dismissal/dismissCount/dismissReason/trust/shelves),
  `TopSku`, `RecurringZone`, `HeatCell`, `SpotAudit` (`status Mới gửi|Đã chụp|Đang chờ`),
  `RandomConfig`, `CrossCheckPhoto` (`verdict Khớp|Lệch`, `thumbPattern ok|warn|err`), `CrossCheckSummary`.
- `packages/shared/src/types/chain-manager.ts`.
- `apps/web/src/features/chain-manager/api/chain-store.ts`: seed nguyên văn từ
  `mock-ui/chain-manager/app.js:13-410` — gồm `makeSlots()` (3 kệ, biến thể theo store id: q3 empty H1·C3,
  q1 wrong H3·C1 Kệ 1, td unchecked H3·C4 Kệ 1, …), 3 stores, targets `{osa 90, coverage 85, dismissal 15,
missedPerWeek 1}`, osa4Weeks, topSkus 4, recurringZones 2, topZoneHeat 12, spotAuditHistory 2,
  randomConfig, crossCheckPhotos 5 + summary `{total 12, mismatch 3, match 9}`. Kèm `resetChainStore()`.
- `api/keys.ts`, `use-chain-queries.ts`, `use-chain-mutations.ts` (saveTargets, sendSpotAudit, add/remove
  peak window, saveRandomConfig, markMismatch).
- fixtures + `chain-manager.fixtures.test.ts` (3 stores, 3 shelves/store, 12 slots/shelf, trust 92/84/61,
  summary khớp 9 lệch 3).

## Phase 2 — `/chain` shell + 5 route

Dùng `src/components/layout/dashboard-shell.tsx` (tách ở SM phase 2), không copy.
`features/chain-manager/components/chain-shell.tsx`: brand subtitle "Chain Manager", avatar "C".

**Sidebar** (mock `index.html:45-137`):

| Nhóm      | Item → route                                                                                                                               |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| CHUỖI     | So sánh chuỗi → compare (`SquaresFour`) · Phân tích thiếu hàng → shortage (`ChartBar`) · Chi tiết cửa hàng → store-detail (`Storefront`)   |
| KIỂM SOÁT | Kiểm tra đột xuất → spot-audit (`ClockCounterClockwise`) badge info `2` · Kiểm soát chất lượng → quality (`ShieldCheck`) badge warning `1` |

**Topbar khác admin/SM**: thêm `chainScopeSelect` (Circle K (3 cửa hàng) | Q1 | Q3 | Thủ Đức) trước search;
search placeholder "Tìm cửa hàng, SKU, kệ..."; chuông → toast nội dung cố định (mock `app.js:587-594`),
**không** navigate; avatar "C".

Route: `routes/chain/{route.tsx,index.tsx → redirect /chain/compare,compare,shortage,store-detail,spot-audit,quality}`.
Search params: `q`, `scope`, `store` (C3), `tab` (C4 `send|config`) — `validateSearch` an toàn.

**Hành vi chung** (mock `app.js:434-448,568-585`): `scope` lọc bảng C1 và đồng bộ `store` C3 khi đổi;
`q` lọc C1 theo tên cửa hàng và C2 theo tên SKU/kệ.

## Phase 3 — C1 + C2

**C1** (`screens-1.js:6-233`): toolbar badge "Hôm nay: 12/03" + meta chỉ tiêu (OSA/Độ phủ/Ca bỏ sót/Tỷ lệ bỏ qua);
4 KPI (OSA TB 90,9% · Độ phủ 85,0% · Ca bỏ sót/tuần 1 · Tỷ lệ bác bỏ TB 11,7%, chú thích "Thủ Đức cao (22%)");
info-banner "Lưu ý Độ phủ tách khỏi OSA" (giữ nguyên chữ, có `<strong>/<em>`); bảng 3 cửa hàng
(Cửa hàng / OSA + chip Đạt|Dưới chỉ tiêu / Độ phủ + chip / Ca bỏ sót/tuần + (Đạt)|(Vượt) / Tỷ lệ bỏ qua + chip /
Điểm tin cậy nút `x/100` màu theo ngưỡng 80/60). Row click → `/chain/store-detail?store=<id>`; nút trust
`stopPropagation` → modal "Điểm tin cậy · {store}" 4 dòng (Điểm tổng hợp, Chấm chéo khớp "Khớp cao|Có sai lệch",
Tỷ lệ bác bỏ, Ca bỏ sót).
Grid-2: bar chart 4 tuần (đường chỉ tiêu theo `targets.osa`) + card "Thiết lập chỉ tiêu chuỗi (CM-04)"
(3 input number: OSA 50–100 step .1, Độ phủ 50–100 step .1, Tỷ lệ bỏ qua 1–50 step 1 + "Lưu chỉ tiêu").
Submit: NaN → toast lỗi "Vui lòng nhập giá trị chỉ tiêu hợp lệ."; hợp lệ → cập nhật targets, chip Đạt/Vượt và
đường chart đổi ngay, toast "Đã lưu chỉ tiêu chuỗi (OSA ≥ x%, Độ phủ ≥ y%, Tỷ lệ bỏ qua ≤ z%)".

**C2** (`screens-1.js:236-389`): toolbar badge "7 ngày qua (06/03 – 12/03)" + meta "Tổng hợp từ 3 cửa hàng";
bảng "Top SKU thiếu (7 ngày)" (Mã SKU monospace / Tên / Số lần thiếu + inline bar theo max 9 / Phạm vi /
Kệ hay thiếu); empty → "Không tìm thấy SKU phù hợp."; grid-main-aside: bảng "Vùng kệ tái diễn" (badge đỏ số lần)

- "Bản đồ nhiệt 3x4 · Kệ 3 (mát)" 12 cell level 0–3, badge "Đỉnh: H2·C2 (5 lần)", legend 4 mức.

## Phase 4 — C3 Chi tiết cửa hàng

`screens-2.js:6-269`. Toolbar: breadcrumb `Chuỗi Circle K › {store} › {shelf}` (link về C1) + select cửa hàng.
3 KPI (OSA + Đạt/Dưới chỉ tiêu; Độ phủ + Đạt độ phủ/Thiếu độ phủ; Điểm tin cậy + "Bác bỏ x% · Bỏ sót n ca").
Bảng "Danh sách kệ · {store}" (Tên kệ/Nhóm hàng/OSA/Độ phủ/Ô lỗi/Ảnh gần nhất) — row chọn kệ, badge
"Chế độ chỉ đọc (Chain Manager)". Grid-main-aside: lưới 3×4 tile (code + badge trạng thái + SKU + "Số lượng: x/y"),
drawer: header kệ·ô + badge, ảnh mock lưới 3×4 (`photo-slot`: ô lỗi theo status, ô đang chọn outline trắng,
ảnh header "Ảnh chụp {time} · 12/03" + tên cửa hàng), KV (Cửa hàng, Vị trí ô, SKU kỳ vọng, Số lượng hiện tại/chuẩn,
Trạng thái). Đổi store giữ kệ/ô nếu còn tồn tại (mock giữ `c3ShelfName`, fallback kệ đầu).

## Phase 5 — C4 Kiểm tra đột xuất (2 tab)

`screens-2.js:272-498`.
**Tab bar**: "Gửi kiểm tra đột xuất" | "Cấu hình chụp ngẫu nhiên" (tab trong URL `?tab=`).

**Tab send** (grid-2): card form — "Chọn cửa hàng" checkbox list 3 dòng (phải "Độ phủ x%"), mặc định chọn
Q1 + Thủ Đức; select kệ (3 kệ + "Tất cả kệ", default "Kệ 3 (mát)"); select khung giờ 4 mục, có nhãn
"(Cao điểm)" cho 11:30–13:00 và 17:00–19:00, default 14:00–16:00; input `datetime-local` default
`2026-03-12T16:00`; textarea ghi chú placeholder "Ví dụ: Kiểm tra châm hàng Sting 330ml đầu giờ chiều...";
submit → 0 cửa hàng: toast lỗi "Vui lòng chọn ít nhất 1 cửa hàng."; hợp lệ: unshift 1 dòng/cửa hàng
(status "Mới gửi", badge info, hạn format `dd/MM HH:mm`) + toast "Đã gửi kiểm tra đột xuất tới N cửa hàng".
Card "Lịch sử kiểm tra đột xuất hôm nay (12/03)" badge số lượt + bảng 5 cột.

**Tab config**: input text giờ bắt đầu/kết thúc (06:00/22:00); chip khung giờ cao điểm
`11:30-13:00`, `17:00-19:00` mỗi chip nút × xoá + nút "+ Thêm" mở **modal chung** tiêu đề
"Thêm khung giờ cao điểm cần tránh", input text default `20:00-21:00`, footer Hủy/Thêm; submit thêm chip nếu
chưa trùng rồi đóng; số ảnh/tuần 1–30 (6); thời lượng tối thiểu 30–180 step 15 (60); "Lưu cấu hình" → toast
"Đã lưu cấu hình chụp ngẫu nhiên cho toàn chuỗi".

**Modal chung** (`index.html:224-255`, `app.js:500-520`): `modal-sm`, title động, body HTML, footer mặc định
"Đóng"; focus trap Tab, Esc đóng, click overlay đóng, trả focus. React: 1 `Dialog` state
`{title, body, footer}` hoặc 2 dialog riêng (trust, add-peak) — ưu tiên 2 dialog riêng cho đơn giản, giữ đúng
tiêu đề/nội dung.

## Phase 6 — C5 Kiểm soát chất lượng

`screens-2.js:500-676`. Card bảng "Tỷ lệ bác bỏ cảnh báo theo cửa hàng (ngưỡng {targets.dismissal}%)" + badge
warning "Circle K Thủ Đức vượt ngưỡng": row vượt ngưỡng có `row-warning`, cột Bác bỏ/Tổng ("4 / 100"),
Tỷ lệ (%) + badge "Vượt ngưỡng 15%" | "Đạt", Lý do phổ biến.
Grid-main-aside: "Chấm chéo chất lượng ảnh tuần này" header 3 badge (12 ảnh / 9 khớp / 3 lệch), bảng
(Cửa hàng / Ô (sku) / thumbnail 6 ô ok|warn|err / Verdict badge / Thao tác) — ảnh Lệch hiện text
"Đã đánh dấu lệch", ảnh Khớp có nút "Đánh dấu lệch" → verdict=Lệch, summary mismatch+1 match-1, toast
"Đã đánh dấu lệch cho ảnh tại {store} ({slot})". Card "Điểm tin cậy 3 cửa hàng": mỗi store name + badge
`x/100` + progress + meta "Tỷ lệ bỏ qua x% · Ca bỏ sót n/tuần".

## Phase 7 — Parity, a11y, test

1. Parity bằng `agent-browser` CLI (không script JS thuần): mock `#c1..#c5` vs `/chain/*`, 5 cặp snapshot +
   screenshot vào `plans/261210-0900-chain-manager-react-migration/reports/`.
2. A11y: modal focus trap/Esc/trả focus; row/tile `role="button" tabindex=0` Enter/Space; badge có text;
   toast `aria-live`.
3. Test (deterministic): chain scope lọc C1; save targets cập nhật chip + đường chart; send spot audit 0 store bị
   chặn / 2 store thêm 2 dòng; mark mismatch cập nhật summary. 4 ca.
4. `bun run check && bun run test && bun run build --filter=web && bun run fmt:check`.
5. `grep -rn "lucide-react" src/features/chain-manager` = 0.

## Definition of done

- 5 URL thật render đúng 5 màn (C4 có 2 tab qua `?tab=`), không còn hash `#cN`.
- Chain scope + global search hoạt động như mock; modal trust / add-peak đúng nội dung.
- Shell dùng chung admin/store-manager/chain; không copy sidebar.
- Checks phase 7 pass; ảnh parity trong `reports/`.
