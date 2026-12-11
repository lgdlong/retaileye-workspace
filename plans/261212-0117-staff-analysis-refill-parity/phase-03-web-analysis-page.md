# Phase 3 — Web: màn Kết quả phân tích

## Mục tiêu

Cùng nội dung, cùng câu chữ, cùng thang CTA như Phase 2 — nhưng dựng bằng DOM/Tailwind của `apps/web`. Không
dùng `<div>` giả nút: giữ `staffButton` và `BottomSheet` sẵn có.

Đọc trước: `plan.md` §2.1 → §2.3, §2.3b, §2.6, §2.7.

## File

| File                                                       | Việc                                       |
| ---------------------------------------------------------- | ------------------------------------------ |
| `apps/web/src/features/staff/components/analysis-page.tsx` | dựng lại phần thân + CTA đáy + sheet       |
| `apps/web/src/lib/route-search.ts`                         | `staffAnalysisSearchSchema` thêm `shiftId` |
| `apps/web/tests/unit/staff/staff.test.tsx`                 | cập nhật assert câu chữ cũ                 |

## Các bước

### Dữ liệu + header

- [ ] **3.1** `const effectiveShiftId = shiftId ?? staffStore.activeShiftId()`; `const run = useRefillRunQuery(effectiveShiftId)`.
      `const phase = deriveShiftPhase(run)`.
      `const [picked] = useState(() => staffStore.listPicked(effectiveShiftId ?? ""))` — chỉ đọc một lần lúc mount
      (điều hướng sang màn refill rồi quay lại sẽ mount lại, nên không cần đồng bộ focus như mobile). Dùng cho `C11`.
- [ ] **3.2** Dải trên cùng: bỏ nút `Lượt châm của ca` (`analysis-page.tsx:89-98`). Thay bằng tiêu đề `C1`
      (`Kệ 4 · v3 · 2/5 kệ`, ẩn phần tiến độ khi `run.shelfCount === 0`). Không còn entry point thứ hai (§2.6.4).
- [ ] **3.3** Dưới tiêu đề: dải kệ `run.shelfIds`, chip cao ≥ 44px, `role="button"`/`<button>`; trạng thái như
      §2.5 Phase 2. Kệ đang xem = `shelfId`. Bấm chip → `navigate({ to: "/staff/capture", search: { shelf: id, mode: "qr" } })`.
      `overflow-x-auto` + `whitespace-nowrap`, `focus-visible:ring-2 focus-visible:ring-primary`.
- [ ] **3.4** `staffAnalysisSearchSchema` thêm `shiftId: z.string().optional().catch(undefined)`; route
      `src/routes/staff/analysis.tsx` truyền tiếp `shiftId` xuống page.

### Chú giải

- [ ] **3.5** `LEGEND_ORDER` đổi thành `["ok", "empty", "low", "wrong", "unchecked"]` (khớp mobile).
      Web đã hiển thị `{meta.label} {count}` — giữ; không cần đổi `STAFF_STATUS_META` (`ok` đã là `Đủ`).

### Khối danh sách hàng của ca

- [ ] **3.6** Xoá tiêu đề `{issueItems.length} ô cần xử lý` (`analysis-page.tsx:126`) và toàn bộ khối
      `issueItems.map(...)` (`:170-265`).
- [ ] **3.7** Thêm khối mới thay chỗ đó: - `Hàng cần lấy · {run.pickRows.length} món` (`C4`), `text-[14px] font-medium text-white`. - 3 dòng đầu: `{sku} — {totalNeeded} món — {locations}` (`C8`), chấm màu `skuColor`, mỗi dòng là `<button>`
      mở `/staff/refill-run?shiftId=…`, cao ≥ 48px. - `capturing`: phụ đề `Tạm tính từ {formatShiftProgress(run)}` (`C5`) + cảnh báo màu `#CC8B37` (`C6`). - `Xem tất cả ({n})` (`C7`) khi > 3 dòng. - Rỗng → `Không có hàng cần lấy` màu `#94989B`.
- [ ] **3.8** Card xanh: `{shelfId} đạt chuẩn` + `Còn {n} kệ chưa chụp ({ds})` + nút `Chụp {kệ}` (`C12`),
      dùng `nextUncapturedShelf`. Giữ nhánh `Còn {unreadCount} ô chưa đọc` **chỉ khi** `run.shelfCount === 0`
      (không xác định được ca) — nếu không, trạng thái đó đã được phản ánh ở chú giải + danh sách hàng.

