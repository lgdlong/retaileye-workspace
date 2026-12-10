---
title: "Port mock-ui/staff → React (Store Staff)"
description: "Chuyển 5 màn store-staff từ mock tĩnh sang feature React thật trong apps/web: route /staff/*, TanStack Query, Zod, Phosphor thin, camera thật, UI parity mobile-first."
status: pending
priority: P1
effort: 10h
issue:
branch: dev
tags: [frontend, refactor, feature]
blockedBy: []
blocks: []
created: 2026-12-10
---

# Port `mock-ui/staff` → React (Store Staff)

## Overview

Thay `mock-ui/staff` (HTML/CSS/JS thuần, hash `#s1`–`#s5`, bottom sheet + camera overlay) bằng feature thật
trong `apps/web`: route `/staff/*`, Zod + TanStack Query trên store giả RAM, Phosphor thin, mobile-first
(360–430px), UI giống mock. Chưa có backend → điểm nối API nằm trong `features/staff/api`.

**Nguồn UI là mock** (giống admin/store-manager/chain-manager). `docs/ux/UX-Store-Staff.md` có gì mock chưa
có (skeleton, offline, empty state…) → backlog, **không nằm trong plan này**, trừ 3 chỗ bắt buộc vì register
yêu cầu: camera live, chặn desktop, chụp lại kệ.

Nguồn: `mock-ui/staff/{index.html,app.js,screens-1.js,screens-2.js,bootstrap.js,styles.css,screens.css}`.
Quy ước: `apps/web/AGENTS.md`, `AGENTS.md`, `DESIGN.md`.

## Architecture gap (đọc trước)

3 feature trước dùng `DashboardShell` (sidebar 260px + topbar) vì là dashboard desktop. **Staff không dùng
shell đó**: mock là mobile web, có bottom tab và chặn màn hình máy tính. Nên:

- **Không** sửa `src/components/layout/dashboard-shell.tsx`.
- Shell riêng `features/staff/components/staff-shell.tsx`: app bar (back / tiêu đề / badge / chuông / avatar)
  - `<Outlet/>` + bottom tab 4 mục + desktop guard + Toaster.
- Primitive mới dùng chung: `apps/web/src/components/ui/bottom-sheet.tsx` (Radix Dialog neo đáy, safe-area
  padding) — 5 sheet dùng nó. Không copy CSS mock.

Phần còn lại **y hệt** các page khác: schema Zod trong `packages/shared`, seed trong `apps/web/src/mock-data`,
feature `api/ + components/ + hooks/ + lib/ + index.ts`, route mỏng, parity bằng `agent-browser`, test vitest.

## Phases

| #   | Phase                                                     | Effort |
| --- | --------------------------------------------------------- | ------ |
| 1   | Shared schema + seed + mock store + query hooks           | 2h     |
| 2   | `/staff` mobile shell + desktop guard + 5 route mỏng      | 1.5h   |
| 3   | S1 Ca kiểm tra + S2 Quét QR & Chụp (2 bước + 3 sheet)     | 2h     |
| 4   | S3 Kết quả phân tích (lưới, legend, 3 panel, sheet ô)     | 1.5h   |
| 5   | S4 Cảnh báo (list/detail, tab, chip, search)              | 1h     |
| 6   | S5 Châm hàng & After-photo (camera thật, queue, backroom) | 1.5h   |
| 7   | Parity, a11y, test, checks                                | 0.5h   |

---

## Phase 1 — Shared schema, seed, mock store, hooks

**Create**

