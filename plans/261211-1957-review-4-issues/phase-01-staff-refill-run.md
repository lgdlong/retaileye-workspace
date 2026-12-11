# Phase 1 — Lượt châm của ca (tách chụp khỏi châm)

**Commit:** `feat(staff): group shift refill into pick list and shelf tabs`

## Context Links

- Quyết định: `docs/reports/cross-check-business-analysis-2026-12-11.md` mục 13.1.
- Đặc tả: `docs/dky2.docx` — vòng lặp chụp, cảnh báo, task, after-photo.
- Code hiện có:
  - Web staff: `apps/web/src/features/staff/components/{shifts-page,analysis-page,tasks-page,capture-page}.tsx`, `api/staff-store.ts`, `api/use-staff-mutations.ts`.
  - Mobile staff: `apps/mobile/src/features/staff/components/{shifts-screen,analysis-screen,restock-camera-screen}.tsx`, `lib/shift-shelves.ts`, `api/staff-store.ts`.
  - Shared: `packages/shared/src/schemas/staff.ts`, `packages/shared/src/utils/format.ts`.

## Overview

Hiện tại nhân viên chụp một kệ, châm các ô lỗi của kệ đó, rồi sang kệ tiếp. Quyết định: tách thu thập khỏi châm. Nhân viên chụp hết các kệ trong ca trước, thứ tự tùy ý, rồi mở màn "Lượt châm của ca" với hai tab: Lấy hàng nhóm theo SKU và Theo kệ sắp theo mã kệ.

Phase này chỉ làm luồng gom và hiển thị. Không xóa các nút Châm/Hết kho tại màn phân tích. Quy ước ranh giới với phase 2: nút **Châm** tại màn phân tích chỉ đưa ô vào lượt châm của ca, không resolve ngay; **Hết kho** và **Máy đọc sai** resolve ngay tại kệ. Màn Lượt châm là nơi gom toàn bộ ca để đi kho và châm một lượt.

## Key Insights

- Parser mã kệ đang trùng: web có `parseShelfIds` trong `shifts-page.tsx`, mobile có `shiftShelfIds` trong `lib/shift-shelves.ts`. Gộp về shared.
- Thứ tự kệ phải sort tự nhiên (`Kệ 2` trước `Kệ 10`), không sort chuỗi thuần.
- Dữ liệu không có khu mát/khu khô và không có số sản phẩm trên mặt kệ. Tab Lấy hàng nhóm theo SKU và liệt kê vị trí; không bịa tổng số hay khu vực. `facing` là chuỗi, hiển thị kèm đơn vị "mặt kệ" nếu parse được; nếu không thì liệt kê vị trí và ô, không hiện con số trần.
- Restock camera đã nhận `queue` dạng JSON (`{shelf,pos,sku,facing}[]`). Màn mới chỉ cần dựng queue và điều hướng tới route restock sẵn có.

## Requirements

- Nhân viên chọn kệ chụp thứ tự tùy ý; select box/chip chỉ chứa kệ của ca (đã có ở màn chụp).
- Sau khi chụp, có lối mở "Lượt châm của ca" từ màn ca và/hoặc màn phân tích.
- Hai tab:
  - **Lấy hàng:** nhóm các ô cần châm theo SKU. Mỗi dòng: SKU, các vị trí `kệ · ô`, và `facing`/đơn vị nếu có.
  - **Theo kệ:** sắp theo mã kệ tăng dần. Mỗi kệ liệt kê ô cần châm, số lượng và trạng thái.
- Nút bắt đầu châm dựng queue từ các ô chưa xử lý và mở restock camera.
- Web và mobile dùng chung hàm gom từ `@retaileye/shared`.

## Architecture / Data Flow

1. Staff chụp các kệ. `markShelfCaptured` và `cellsByShelf` đã có.
2. Selector `buildRefillRun({ cellsByShelf, shelfIds, capturedShelves })`:
   - Chỉ lấy kệ đã chụp và thuộc ca.
   - Lọc ô có trạng thái `low | empty | wrong` và chưa được resolve.
   - Trả về `{ pickRows, shelfRows, totalCells, capturedCount, shelfCount }`.