### Bảng chi tiết ô (BottomSheet)

- [ ] **3.9** Trong `BottomSheetContent` (`:437-472`) thêm, đúng thứ tự §2.7:
      `Châm ô này` (→ `navigate /staff/tasks?queue=[1 ô]`, tương đương `onRestockCell` mobile) ·
      `Hết kho` (→ `setBackroomTarget`) ·
      `Hệ thống nhận diện sai` (→ ô lý do + `Ghi nhận`, tái dùng `resolveAction` hiện có).
      Không có `Đưa vào lượt châm` — `addToRefillRun` đánh dấu kệ đã chụp và mở khoá gate (xem `plan.md` §2.7).
- [ ] **3.10** Ô lý do + `Ghi nhận` chuyển từ `BottomSheet` riêng (`:492-560`) vào **trong** sheet chi tiết ô;
      xoá `BottomSheet` thứ hai và state `aiWrongPos/aiWrongReason` ở page nếu không còn dùng.
- [ ] **3.11** Trước khi thêm, chạy `grep -n "nhận diện sai" apps/web/src/features/staff/components/analysis-page.tsx`.
      Nếu không còn: bỏ qua bước 3.9–3.10 phần thao tác đó và ghi chú trong PR. Quyết định dựa trên **code thực tế**,
      không dựa trên `status` của plan khác (xem `plan.md` §4).

### CTA đáy

- [ ] **3.12** Nhánh không có nhiệm vụ đột xuất (`:414-431`): thay nút `Mở lượt châm của ca` bằng đúng một nút theo
      `phase`, cùng đích và cùng điều kiện như Phase 2 bước 2.17:
      `capturing` → `C9`; `picking` chưa tick đủ → `C10`; `picking` + `isPickedComplete(run.pickRows, picked)` → `C11`;
      `clean` → không nút.
- [ ] **3.13** Giữ nguyên toàn bộ nhánh `activeTask` (`:300-370`). Nếu `activeTask` đang chạy thì nó thắng
      thang thường — không đổi logic, chỉ đảm bảo không render đồng thời 2 nút.
- [ ] **3.14** `grep -n "ô cần xử lý\|Mở lượt châm" apps/web/src` phải rỗng.

### Test

- [ ] **3.15** `apps/web/tests/unit/staff/staff.test.tsx:79-82`: bỏ assert `/1 ô cần xử lý · 2 ô chưa đọc/`.
      Thay bằng: - `expect(screen.queryByText(/ô cần xử lý/i)).toBeNull()` - `expect(await screen.findByText(/Hàng cần lấy · 1 món/)).toBeInTheDocument()` - không còn `Kệ đạt chuẩn` cho Kệ 4 trên S3 (giữ nguyên ý nghĩa cũ).
- [ ] **3.16** Thêm 1 case: khi `capturedCount < shelfCount`, nút đáy có chữ `Chụp ` và **không** có
      `Đi lấy hàng`; khi đã chụp đủ (dựng state bằng store) thì ngược lại. Dùng đúng cách seed hiện có trong file
      test, không tạo mock mới.

## Nghiệm thu

- [ ] Trên `/staff/analysis?shelf=Kệ 4`: không còn danh sách card ô; có dải kệ, khối `Hàng cần lấy`, một nút đáy.
- [ ] Bấm chip kệ → sang `/staff/capture` đúng kệ. Bấm một ô ở lưới → sheet có 4 thao tác.
- [ ] `bun run check`, `bun run test --filter=web` xanh.
- [ ] Commit: `feat(web): mirror shift refill list and staged CTA on staff analysis page`.

## Rủi ro

- Nhánh `activeTask` dùng `unaddressedItems` tính từ `staffStore.isBackroomReported`; đừng xoá biến đó khi xoá
  khối card — nó còn dùng cho queue `Chụp After`.
- `useRefillRunQuery` trả `{ data }` không có `isLoading` như query khác; giữ cách đọc hiện tại, đừng thêm trạng
  thái tải mới.
- Web đang mô phỏng mobile-first 360–430px: dải kệ cuộn ngang, không wrap.