- `packages/shared/src/schemas/staff.ts`:
  - `StaffShelfSchema` `{ id, label, floor, counter }` (`id` = `"Kệ 3"`, `label` = `"Kệ 3 (mát)"`).
  - `StaffShelfCellSchema` `{ pos, row, col, sku, facing, status, conf, skuColor }` — **`status` dùng lại
    `SlotStatusSchema`** (`ok|low|empty|wrong|unchecked`) để không sinh enum thứ hai; UI map nhãn:
    `ok→Đủ`, `low→Sắp hết`, `empty→Trống`, `wrong→Sai SKU`, `unchecked→Chưa đọc`.
  - `StaffShiftStatusSchema = z.enum(["Chưa chụp","Đang làm","Đã xong"])`.
  - `StaffShiftSchema` `{ id, title, titlePrefix?, countdown?, shelves, progress, status, urgent, action:
"capture"|"done" }`; `StaffShiftListSchema = { today, week }`.
  - `StaffAlertHistoryEntrySchema` `{ time, label, status: StaffShiftStatusSchema? → dùng SlotStatus }` —
    mock lưu `badgeClass`; thay bằng `status: SlotStatusSchema`, nhãn lấy từ map chung.
  - `StaffAlertSchema` `{ id, tab: "pending"|"done", shelf, pos, row, col, sku, facing, status: SlotStatus,
time, duration, pendingApproval, skuColor, history }`.
  - `StaffOpenTaskSchema` `{ shelf, pos, sku, facing, status: SlotStatus, backTo: "s3"|"s4" }`.
  - `StaffBackroomRequestSchema` `{ sku, qty (int ≥1), note }`.
  - `StaffCaptureSchema` `{ shelf, photoDataUrl }` (ảnh chụp thật, có thể rỗng khi không có camera).
- `packages/shared/src/types/staff.ts` + export ở `types/index.ts`; `schemas/index.ts` thêm `export * from
"./staff"`.
- `apps/web/src/mock-data/staff/seed.ts` — seed **nguyên văn** từ `mock-ui/staff/app.js`:
  `STAFF_STORE` (`store "Circle K Q1"`, `staff "Nguyễn Văn A"`, `planogram "v3 (12/03)"`), `STAFF_SHELVES` (4 kệ,
  counter `Kệ 1/3 … Kệ 1/1`), `STAFF_BASE_CELLS` (12 ô, pos `H1·C1`…`H3·C4`, conf 38–96, skuColor
  `#D9534F/#1F9BCF/#CC8B37/#3F80EA`), `STAFF_PLANOGRAM_VARIANTS` (Kệ 1 / Kệ 2 / Kệ 4 — **đúng từng ô như
  mock `app.js:152-173`**, Kệ 3 là lưới gốc), `STAFF_SHIFTS` (3 hôm nay + 2 tuần này), `STAFF_ALERTS` (a1–a4
  kèm history), `STAFF_NOTIFICATIONS` (2 card chuông).
- `apps/web/src/mock-data/staff/ui.ts` — `STAFF_UI`: nhãn trạng thái (`Đủ/Sắp hết/Trống/Sai SKU/Chưa đọc`),
  hex (`#4BBF73/#CC8B37/#D9534F/#1F9BCF/#7F838E`), toast copy, backroom default qty `12`, camera fallback hint
  `"Không mở được camera — đang dùng khung mô phỏng"`, guard copy `"Chưa hỗ trợ màn hình máy tính"` /
  `"Vui lòng mở bằng điện thoại để dùng RetailEye Store Staff."` / `"Vẫn xem tiếp (bản xem trước)"`.
- `apps/web/src/features/staff/api/staff-store.ts` — state trong RAM:
  `cellsByShelf`, `capturedShelves`, `alerts`, `backroomRequests`, `captures`,
  `cellsFor(shelfId)` (clone base + variant, chuẩn hoá `facing`/`conf` **y như mock**: `unchecked → facing "—",
conf 40`; `empty → "0/full", 70`; `low → "1/full", 80`; còn lại `full/full`, 92 nếu facing không có `/`),
  `markShelfCaptured(shelfId)` (**lần đầu giữ `unchecked`; chụp lại thì mọi `unchecked → ok`, facing
  `full/full`, conf 88**), `resolveShelfCell(shelf, pos)` (set `ok`, `full/full`, conf 88), `resolveAlertFor(shelf,
pos)` (alert `tab → "done"`, `status → "ok"`, `duration → "Đã châm xong lúc HH:mm"`, `history.unshift`),
  `openTasks()` (pending alerts + ô lỗi của các kệ đã chụp, **dedupe theo `shelf + pos`**),
  `recordCapture`, `submitBackroom`, `resetStaffStore()`.