3. UI hai tab đọc selector qua query/mutation hiện có (`useShelfCellsQuery`, `useOpenTasksQuery` hoặc mở rộng query keys).
4. Bắt đầu châm: dựng queue, điều hướng `/staff/tasks?...` (web) hoặc `/(app)/restock` với `queue` JSON (mobile).

## Related Code Files

**Sửa / tạo shared:**

- Tạo `packages/shared/src/utils/shift-shelves.ts`: `parseShelfIds(text)`, `sortShelfIds(ids)`, `naturalShelfCompare`.
- Tạo `packages/shared/src/utils/refill-run.ts`: `buildRefillRun` và types `RefillPickRow`, `RefillShelfRow`, `RefillRun`.
- Tạo `packages/shared/src/utils/index.ts` barrel; cập nhật `packages/shared/package.json` export `"./utils": "./src/utils/index.ts"` (giữ re-export `format.ts` để import cũ không gãy).
- Test: `packages/shared/src/utils/shift-shelves.test.ts`, `refill-run.test.ts`.

**Web staff:**

- Sửa `apps/web/src/features/staff/components/shifts-page.tsx`: bỏ parser cũ, import từ shared; thêm nút "Lượt châm của ca" khi ca đang làm.
- Tạo `apps/web/src/features/staff/components/refill-run-page.tsx`: hai tab, nhóm SKU, theo kệ, nút bắt đầu châm.
- Sửa `apps/web/src/features/staff/index.ts` export `StaffRefillRunPage`.
- Tạo route mỏng `apps/web/src/routes/staff/refill-run.tsx`.
- Có thể thêm entry từ `analysis-page.tsx` (một nút phụ "Lượt châm của ca").

**Mobile staff:**

- Sửa `apps/mobile/src/features/staff/lib/shift-shelves.ts`: re-export từ shared thay vì giữ bản sao.
- Tạo `apps/mobile/src/features/staff/components/refill-run-screen.tsx`: hai tab, danh sách, nút bắt đầu châm.
- Tạo route mỏng `apps/mobile/src/app/(app)/refill-run.tsx`; khai báo stack trong `(app)/_layout.tsx`.
- Thêm entry từ `shifts-screen.tsx` và/hoặc `analysis-screen.tsx`.

## Implementation Steps

1. Shared: parser + sort + `buildRefillRun`; viết test cho: chuỗi rỗng, một kệ, nhiều kệ, sort tự nhiên (`Kệ 2`, `Kệ 10`), gộp SKU trùng, kệ chưa chụp bị loại, ô đã resolve bị loại.
2. Web: thay parser cũ; dựng màn hai tab; nối điều hướng restock; thêm route và entry.
3. Mobile: thay parser bằng shared; dựng màn hai tab; nối `/(app)/restock`; thêm route và entry.
4. Chạy `bun run fmt`, `bun run check`, `bun run test`, `bun run build --filter=web`, `bun run fmt:check`; mobile `bun run --filter=mobile check`.
5. Commit đúng message, chỉ add file của phase 1.

## Todo

- [x] Shared parser + sort + tests.
- [x] `buildRefillRun` selector + tests.
- [x] Web refill run page + route + entry.
- [x] Mobile refill run screen + route + entry.
- [x] Checks xanh.
- [x] Commit.

## Success Criteria

- Nhân viên chụp nhiều kệ liên tiếp không bị ép châm giữa chừng.
- Màn Lượt châm hiển thị đủ ô lỗi của ca, nhóm SKU và theo kệ; thứ tự kệ đúng mã tăng dần.
- Bắt đầu châm mở đúng queue restock; after-photo đóng ô như luồng cũ.
- Test shared pass; typecheck web + mobile không lỗi.

## Risks

- `facing` là chuỗi tự do, không quy đổi được số lượng. Hiển thị nguyên văn và vị trí; không bịa tổng. Nếu cần số chính xác, phải bổ sung schema planogram capacity (ngoài phase này).
- Hai store web/mobile tách rời; selector chạy trên từng store. Không có đồng bộ cross-client trong bản mock.

## Security Considerations

Không có thay đổi quyền. Dữ liệu vẫn giới hạn theo store của staff như hiện tại.

## Next Steps

Phase 2 xử lý duyệt cảnh báo và audit. Phase 3 xử lý kiểm tra đột xuất.
