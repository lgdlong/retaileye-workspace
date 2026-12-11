# Phase 2 — Mobile: màn Kết quả phân tích

## Mục tiêu

Bỏ khối `N ô can xu lý`; đưa vào chỗ đó danh sách hàng của ca, dải kệ, và thang CTA 3 giai đoạn. Thao tác từng
ô chuyển vào bảng chi tiết ô.

Đọc trước: `plan.md` §2.1 → §2.3, §2.3b, §2.7.

## File

| File                                                              | Việc                                                                                  |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `apps/mobile/src/features/staff/components/analysis-screen.tsx`   | dựng lại phần thân + CTA đáy                                                          |
| `apps/mobile/src/features/staff/components/cell-detail-sheet.tsx` | thêm 2 thao tác còn thiếu                                                             |
| `apps/mobile/src/features/staff/lib/status-meta.ts`               | nhãn `ok` → `Đủ` (đồng bộ web)                                                        |
| —                                                                 | dải kệ dựng **inline** trong `analysis-screen.tsx`: chỉ màn này dùng, không tách file |

## Các bước

### Dữ liệu

- [ ] **2.1** `effectiveShiftId = shiftId ?? staffStore.activeShiftId()` (một `const` duy nhất, dùng cho mọi thứ
      bên dưới). Không truyền `undefined` xuống `useStaffRefillRun` khi đã có id.
- [ ] **2.2** Lấy `run = useStaffRefillRun(effectiveShiftId)`, `captured = useStaffCapturedShelves()`.
      `phase = deriveShiftPhase(run)`. Không tự viết lại điều kiện `capturedCount < shelfCount` trong file này.
- [ ] **2.2b** `picked` là state cục bộ (`useState<Record<string, boolean>>`) để được re-render, khởi tạo một
      lần từ `staffStore.listPicked(effectiveShiftId ?? "")` và đọc lại khi màn được focus. Gộp phần đọc lại
      vào **callback `useFocusEffect` đã có ở bước 2.3**, đừng tạo thêm một `useFocusEffect` thứ hai.
      `picked` chỉ dùng cho nhãn CTA `C11`; không dùng để vẽ danh sách.

- [ ] **2.3** Giữ nguyên `useFocusEffect` refetch và `useFocusCleanup(closeSheets)`.

### Header + dải kệ

- [ ] **2.4** Tiêu đề: `${shelfId} · ${planogram}` + (khi `run.shelfCount > 0`) ` · ${formatShiftProgress(run)}`
      → `Kệ 4 · v3 · 2/5 kệ` (`C1`). `numberOfLines={1}` giữ nguyên.
- [ ] **2.5** Dưới header, thêm dải kệ: `run.shelfIds.map(...)`, mỗi kệ một chip cao ≥ 44dp: - đã chụp: `✓ Kệ 1`, viền `#545968`, chữ `#A9ACB3` - kệ đang xem: nền `#3F80EA`, chữ `#FFFFFF`, `font-medium` - chưa chụp: viền `#545968`, chữ `#7F838E` - `onPress`: `router.push({ pathname: "/(app)/capture", params: { shelfId: id, ...(effectiveShiftId ? { shiftId: effectiveShiftId } : {}) } })` - `accessibilityRole="button"`, `accessibilityLabel={`Chụp ${id}`}`, `hitSlop={8}` - cuộn ngang (`horizontal`) vì ca có thể > 6 kệ; không xuống dòng.
- [ ] **2.6** Nếu `run.shelfCount === 0`: không render dải kệ, tiêu đề bỏ phần ` · x/y kệ`.

### Chú giải

- [ ] **2.7** Đổi `status-meta.ts`: `ok.label` từ `Đủ hàng` → `Đủ`. Không đổi màu/ký hiệu.
- [ ] **2.8** Chú giải hiện `{visual.label} {count}` theo thứ tự `ok, empty, low, wrong, unchecked` (đúng thứ tự
      web, không theo bảng chữ cái), giữ màu chữ hiện tại; thêm `style={{ flexShrink: 0 }}` để không bị bóp.

### Khối danh sách hàng của ca (thay khối card)

- [ ] **2.9** Xoá toàn bộ `styles.issueSection` và vòng `issueCells.map(...)` (dòng ~177–295).
- [ ] **2.10** Thêm khối mới, thay đúng chỗ đó: - Tiêu đề: `Hàng cần lấy · {run.pickRows.length} món` (`C4`). - Danh sách: `run.pickRows.slice(0, 3)`; mỗi dòng một `View` cao ≥ 48dp:
      `{sku} — {totalNeeded} món — {locations.map(l => `${l.shelf} (${l.neededCount})`).join(", ")}` (`C8`). - Chấm màu `skuColor` bên trái mỗi dòng (đã có trong `pickRows`). - Giai đoạn `capturing`: tiêu đề phụ `Tạm tính từ {formatShiftProgress(run)}` (`C5`) + dòng cảnh báo
      `Chụp hết {shelfCount} kệ để gộp đủ hàng — đi kho 1 lần` (`C6`), màu `#CC8B37`. - Nút chữ `Xem tất cả ({pickRows.length})` (`C7`) khi > 3 dòng → `router.push("/(app)/refill-run", { shiftId })`. - `run.pickRows.length === 0` → một dòng `Không có hàng cần lấy` màu `#7F838E`. - Bọc `Pressable` cho từng dòng → mở `RefillRunScreen` (không mở sheet ô; sheet chỉ từ lưới).

