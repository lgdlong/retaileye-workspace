# Báo cáo triển khai Admin React Migration — Run 2 (Phase 3 & Phase 4)

Ngày: 2026-12-10

## 1. File đã tạo / sửa

### Package dependencies

- Sửa `apps/web/package.json` và `bun.lock`: cài `qrcode@1.5.4` và `@types/qrcode@1.5.6`.

### Mock store

- Sửa `apps/web/src/mocks/admin/store.ts`: cập nhật `createStore` và `createUser` chèn bản ghi mới lên đầu danh sách (`unshift` như mock), bỏ chặn trùng mã cửa hàng ở `createStore` theo đúng mock và risk note Phase 3.

### Shared admin components & helpers (`apps/web/src/features/admin/`)

- Tạo `apps/web/src/features/admin/lib/format.ts`: map nhãn/badge cho `StoreStatus`, `UserRole`, `ShelfType`, `QrStatus`; `matchesSearch`; `formatAuditTime`.
- Tạo `apps/web/src/features/admin/lib/qr.ts`: `isValidShelfCode`, `shelfQrSvg` bọc `qrcode` (`width: 160`, `margin: 0`, `#202634` trên `#FFFFFF`).
- Tạo `apps/web/src/features/admin/components/data-tabs.tsx`: tab bar gạch chân 2px primary dùng `Link` kèm số lượng.
- Tạo `apps/web/src/features/admin/components/page-card.tsx`: card header + title + count label.
- Tạo `apps/web/src/features/admin/components/badge.tsx`: soft pill badge (`success`, `warning`, `danger`, `info`, `primary`, `muted`).
- Tạo `apps/web/src/features/admin/components/table.tsx`: table chuẩn `DESIGN.md` (`th` bold `13.2px`, `td` regular `13.2px`, `p-3`, `tabular-nums`, hover).
- Tạo `apps/web/src/features/admin/components/empty-row.tsx`: dòng rỗng `colSpan`.
- Sửa `apps/web/src/features/admin/api/use-admin-mutations.ts`: ghi audit log vào `adminStore` và invalidate `adminKeys.logs()` khi `createStore`, `createUser`, `createShelf`, `updateShelfQrStatus` thành công.
- Sửa `apps/web/src/features/admin/index.ts`: export `StoresPage`, `UsersPage`, `ShelvesPage`.

### Phase 3 — A1 (`Cửa hàng & người dùng`)

- Tạo `apps/web/src/features/admin/components/stores-page.tsx`: bảng 5 cột, lọc `q`, nút `+ Thêm cửa hàng`.
- Tạo `apps/web/src/features/admin/components/dialogs/store-modal.tsx`: dialog thêm cửa hàng (mã, tên, địa chỉ bắt buộc, `shelvesCount: 0`, `status: "active"`, toast + audit log).
- Tạo `apps/web/src/features/admin/components/users-page.tsx`: select lọc vai trò đồng bộ search param `role`, lọc kết hợp `q`, bảng 5 cột, nút `+ Thêm người dùng`.
- Tạo `apps/web/src/features/admin/components/dialogs/user-modal.tsx`: dialog thêm người dùng, tự gán & khóa `Cửa hàng = Toàn chuỗi` với `CHAIN_MANAGER`/`ADMIN`, validate tên rỗng + Zod email inline, toast + audit log.
- Sửa `apps/web/src/routes/admin/stores.tsx` (11 dòng) và `apps/web/src/routes/admin/users.tsx` (11 dòng).

### Phase 4 — A2 (`Kệ & QR`)

- Tạo `apps/web/src/features/admin/components/shelves-page.tsx`: toolbar hint + `+ Thêm kệ`, bảng 5 cột (`Mã kệ / Cửa hàng / Loại / Số ô / QR`), badge trạng thái QR + nút `In QR`, lọc `q`.
- Tạo `apps/web/src/features/admin/components/dialogs/qr-modal.tsx`: dialog 360px, thẻ trắng, 4 chấm góc 10px viền primary, SVG QR 160×160 qua `useQuery`, mã kệ monospace, phụ đề `{store} · Kệ {type} ({slots} ô)`, nút `Đóng` + `In` cập nhật `qrStatus = "printed"`, toast + audit log.
- Tạo `apps/web/src/features/admin/components/dialogs/shelf-modal.tsx`: dialog thêm kệ (mã uppercase, cửa hàng từ store, loại `chilled`/`dry`, số ô mặc định 12), kiểm tra trùng mã trước khi mutate và giữ dialog mở khi trùng, toast + audit log.
- Sửa `apps/web/src/routes/admin/shelves.tsx` (11 dòng).

## 2. Lệnh đã chạy & kết quả

| Lệnh                                                                                                          | Kết quả          | Ghi chú                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `git fetch origin`                                                                                            | Pass (exit 0)    | Không có output                                                                                                          |
| `Push-Location apps/web; bun add qrcode; bun add -d @types/qrcode; Pop-Location`                              | Pass (exit 0)    | Cài `qrcode@1.5.4`, `@types/qrcode@1.5.6`                                                                                |
| `Push-Location apps/web; bun run lint; Pop-Location`                                                          | Pass (exit 0)    | 0 errors; 13 warnings pre-existing (`only-export-components` ở route/ui/providers, `set-state-in-effect` ở `topbar.tsx`) |
| `Select-String ... -Pattern "lucide-react"` trên `apps/web/src/features/admin` & `apps/web/src/components/ui` | Pass (0 matches) | Không có import `lucide-react`                                                                                           |
| `bun fmt apps/web/src/features/admin apps/web/src/routes/admin apps/web/src/mocks/admin`                      | Pass (exit 0)    | Format 10 file mới/sửa                                                                                                   |
| `bun run check`                                                                                               | Pass (exit 0)    | `tsc --noEmit` pass cả 4 packages                                                                                        |
| `bun run build --filter=web`                                                                                  | Pass (exit 0)    | `tsc --noEmit && vite build` pass (7208 modules, 646ms)                                                                  |
| `bun run test --filter=web`                                                                                   | Pass (exit 0)    | 1 test file pre-existing (`tests/unit/login-form.test.tsx`, 1/1 test pass)                                               |

## 3. Điều còn thiếu / chưa kiểm tra

- **Chưa chạy kiểm tra giao diện thực tế (browser/Playwright/ảnh chụp parity)**: chưa mở trình duyệt hoặc chụp ảnh so sánh trực quan `/admin/stores`, `/admin/users`, `/admin/shelves`, dialog QR với `mock-ui/admin`, và chưa quét thử mã QR bằng camera điện thoại.
- **Chưa có unit/UI test mới cho Phase 3 & Phase 4**: bộ test cho các màn admin thuộc Phase 7.
- **`bun run fmt:check` toàn repo**: trước đó báo 12 file markdown trong `plans/` chưa format (không chạm vào các file plan cũ).
- **Phase 5 & Phase 6** (A3 SKU catalog, A4 Thresholds, A5 Audit log) chưa triển khai trong đợt này (đúng phạm vi chỉ chạy Phase 3–4).
