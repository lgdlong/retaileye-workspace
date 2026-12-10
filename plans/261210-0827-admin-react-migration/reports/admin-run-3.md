# Báo cáo triển khai Admin Phase 5 & Phase 6 (admin-run-3)

## 1. Phạm vi đã thực hiện

- **Phase 5 — A3 Danh mục SKU (`/admin/skus`)**:
  - Pure helpers (`gtin.ts`, `sku-meta.ts`, `csv.ts`) + unit test Vitest (`gtin.test.ts`, `sku-meta.test.ts`, `csv.test.ts`).
  - Bảng 8 cột (`Ảnh mẫu`, `Mã`, `Barcode (EAN-13)`, `Tên`, `Nhóm`, `Dung tích`, `Trạng thái ảnh`, `Thao tác`), `SkuThumb` 40×40, lọc `q` qua topbar search, dòng rỗng `Không có SKU phù hợp`.
  - Dialog `Thêm SKU` / `Sửa SKU` (`SkuFormModal`) với đúng 5 bước validate + thông báo lỗi + focus; `ScanModal` + `useBarcodeScan` (dùng `BarcodeDetector` + `getUserMedia` nếu trình duyệt hỗ trợ, hoặc mô phỏng 1200ms trả `nextBarcode(skus)` khi không hỗ trợ / fallback khi từ chối camera); `ConfirmDelete` (`AlertDialog`); Import CSV (giới hạn 1MB, bỏ dòng header có `barcode`, bỏ dòng lỗi/trùng mã/trùng barcode, toast đếm + ghi audit log).
- **Phase 6 — A4 Ngưỡng phân loại (`/admin/thresholds`) & A5 Nhật ký thao tác (`/admin/audit-logs`)**:
  - A4: Form lưới 4 ô (`Số lượng tối thiểu`, `Độ tin cậy tối thiểu (%)`, `Tỷ lệ bỏ qua (%)`, `Độ phủ mục tiêu (%)`) dùng component `Field`, validate số nguyên theo thứ tự, viền lỗi `#e08a86`, focus ô sai đầu tiên, lưu qua `ThresholdsSchema` + `useUpdateThresholdsMutation`, toast `Đã lưu ngưỡng hệ thống` và ghi audit log (giữ `time: "12/03 09:20"` theo mock).
  - A5: Bảng chỉ đọc 3 cột (`Thời gian`, `Người`, `Hành động`), lọc `q`, dòng rỗng `Không có nhật ký phù hợp`.
- **Store & Mutations**:
  - `adminStore.upsertSku` / `importSkus` đưa SKU mới lên đầu danh sách giống mock (`unshift`).
  - `useUpsertSkuMutation`, `useImportSkusMutation`, `useDeleteSkuMutation`, `useUpdateThresholdsMutation` ghi audit log và invalidate `adminKeys.logs()`.

## 2. File đã tạo và chỉnh sửa

### Tạo mới

- `apps/web/src/features/admin/lib/gtin.ts`
- `apps/web/src/features/admin/lib/sku-meta.ts`
- `apps/web/src/features/admin/lib/csv.ts`
- `apps/web/src/features/admin/hooks/use-barcode-scan.ts`
- `apps/web/src/features/admin/components/sku-thumb.tsx`
- `apps/web/src/features/admin/components/dialogs/scan-modal.tsx`
- `apps/web/src/features/admin/components/dialogs/sku-form-modal.tsx`
- `apps/web/src/features/admin/components/dialogs/confirm-delete.tsx`
- `apps/web/src/features/admin/components/skus-page.tsx`
- `apps/web/src/features/admin/components/field.tsx`
- `apps/web/src/features/admin/components/thresholds-page.tsx`
- `apps/web/src/features/admin/components/audit-logs-page.tsx`
- `apps/web/tests/unit/admin/gtin.test.ts`
- `apps/web/tests/unit/admin/sku-meta.test.ts`
- `apps/web/tests/unit/admin/csv.test.ts`

### Chỉnh sửa

- `apps/web/src/mocks/admin/store.ts`
- `apps/web/src/features/admin/api/use-admin-mutations.ts`
- `apps/web/src/features/admin/index.ts`
- `apps/web/src/routes/admin/skus.tsx`
- `apps/web/src/routes/admin/thresholds.tsx`
- `apps/web/src/routes/admin/audit-logs.tsx`
- `apps/web/src/app/styles.css`

## 3. Lệnh kiểm tra và kết quả

| Lệnh                                                                                                       | Kết quả       | Chi tiết                                                                                                       |
| ---------------------------------------------------------------------------------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------- |
| `bun fmt apps/web/src/features/admin/hooks/use-barcode-scan.ts apps/web/tests/unit/admin/sku-meta.test.ts` | Pass (exit 0) | Format 2 file TS mới tạo bị lệch format trước đó                                                               |
| `bun run check`                                                                                            | Pass (exit 0) | 4/4 packages (`@retaileye/shared`, `@retaileye/api-client`, `mobile`, `web`) pass `tsc --noEmit`               |
| `bun run test`                                                                                             | Pass (exit 0) | `@retaileye/shared`: 4/4 pass; `web`: 4 test files, 10/10 tests pass (`gtin`, `sku-meta`, `csv`, `login-form`) |
| `bun run build --filter=web`                                                                               | Pass (exit 0) | `tsc --noEmit && vite build` thành công (683ms)                                                                |
| Kiểm tra `lucide-react` trong `apps/web/src/features/admin`                                                | 0 kết quả     | Không dùng `lucide-react` trong `features/admin`                                                               |
| `bun run fmt:check` (chạy trước khi format 2 file TS)                                                      | Fail (exit 1) | Còn 13 file markdown trong `plans/` (có từ trước) chưa đúng format                                             |
| `bun run lint --filter=web`                                                                                | Fail (exit 1) | Root `package.json` không có script `lint`                                                                     |

## 4. Phần còn thiếu / Chưa kiểm chứng

- **Phase 7 chưa triển khai**: chưa có Playwright UI/a11y tests cho các màn `/admin/*` và chưa chụp ảnh so sánh parity với `mock-ui/admin`.
- **Kiểm thử tương tác trình duyệt thực tế**: mới kiểm tra tĩnh (`tsc`, `vite build`) và unit test 3 module `lib` (`gtin`, `sku-meta`, `csv`); chưa chạy E2E trên trình duyệt cho flow quét `BarcodeDetector` thật bằng camera, import CSV qua `<input type="file">`, focus khi lỗi trên A3/A4.
- **`bun run fmt:check` toàn repo**: vẫn báo các file markdown có sẵn trong `plans/` (không thuộc phạm vi sửa lần này).
