---
title: "Port mock-ui/store-manager → React (Store Manager)"
description: "Chuyển 8 màn store-manager từ mock tĩnh sang feature React thật trong apps/web: route /manager/*, TanStack Query, Zod, Phosphor thin, UI parity."
status: pending
priority: P1
effort: 12h
issue:
branch: dev
tags: [frontend, refactor, feature]
blockedBy: [plans/261210-0827-admin-react-migration]
blocks: []
created: 2026-12-10
---

# Port `mock-ui/store-manager` → React (Store Manager)

## Overview

Thay `mock-ui/store-manager` (HTML/CSS/JS thuần, hash `#m1`–`#m8`, 2 dialog) bằng feature thật trong
`apps/web`: route `/manager/*`, dữ liệu Zod + TanStack Query trên store giả trong RAM, icon Phosphor weight
thin, dialog shadcn, UI giống mock. Chưa có backend → điểm nối API nằm trong `features/store-manager/api`.

**Nguồn UI là mock** (giống cách làm admin: mock = nguồn hình thức). `docs/ux/UX-Store-Manager.md` có gì
mock chưa có → backlog, **không nằm trong plan này**.

Nguồn: `mock-ui/store-manager/{index.html,app.js,screens-1.js,screens-2.js,events.js,styles.css,components.css}`.
Quy ước: `apps/web/AGENTS.md`, `AGENTS.md`, `DESIGN.md`.

## Phases

| #   | Phase                                                   | Effort |
| --- | ------------------------------------------------------- | ------ |
| 1   | Shared schema + mock store + query hooks                | 2h     |
| 2   | `/manager` shell (tách shared shell từ admin) + 8 route | 2h     |
| 3   | M1 Tổng quan + M4 Ca & tuân thủ                         | 2h     |
| 4   | M2 Cảnh báo (+ dialog bỏ qua) + M3 Phân tích kệ         | 2h     |
| 5   | M5 Giao việc (+ dialog giao) + M6 Nhu cầu nhập hàng     | 1.5h   |
| 6   | M7 Planogram + M8 Lịch kiểm tra                         | 1.5h   |
| 7   | Parity, a11y, test                                      | 1h     |

---

## Phase 1 — Shared schema, mock store, query hooks

**Create**

- `packages/shared/src/schemas/store-manager.ts`: `ShelfSummary`, `ShelfSlot` (status
  `ok|low|empty|wrong|unchecked`), `Alert` (`type Trống|Sắp hết|Sai SKU`, `reviewStatus pending_review|auto_confirmed`),
  `RepeatError`, `Shift` (`status Đã xong|Đang làm|Không chụp`), `Task`, `RestockRequest`, `PlanogramCell`, `Schedule`.
- `packages/shared/src/types/store-manager.ts` (`z.infer` re-export).
- `apps/web/src/features/store-manager/api/store.ts`: seed **nguyên văn** dữ liệu từ `mock-ui/store-manager/app.js:5-402`
  (SKUS, EMPLOYEES, shelves, osa7Days, alerts 5, m3SlotsByShelf 3 kệ, repeatErrors 4, shifts 6, tasks 2,
  restockRequests 4, m7Grid 12, schedules 5). Kèm `resetStore()` cho test.
- `api/keys.ts`, `api/use-manager-queries.ts`, `api/use-manager-mutations.ts` (mutate trên store:
  confirm/dismiss alert, add task, submit restock, update planogram cell, publish, add schedule).
- `apps/web/src/features/store-manager/fixtures/store-manager.fixtures.ts` + `store-manager.fixtures.test.ts`
  (assert số phần tử + 1 alert mỗi loại + ngưỡng confidence).

**Quy ước**: state cục bộ UI (filter, selected id, version, date range) sống trong search params hoặc
`useState`, **không** nhét vào store giả.

## Phase 2 — `/manager` shell + 8 route

**Refactor có kiểm soát**: tách shell admin thành shared để không copy 3 lần.

- Move `features/admin/components/{admin-shell,sidebar-nav,topbar}.tsx` → `src/components/layout/dashboard-shell.tsx`
  - `sidebar-nav.tsx` + `topbar.tsx`, nhận props `{ brandSubtitle, groups: {label, items}[], topbarTitle, search, actions }`.
- `features/admin` chỉ còn cấu hình nav riêng; **admin vẫn render y hệt** (admin phase 7 parity phải pass lại).
- `features/store-manager/components/manager-shell.tsx` dùng shell chung, `IconContext weight="thin" size=16`.

**Route** (`apps/web/src/routes/manager/`): `route.tsx` (layout) + `index.tsx` redirect →
`/manager/overview`; `overview|alerts|shelf-analysis|shifts|tasks|restock|planogram|schedules`.

