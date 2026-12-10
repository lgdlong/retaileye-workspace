# Phase 5 — A3: SKU catalog

**Priority:** P1 · **Status:** pending · **Effort:** 3h · **Depends:** phase 2

## Context Links

- Mock: `mock-ui/admin/screens-1.js:205-275`, `events.js:40-74,183-293`, `app.js:89-130,256-308,362-501`
- Dialog markup: `index.html:270-340` (thêm SKU), `342-376` (quét); CSS: `admin.css` (`.sku-thumb`, `.scan-frame`, `.scan-line`, `@keyframes scanSweep`)
- Route: `routes/admin/skus.tsx`

## Overview

Danh mục SKU: bảng 8 cột, thêm/sửa bằng dialog có quét barcode, xoá có xác nhận, import CSV.

## Requirements

1. Toolbar: hint trái `Barcode EAN-13 để đối chiếu với POS · ảnh mẫu để AI nhận diện`; phải: `Import CSV` (outline, mở file picker `.csv,text/csv`) + `+ Thêm SKU` (primary).
2. Card "Danh mục SKU" + đếm `N SKU`; bảng 8 cột: **Ảnh mẫu / Mã / Barcode (EAN-13) / Tên / Nhóm / Dung tích / Trạng thái ảnh / Thao tác**.
   - Ảnh mẫu: ô 40×40 bo 4px, nền `sku.color`, chữ trắng 12/500 `sku.abbr`.
   - Trạng thái ảnh: badge `Đã có ảnh` (success) / `Thiếu ảnh` (muted).
   - Thao tác: `Sửa` + `Xoá` (outline sm, nowrap).
3. Lọc `q` trên mã, barcode, tên, nhóm, dung tích; dòng rỗng colspan 8.
4. Dialog `Thêm SKU`: **Mã vạch** readonly placeholder `Chưa quét` + nút `Quét` + hint `Quét bằng camera · không nhập tay`; **Tên SKU** (placeholder `Ví dụ: Red Bull 250ml`); **Nhóm** (placeholder `Ví dụ: Nước tăng lực`); lỗi dạng `role="alert"` dưới form.
5. Validate thêm mới (theo thứ tự, dừng ở lỗi đầu):
   1. chưa quét → `Cần quét mã vạch trước khi lưu.` (focus nút Quét)
   2. GTIN sai checksum/độ dài → `Mã vạch không hợp lệ (GTIN-8/12/13/14, sai checksum).`
   3. trùng barcode → `Mã vạch đã tồn tại ở {code} ({name}).`
   4. tên rỗng → `Chưa nhập tên SKU.`
   5. nhóm rỗng → `Chưa nhập nhóm hàng.`
6. Lưu mới: sinh `code` = `SP-` + số lớn nhất + 1 (pad 3), `volume` = regex `\b\d+\s?(ml|l|g|kg)\b` (fallback `330ml`), `abbr` = 2 ký tự từ tên (1 từ → 2 ký tự đầu, nhiều từ → chữ đầu 2 từ), `hasPhoto: false`, `color` = palette `["#3F80EA","#4BBF73","#1F9BCF","#CC8B37","#D9534F"][n % 5]`; toast `Đã thêm SKU {tên}`.
7. Sửa: barcode giữ nguyên (không cho sửa), tính lại `volume`/`abbr`, toast `Đã cập nhật SKU {code}`.
8. Xoá: `AlertDialog` nội dung `Xoá SKU {code}? Hành động này không hoàn tác được.` → xoá + toast `Đã xoá SKU {code}`.
9. Dialog quét: khung nét đứt 150px nền `rgba(32,38,52,.6)`, vạch 2px primary animation `scanSweep` 1.2s (tắt khi `prefers-reduced-motion`), status `Đưa mã vạch vào khung hình…`; nhận mã → điền ô barcode, đóng modal quét, mở lại dialog SKU, toast `Đã quét mã vạch {code}`.
10. Import CSV: bỏ dòng header nếu chứa `barcode`; cột `code,barcode,name,group,volume`; bỏ qua dòng thiếu tên/nhóm, GTIN sai, trùng mã, trùng barcode; toast `Đã import N SKU` + (` · bỏ qua M dòng lỗi` nếu M>0); audit log `import N SKU từ CSV`.