- `api/keys.ts`, `api/use-staff-queries.ts` (`useShiftsQuery`, `useShelfCellsQuery(shelf)`, `useAlertsQuery`,
  `useOpenTasksQuery`, `useStaffShellQuery`), `api/use-staff-mutations.ts` (`useCaptureShelfMutation`,
  `useResolveCellMutation`, `useSubmitBackroomMutation`).
- `apps/web/tests/unit/staff/seed.test.ts`: 4 kệ, 12 ô/kệ, variant Kệ 1/2/4 khớp mock, alert a1–a4 khớp
  cell tương ứng (`shelf+pos → cùng sku + cùng status`), `openTasks()` dedupe.

**Quy ước**: state UI (segment, bước quét, tab/chip/search S4, queue S5) sống trong search params hoặc
`useState`, **không** nhét vào store giả. Store giả chỉ giữ dữ liệu mà capture/châm làm thay đổi.

## Phase 2 — `/staff` mobile shell + 5 route

**Create**

- `apps/web/src/components/ui/bottom-sheet.tsx` — Radix Dialog, `side=bottom`, `translate-y` animation,
  `padding-bottom: max(20px, env(safe-area-inset-bottom))`, `role="dialog" aria-modal`, Esc + backdrop đóng,
  trả focus về phần tử mở.
- `features/staff/components/staff-shell.tsx`:
  - `StaffAppBar`: nút quay lại (chỉ hiện ở S3/S4 detail/S5 active), `h1` 13.2px/500 trắng, badge trạng thái S3
    (`Đang châm` warning / `Còn ô chưa đọc` warning / `Đạt chuẩn` success), nút tìm kiếm (chỉ S4 list), chuông
    (+ chấm đỏ) → sheet thông báo, avatar `A` → sheet tài khoản.
  - `StaffBottomTabs` 4 mục `Ca → /staff/shifts` (`SquaresFour`), `Chụp → /staff/capture` (`Camera`),
    `Cảnh báo → /staff/alerts` (`Warning`), `Việc → /staff/tasks` (`Checks`). S3 giữ tab **Chụp** active.
  - `StaffDesktopGuard`: hiện khi `@media (min-width:768px) and (hover:hover) and (pointer:fine)`; nội dung đúng
    3 câu copy ở `STAFF_UI`; bấm "Vẫn xem tiếp" → ẩn bằng state (không dùng CSS specificity).
  - `Toaster` (sonner) + `IconContext weight="thin" size={16}`.
- `features/staff/lib/search.ts`:
  - `staffAnalysisSearchSchema = { shelf?: string }`
  - `staffAlertsSearchSchema = { tab?: "pending"|"done", filter?: "all"|"empty"|"wrong"|"pending_approval", q?: string, alert?: string }`
  - `staffTasksSearchSchema = { shelf?: string, queue?: string (pos, phân cách `,`), back?: "s3"|"s4" }`
  - tất cả `.catch(undefined)` như `managerAlertsSearchSchema`.
- Route mỏng (`apps/web/src/routes/staff/`): `route.tsx` (`StaffShell`), `index.tsx` (redirect
  `/staff/shifts`), `shifts.tsx`, `capture.tsx`, `analysis.tsx`, `alerts.tsx`, `tasks.tsx` — mỗi file ≤20 dòng,
  chỉ `validateSearch` + render component từ `@/features/staff`.
- `features/staff/index.ts` barrel: export 5 page, `StaffShell`, 3 search schema, `resetStaffStore`,
  `staffStore` (cho test).

Mobile layout: `min-h-dvh`, `max-w-[430px] mx-auto`, `overscroll-contain`, không có scroll ngang ở 360px.
Font Poppins 13.2px/400 body, 500 nút/tiêu đề, 700 chỉ `th` (không có bảng ở staff).

## Phase 3 — S1 Ca kiểm tra + S2 Quét QR & Chụp