**Sidebar** (2 nhóm, đúng mock `index.html:44-198`):

| Nhóm                | Item → route                                                                                                                                                                            | Badge                                                                    |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| GIÁM SÁT & VẬN HÀNH | Tổng quan → overview (`SquaresFour`) · Cảnh báo → alerts (`Warning`) · Phân tích kệ → shelf-analysis (`ChartBar`) · Ca & tuân thủ → shifts (`UserCheck`) · Giao việc → tasks (`Checks`) | Cảnh báo: số `pending_review` (danger-solid); Ca & tuân thủ: `1` warning |
| KỆ & CẤU HÌNH       | Nhu cầu nhập hàng → restock (`Package`) · Planogram → planogram (`GridFour`) · Lịch kiểm tra → schedules (`CalendarBlank`)                                                              | —                                                                        |

Topbar: h1 theo route; search 240px placeholder "Tìm cảnh báo · Enter"; chuông + badge `pending_review`;
avatar "A". Brand subtitle "Store Manager · Circle K Q1".

**Hành vi search** (mock `app.js:606-619`): đang ở `/manager/alerts` → gõ lọc ngay (debounce 300ms, ghi `q`
vào search param, giữ focus cuối chuỗi); Enter ở màn khác → navigate `/manager/alerts?q=`. Chuông → `/manager/alerts`.

## Phase 3 — M1 Tổng quan + M4 Ca & tuân thủ

**M1** (`screens-1.js:6-169`): toolbar (select kỳ `7d|today|month` + nút Làm mới cập nhật giờ + meta
"Cập nhật lúc HH:mm · Circle K Q1" + nút primary "Duyệt cảnh báo (N)"); 4 KPI card click được
(OSA 92,4% +2,4% · Độ phủ 91,7% 33/36 · Cảnh báo chờ duyệt N · Ca bỏ sót 1); card so sánh chỉ tiêu chuỗi
(Q1 92,4 · Q3 89,6 · Thủ Đức 90,8 + progress + badge "Đạt chỉ tiêu chuỗi (90%)"); grid-2: bar chart 7 ngày
(cột <90 đỏ "below-target", hôm nay xanh, đường chỉ tiêu 90%) + bảng 3 kệ (Tên/Loại/Ô đã chụp/OSA/Cảnh báo/
nút Giao việc).
KPI card → navigate: OSA→shelf-analysis, Độ phủ→shifts, Cảnh báo→alerts, Ca bỏ sót→shifts.

**M4** (`screens-1.js:557-673`): filter nhân viên + trạng thái; badge "1 ca bỏ sót"; bảng Nhật ký ca
(Nhân viên/Ca/Giờ/Kệ/Trạng thái/Số ô/Tuân thủ/Thao tác) — ca bỏ sót có badge đỏ + nút "Nhắc" (toast
"Đã gửi nhắc nhở cho X") + "Giao việc" (mở dialog).

## Phase 4 — M2 Cảnh báo + M3 Phân tích kệ

**M2** (`screens-1.js:186-405`): pill lọc `Tất cả|Trống|Sắp hết|Sai SKU|Chờ duyệt` (kèm count), search
200px, select Planogram `v3|v2`; grid-main-aside: bảng cảnh báo (Vị trí gồm kệ + ô·giờ / SKU / Loại lỗi /
Tin cậy % / Duyệt badge) + drawer chi tiết: ảnh mock lưới 3×4 (ô chọn highlight đỏ/vàng/xanh theo loại,
ô khác "Đạt"), header giờ + version, KV (SKU dự kiến, Số lượng hiện tại/chuẩn, Ghi chú AI), progress độ tin cậy
(<50 danger, <75 warning, else success), nút theo trạng thái: pending → Xác nhận / Bỏ qua / Giao việc;
đã xác nhận → badge "Cảnh báo đã xác nhận (chỉ đọc)" + Giao việc.
Xác nhận → set `auto_confirmed`, badge sidebar giảm, toast "Đã xác nhận cảnh báo".
Bỏ qua → dialog `modal-sm` "Bỏ qua cảnh báo": desc kèm kệ·ô (sku), 4 radio (AI nhận sai [default] / Hàng đã có
sẵn trên kệ / Ảnh mờ / thiếu sáng / Khác), textarea ghi chú, "Khác" mà trống → toast lỗi
"Vui lòng nhập ghi chú khi chọn Khác"; submit → xoá alert khỏi danh sách, toast "Đã bỏ qua cảnh báo".
Empty filter → row "Không có cảnh báo nào phù hợp bộ lọc hiện tại."