## Related Code Files

**Create**

- `features/admin/components/skus-page.tsx`, `dialogs/sku-form-modal.tsx`, `dialogs/scan-modal.tsx`, `dialogs/confirm-delete.tsx`, `sku-thumb.tsx`
- `features/admin/hooks/use-barcode-scan.ts`
- `features/admin/lib/{gtin.ts,csv.ts,sku-meta.ts}`
- `apps/web/tests/unit/admin/{gtin,csv,sku-meta}.test.ts`

**Modify**

- `features/admin/api/use-admin-mutations.ts` (`upsertSku`, `deleteSku`, `importSkus`)
- `routes/admin/skus.tsx`

## Architecture

```ts
// lib/gtin.ts
export function isValidGtin(code: string): boolean // 8/12/13/14, checksum GS1
export function makeEan13(body12: string): string
export function nextBarcode(skus: readonly Sku[]): string // max body + 1

// lib/sku-meta.ts
export function getAbbr(name: string): string
export function extractVolume(name: string): string
export const SKU_PALETTE: readonly string[]

// lib/csv.ts
export function parseSkuCsv(text: string): { rows: SkuCsvRow[]; skipped: number }
```

`use-barcode-scan.ts`: nếu `"BarcodeDetector" in window` → `getUserMedia` + detect loop (huỷ stream khi unmount/đóng); ngược lại hẹn giờ 1200ms trả `nextBarcode(skus)` (hành vi demo của mock) và hiển thị rõ trạng thái `Đang mô phỏng quét…`.

## Implementation Steps

1. Viết 3 lib + unit test trước (thuần, không React).
2. `sku-thumb`, bảng, lọc.
3. `sku-form-modal`: 2 chế độ thêm/sửa; focus/validate đúng thứ tự; trùng barcode kiểm trước mutate.
4. `scan-modal` + hook; kiểm quyền camera bị từ chối → toast lỗi + cho phép dùng demo fallback.
5. `confirm-delete` bằng shadcn `AlertDialog`.
6. Import CSV: input file ẩn + `FileReader`; reset `value` sau chọn để chọn lại cùng file được.
7. Ảnh parity bảng + 2 dialog.

## Todo List

- [ ] `gtin.ts` + test (8/12/13/14, sai checksum, seed barcode hợp lệ)
- [ ] `sku-meta.ts` + test (abbr 1/2 từ, volume có/không đơn vị)
- [ ] `csv.ts` + test (header, dòng lỗi, trùng mã/barcode)
- [ ] Bảng 8 cột + thumb + lọc
- [ ] Dialog thêm/sửa + 5 lỗi đúng câu chữ
- [ ] Dialog quét + hook camera/fallback
- [ ] Xoá có AlertDialog
- [ ] Import CSV + toast đếm + audit log

## Success Criteria

- Quét (hoặc fallback) → lưu thành công; SKU mới nằm đầu bảng, đếm tăng, A5 có log.
- 5 câu lỗi khớp từng chữ mock; lỗi focus đúng phần tử.
- CSV 3 dòng (1 hợp lệ, 1 sai checksum, 1 trùng barcode) → toast `Đã import 1 SKU · bỏ qua 2 dòng lỗi`.
- `bun run test` chạy 3 file test mới.

## Risk Assessment

| Rủi ro                                | Giảm thiểu                                        |
| ------------------------------------- | ------------------------------------------------- |
| Camera bị từ chối trong CI/Playwright | Test chỉ dùng fallback timer; camera chỉ kiểm tay |
| `BarcodeDetector` chỉ có Chromium     | Feature-detect, không polyfill                    |
| Sinh mã trùng sau khi xoá SKU         | Vòng `do…while` như mock                          |
| Import file lớn                       | Giới hạn 1MB, báo lỗi rõ                          |

## Security Considerations

- Không gửi ảnh camera đi đâu; stream đóng trong `finally`/cleanup.
- CSV chỉ đọc text, không `eval`; giới hạn kích thước; không render HTML từ ô.

## Next Steps

Phase 6 dùng lại `page-card` + form pattern.