**S1** (`screens-1.js:5-101`): segment `Hôm nay | Tuần này` (state `useState`, không vào URL); card ca:
title (đột xuất có countdown vàng), danh sách kệ, `progress` **tính lại từ `capturedShelves`**
(`done/total kệ chụp`), pill `Chưa chụp|Đang làm|Đã xong`; card đột xuất viền primary. Bấm card `capture` →
`/staff/capture` (chọn sẵn kệ đầu tiên của ca, `?shelf=`); card `done` → toast
`"Ca này đã hoàn thành chụp kiểm tra"`. FAB "+📷" chỉ ở S1 → `/staff/capture` (chụp tự do, không counter).

**S2** (`screens-1.js:102-143`, `screens-2.js:546-663`):

- Bước 1 (mặc định): khung QR (SVG QR tĩnh như mock), dòng `"Đưa mã QR vào giữa khung"`, **label + `<select>`
  4 kệ** (`"Hoặc chọn kệ trong danh sách"`, option đầu `"Chọn kệ trong danh sách…"`), nút `Nhập mã kệ`
  (BottomSheet: input mặc định = kệ đang chọn, 4 chip chọn nhanh, `Xác nhận`/`Hủy`; gõ tự do không khớp kệ nào →
  tạo shelf `{id: value, floor: "Tầng 2", counter: "Kệ 2/3 trong ca"}` như mock), nút `Giả lập quét được`
  (toast `"Đã nhận diện mã QR: {shelf}"`).
- Bước 2: header `{shelf.id} · {shelf.floor}` + counter, toggle `Đèn pin` (chỉ đổi nhãn/visual, không có torch
  thật — ghi `shortcut:`), `CameraPreview` 4 góc hướng dẫn, hint `"Đưa toàn bộ kệ vào khung"`,
  `Chọn kệ khác` (BottomSheet 4 nút), shutter `◉` → loading `"Đang gửi ảnh & phân tích…"` 700ms →
  `markShelfCaptured` + `recordCapture` → `/staff/analysis?shelf=`.
- `Chọn kệ khác` / `Quét lại QR` không được reset `capturedShelves`.

**Camera** (`hooks/use-camera.ts`): `getUserMedia({ video: { facingMode: "environment" }, audio: false })`,
state `idle|live|denied|unsupported`, `stop()` tắt hết track khi unmount/đóng sheet. Dùng chung cho S2 bước 2 và
S5 overlay (`CameraPreview` component nhận `videoRef|fallbackSvg|hint`). Không camera/quyền bị từ chối →
hiện `CameraPreviewFallback` (SVG hướng dẫn) + hint ở `STAFF_UI`. `shortcut:` không có đèn pin thật, chỉ đổi
nhãn — nâng cấp khi có `MediaStreamTrack.applyConstraints({advanced:[{torch:true}]})`.

## Phase 4 — S3 Kết quả phân tích

`screens-1.js:145-342`. Đọc `?shelf=` (mặc định `Kệ 3`).

- Meta hàng đầu: `"Planogram: v3 (12/03) · Circle K Q1"` + `"Chạm ô để xem"`.
- Lưới 3×4 `ShelfPhoto`: layout CSS grid (không port SVG mock) — mỗi ô `button` hiện `pos`, chai theo
  `skuColor` (2–3 vạch), viền + nền theo trạng thái (`ok` xanh, `low` vàng, `empty` đỏ, `wrong` cyan,
  `unchecked` xám + nhãn `—`). Ô `unchecked` bấm được nhưng sheet không có nút hành động.
- Legend 5 chip `nhãn + count`.
- Tiêu đề `"{open} ô cần xử lý"` + `" · {unread} ô chưa đọc"` khi `unread > 0`.
- 3 panel loại trừ nhau:
  - `open === 0 && unread === 0` → success `"✓ Kệ đạt chuẩn"` / `"Không có ô nào cần châm"` / nút
    `"Chụp kệ tiếp"` (→ `/staff/capture`, chế độ tự do); **ẩn** `Châm tất cả`.
  - `open === 0 && unread > 0` → warning `"Còn {n} ô chưa đọc"` / `"Chụp lại kệ để AI đọc các ô còn lại"` /
    nút `"Chụp lại kệ"` (→ `/staff/capture?shelf=` bước 2); **ẩn** `Châm tất cả`.
  - `open > 0` → list dòng `{pos} · {sku}` + badge + 2 nút `Châm` (→ `/staff/tasks?shelf=&queue={pos}&back=s3`)
    và `Hết kho` (BottomSheet backroom); sticky CTA `Châm tất cả` → `/staff/tasks?shelf=&queue={pos,pos,pos}&back=s3`.