**M3** (`screens-1.js:408-554`): select 3 kệ + badge "Thời gian phản hồi TB: 1g 45p"; legend 5 trạng thái;
lưới 3×4 tile (code, SKU, "Số lượng: x/y · Lỗi 7 ngày: n") theo status class; bảng "Ô lỗi nhiều nhất (7 ngày)"
(4 dòng); drawer ô đang chọn: SKU theo Planogram / Số lượng hiện tại / Số lần lỗi (7 ngày) / Thời gian phản hồi TB

- nút Giao việc + link "Xem cảnh báo".

## Phase 5 — M5 Giao việc + M6 Nhu cầu nhập hàng

**M5** (`screens-2.js:6-52`): toolbar meta + nút "+ Giao việc mới"; bảng "Danh sách việc đang mở (N)"
(Đối tượng/Nhân viên/Hạn hoàn thành/Ưu tiên/Trạng thái).

**Dialog Giao việc** (`index.html:274-345`, `app.js:465-477,621-653`): 520px; summary "Đối tượng";
select nhân viên (kèm "· N việc đang mở"); Hạn hoàn thành text mặc định `12/03 14:00`; Ưu tiên
`Bình thường|Gấp`; Ghi chú textarea 200 ký tự; Hủy / Giao. Submit → `tasks.unshift` (Đang mở), đóng, nếu đang ở
tasks thì re-render, toast "Đã giao việc cho X". Mở từ mọi nút `.js-assign-btn` (M1 bảng kệ, M2 drawer,
M3 drawer, M4 ca bỏ sót, M5) với `data-target` đúng chuỗi.

**M6** (`screens-2.js:55-116`): info-banner "Phiếu này chỉ để ghi nhận nhu cầu... thực hiện ngoài hệ thống.";
nút "Gửi đề nghị" → toàn bộ `Chờ gửi` → `Đã ghi nhận`, toast "Đã gửi đề nghị nhập hàng (4 SKU)"; bảng 7 cột
(Mã SKU/Tên/Tồn kho/Đề nghị nhập/Lý do/Trạng thái/Nguồn).

## Phase 6 — M7 Planogram + M8 Lịch kiểm tra

**M7** (`screens-2.js:118-233`): select kệ + badge "v{published+1} · Bản nháp"; nút "Lưu nháp" (toast
"Đã lưu nháp Planogram {kệ}") + "Publish v4" (toast "Đã publish Planogram v4 thành công"); lưới 3×4
(tile: code, SKU, "Tối thiểu: n · Sức chứa: m"); drawer "Cấu hình ô Hx·Cy": select SKU (4 SKU), input số lượng
tối thiểu 1–12, sức chứa 1–20 (kẹp `cap >= min`), helper text đúng câu "Ngưỡng số lượng tối thiểu — AI dùng
để phân loại trạng thái Sắp hết khi chụp ảnh kệ." (không dùng "số mặt").

**M8** (`screens-2.js:236-328`): card "Thêm ca kiểm tra mới" (select kệ gồm "Kệ 1, Kệ 2, Kệ 3"; giờ HH:mm
default 10:00; số phút 15–180 default 30; select nhân viên; submit "Tạo ca" → unshift
"Ca kiểm tra mới (HH:mm)", Hằng ngày (12/03), Hoạt động + toast "Đã tạo ca kiểm tra mới"); bảng 7 ngày
(Tên ca/Tần suất/Kệ/Giờ bắt đầu/Thời lượng/Nhân viên/Trạng thái) + "Tổng N ca định kỳ".

## Phase 7 — Parity, a11y, test

1. Parity bằng `agent-browser` CLI (không viết script JS thuần): mở `mock-ui/store-manager/index.html#m1..#m8`
   và `/manager/{overview,alerts,shelf-analysis,shifts,tasks,restock,planogram,schedules}`, `snapshot --json` +
   `screenshot -o`, lưu 8 cặp ảnh + so text chính trong `reports/`.
2. A11y: dialog focus trap + Esc + trả focus; hàng bảng/tile `role="button"` `tabindex=0`, Enter/Space kích hoạt;
   badge có text; `aria-live` cho toast.
3. Test: store-manager feature test (filter alerts, confirm giảm badge, dismiss "Khác" thiếu ghi chú bị chặn,
   publish tăng version) — 4 ca, deterministic.
4. `bun run check && bun run test && bun run build --filter=web && bun run fmt:check`.
5. `grep -rn "lucide-react" src/features/store-manager src/components/layout` = 0.

## Definition of done

- 8 URL thật render đúng 8 màn, không còn hash `#mN`; dialog + toast + badge hoạt động như mock.
- Không copy shell: admin và store-manager dùng chung `src/components/layout/*`; admin parity không hồi quy.
- Mọi text tiếng Việt giữ nguyên (kể cả helper text M7, info-banner M6).
- Checks phase 7 pass; ảnh parity lưu trong `reports/`.