### Card xanh (kệ đạt chuẩn)

- [ ] **2.11** Giữ card xanh (chỉ khi `phase === "clean"`), đổi nội dung theo `C12`: title `{shelfId} đạt chuẩn`; phụ
      `Còn {n} kệ chưa chụp ({danh sách})` khi còn kệ; nút `Chụp {nextUncapturedShelf(...)}` cùng đích với CTA
      `Chụp kệ tiếp`. Ẩn nút khi không còn kệ chưa chụp.
- [ ] **2.12** Bỏ chữ `Không có ô nào cần châm` cũ (trùng ý với khối danh sách hàng ở §2.10).

### Bảng chi tiết ô

- [x] **2.13** `CellDetailSheet` thêm prop `onReportAiWrong`, thêm nút theo đúng thứ tự §2.7: `Châm ô này`
      (primary) · `Hết kho` · `Hệ thống nhận diện sai`. Không thêm `Đưa vào lượt châm` (xem `plan.md` §2.7).
- [ ] **2.14** Nút `Hệ thống nhận diện sai` mở ô nhập lý do **trong chính sheet** (không mở sheet thứ hai):
      `TextInput` + `Ghi nhận` (disabled khi rỗng). Gọi `resolveActionMutation` với `action: "Hệ thống nhận diện
sai"`. Xoá state `aiWrongPos/aiWrongReason` khỏi màn hình chính, chuyển vào sheet.
- [x] **2.15** Xoá `staffStore.addToRefillRun` khỏi store mobile (hàm đánh dấu kệ đã chụp, mở khoá gate).
- [ ] **2.16** Trước khi thêm, chạy `grep -n "nhận diện sai" apps/mobile/src/features/staff/components/*.tsx`.
      Nếu nút đã **không còn** (plan `261211-2045` đã gỡ): bỏ qua bước 2.14 và ghi chú trong PR. Nếu còn: chuyển vào
      sheet như 2.14. Quyết định dựa trên **code thực tế**, không dựa trên `status` của plan khác — hai plan đang
      mâu thuẫn nhau về đúng nút này (xem `plan.md` §4).

### CTA đáy

- [ ] **2.17** Thay khối nút hiện tại bằng đúng một nút theo `phase`: - `capturing` → `Chụp {nextShelf} ({capturedCount}/{shelfCount})` (`C9`), đích = capture kệ đó. - `picking` + chưa tick đủ (`!isPickedComplete(run.pickRows, picked)`) → `Đi lấy hàng ({run.pickRows.length} món)`
      (`C10`) → refill-run kèm `shiftId`. - `picking` + `isPickedComplete(run.pickRows, picked)` → `Châm {run.shelfRows[0]?.shelf}` (`C11`) → restock queue. - `clean` → **không render nút đáy** (việc còn lại nằm ở card xanh `C12`).
- [ ] **2.18** Xoá vĩnh viễn chuỗi `Mo luot châm cua ca` khỏi file. `grep -n "Mo luot châm"` phải rỗng.
- [ ] **2.19** Nút cao ≥ 48dp, `font-medium`; safe-area đáy giữ nguyên `paddingBottom` hiện có.

## Nghiệm thu

- [ ] Chụp 1 kệ → màn hình ghi `1/5 kệ`, danh sách có `Tạm tính từ 1/5 kệ`, nút đáy là `Chụp Kệ x (1/5)`.
      Bấm nút đáy **không** vào được màn Lượt châm.
- [ ] Chụp đủ 5 kệ → dòng `Tạm tính` biến mất, nút đáy `Đi lấy hàng (N món)`.
- [ ] Kệ sạch hoàn toàn và hết ca → card xanh + nút `Chụp …`/không nút; không còn khối `ô cần xử lý`.
- [ ] Bấm một ô trên lưới → sheet có đủ 4 thao tác; `Hệ thống nhận diện sai` ghi được lý do.
- [ ] `bun run --filter=mobile check` xanh; `bun run check` xanh.
- [ ] Commit: `feat(mobile): replace issue list with shift refill list and staged CTA`.

## Rủi ro

- **Mất đường `Chụp After`**: nút `Châm ô này` đi thẳng sang restock/after-photo; nếu xoá card mà không kiểm
  sheet, luồng after-photo mất entry. Checklist 2.13–2.15 là điều kiện.
- **Nút header `Chụp lại`** phải giữ: nó là đường chụp lại kệ đang xem, khác với dải kệ.
- Dải kệ cuộn ngang: đừng để `ScrollView` dọc bọc ngoài ăn mất gesture — dùng `horizontal` +
  `showsHorizontalScrollIndicator={false}`.