- Bấm ô → `CellDetailSheet`: `"Ô {pos} · {sku}"`, badge trạng thái, `"Số lượng: {facing} · Planogram v3 (12/03)"`,
  `"Độ tin cậy {conf}%"` + progress. Nút: **`Châm ô này` cho MỌI trạng thái trừ `unchecked`**; riêng
  `unchecked` chỉ hiện muted text `"Chụp lại nếu cần"`; luôn có `Đóng`. `Châm ô này` → `/staff/tasks?shelf=&queue={pos}&back=s3`
  với facing `"Số lượng {facing} · cần châm"`.
- App bar: badge `Đang châm` khi `open > 0`, `Còn ô chưa đọc` khi `unread > 0`, còn lại `Đạt chuẩn`; back → `/staff/capture`.

## Phase 5 — S4 Cảnh báo

`screens-2.js:5-136`.

- App bar: nút `Tìm kiếm` → input `"Tìm theo kệ hoặc SKU..."` (search param `q`).
- Tab `Cần xử lý (N)` / `Đã xong` (`tab`), chip `Tất cả | Trống | Sai SKU | Chờ duyệt` (`filter`), lọc thêm `q`
  trên `shelf + pos + sku` (lowercase).
- Row: thumbnail theo trạng thái (ô xám + `!` cho `empty`, 2 vạch màu cho loại khác), title
  `"{shelf} · {pos} · {sku}"`, badge trạng thái + giờ + `Chờ duyệt` khi `pendingApproval`.
- Empty: `"Không có cảnh báo phù hợp"`.
- Detail (`?alert={id}`): lưới kệ có overlay + ô highlight đậm (`highlightPos`), card `"{sku} · số lượng {facing}"`
  - badge, `duration`, `"Lịch sử ô này"` timeline (`time` + badge), action bar `Châm ngay`
    (→ `/staff/tasks?shelf=&queue={pos}&back=s4`) và `Báo hết kho` (BottomSheet). Back → list (xoá `alert`).

## Phase 6 — S5 Châm hàng & After-photo

`screens-2.js:191-480, 720-750`.

**List (không có `queue`)**: header `"Việc đang mở"`, dòng từ `openTasks()` → `"{shelf} · {pos}"` + badge +
SKU; click → `/staff/tasks?shelf=&queue={pos}&back={task.backTo}`; rỗng → `"Không còn việc nào"`.

**Active (có `queue`)**: card SKU + `Ô {i}/{n}` (khi queue > 1) + badge `pos` + `"Số lượng {facing} · cần châm"`;
`CameraPreview` khung 1 ô (`buildS5CameraSvg` → component, giữ text `"Khung hướng dẫn 1 ô · {pos}"`); nút
`Chụp after-photo` mở **overlay camera toàn màn** (`BottomSheet` full-height hoặc overlay riêng):
tiêu đề `"After-photo · {pos}"`, nút ✕, camera live (fallback SVG + hint), hint `"Căn đúng ô rồi bấm chụp"`,
shutter → loading `"Đang phân tích…"` 1200ms → kết quả.
Nút demo `Mô phỏng: Đạt | Chưa đạt | Không đọc được` giữ nguyên (thứ mock có, dùng để trình diễn 3 nhánh).

**Kết quả** (`renderS5Result`, `screens-2.js:328-410`) — text **nguyên văn**:

- `pass`: đóng cell (`status ok`, `facing full/full`, **`conf = max(conf, 95)`**), `resolveAlertFor` (alert
  `tab done`, `status ok`, `pendingApproval false`, `time = HH:mm hiện tại`, `duration "Đã châm xong lúc HH:mm"`,
  `history.unshift {time, label "Đủ"}`). Panel success `"✓ Đã hoàn thành"` + `"Task đã đóng"` + nút
  `"Ô tiếp theo ({i+2}/{n})"`; bấm nút → sang ô kế + toast `"Đã chuyển sang ô {pos} · {sku}"`. Ô cuối (hoặc
  queue 1) → panel `"✓ Đã xong cả {n} ô"` (n>1) hoặc `"✓ Đã hoàn thành"` (n=1) + `"Tất cả ô cần châm đã được
xác nhận"` + `"Về kệ"`.
- `unread`: warning `"! Không đọc được ảnh"` + `"Ảnh mờ hoặc thiếu sáng — chụp lại ô {pos} để AI phân tích"` +
  `"Chụp lại"` (mở lại overlay camera).
- `fail`: warning `"! Chưa đạt chuẩn"` + `"Còn 2 ô trống ở hàng 2"` + `"Chụp lại"`.
  `Báo hết kho sau` → BottomSheet: `"{sku} · đề nghị {qty}"`, stepper `− / qty / +` (min 1), textarea
  `"Ghi chú thêm (tùy chọn)..."`, `Gửi` → `submitBackroom` + toast `"Đã ghi nhận, chờ quản lý"`, `Hủy`.
  Backroom **không** đóng task (giữ queue).

**Sheet chuông**: `"Thông báo · Circle K Q1"` + 2 card (`"Ca đột xuất mới: Kệ 4"` / `"Hạn hoàn thành còn 2g15p"`,
`"Planogram Kệ 3 đã cập nhật v3 (12/03)"` / `"Áp dụng từ ca sáng hôm nay"`) + `Đóng`.
**Sheet avatar**: tên, `"Cửa hàng: Circle K Q1 · Nhân viên ca"`, `Đăng xuất` → toast
`"Phiên làm việc vẫn giữ để demo"`, `Đóng`.

## Phase 7 — Parity, a11y, test, checks

1. Parity bằng **agent-browser CLI** (không viết script JS thuần), viewport 390×844:
   `agent-browser set viewport 390 844` → mở mock `file:///…/mock-ui/staff/index.html#s1..#s5` và
   `http://localhost:5173/staff/{shifts,capture,analysis,alerts,tasks}`; `snapshot` + `screenshot` lưu
   `reports/sN-mock.png` / `sN-react.png`; so text chính (tiêu đề, badge, nút, panel).
2. Desktop guard: viewport 1280×800 → mock `#desktopGuard` `display:flex`, React guard phải hiện;
   bấm "Vẫn xem tiếp" → ẩn.
3. A11y: bottom sheet focus trap + Esc + trả focus; ô lưới là `button` thật (Enter/Space); tab/chip có
   `aria-selected`/`aria-pressed`; toast `aria-live="polite"` (sonner lo).
4. Test vitest `apps/web/tests/unit/staff/staff.test.tsx`: (a) S3 hiện `"Còn 2 ô chưa đọc"` + **không** hiện
   "Kệ đạt chuẩn" cho Kệ 4; (b) châm 1 ô Kệ 3 chỉ đổi Kệ 3, Kệ 4 không đổi; (c) S4 lọc `Sai SKU` còn 1 dòng và
   `pending` giảm khi alert được resolve; (d) `openTasks()` không nhân đôi ô đã có alert.
5. `bun run check && bun run test && bun run build --filter=web && bun run fmt:check` từ root; `bun fmt` chỉ
   chạy scoped `mock-ui`/`apps/web/src` khi cần.
6. `grep -rn "lucide-react" apps/web/src/features/staff apps/web/src/routes/staff` = 0.

## Definition of done

- 5 URL thật render đúng 5 màn (`/staff/shifts`, `/staff/capture`, `/staff/analysis`, `/staff/alerts`,
  `/staff/tasks`), không còn hash `#sN`.
- Planogram theo từng kệ, ô `unchecked` chỉ resolve khi **chụp lại**; admin/store-manager/chain-manager
  không hồi quy (không sửa file của họ).
- Camera thật cho after-photo + chụp kệ, fallback SVG khi không có quyền/không có camera.
- Mobile 360–430px không tràn ngang; desktop ≥768px hiện guard.
- Text tiếng Việt giữ nguyên; checks phase 7 xanh; ảnh parity + report trong `reports/`.
