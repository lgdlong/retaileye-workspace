# Store Manager React Migration — Phase 5–7 Report (`sm-run-2`)

**Ngày:** 2026-12-10
**Phạm vi:** Triển khai M5 (Giao việc), M6 (Nhu cầu nhập hàng), M7 (Planogram), M8 (Lịch kiểm tra) và Phase 7 (Parity `agent-browser`, a11y, unit test, verification).

## 1. Bảng parity 8 màn hình (`mock-ui/store-manager` vs `/manager/*`)

Đối chiếu bằng `agent-browser` CLI (`1440×900`, `screenshot` + `snapshot --json`) lưu tại `plans/261210-0900-store-manager-react-migration/reports/m{1..8}-{mock,react}.{png,json}`:

| Màn                  | Mock (`#mN`) | Route React (`/manager/*`) | Trạng thái    | Ghi chú thực tế                                                                                                                                                                                                                                            |
| -------------------- | ------------ | -------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M1 Tổng quan         | `#m1`        | `/manager/overview`        | Khớp          | Toolbar kỳ `7d/today/month`, 4 KPI card điều hướng, thanh tiến trình chuỗi, chart 7 ngày, bảng 3 kệ + nút Giao việc.                                                                                                                                       |
| M2 Cảnh báo          | `#m2`        | `/manager/alerts`          | Khớp          | 5 pill lọc kèm count, search `?q=` debounce 300ms, select Planogram `v3/v2`, bảng + drawer ảnh mock 3×4 + Xác nhận / Bỏ qua / Giao việc.                                                                                                                   |
| M3 Phân tích kệ      | `#m3`        | `/manager/shelf-analysis`  | Khớp          | Select 3 kệ (mặc định `Kệ 3 (mát)`), badge 1g 45p, legend 5 trạng thái, lưới 3×4 + bảng 4 lỗi lặp + drawer chi tiết.                                                                                                                                       |
| M4 Ca & tuân thủ     | `#m4`        | `/manager/shifts`          | Khớp          | Filter nhân viên + trạng thái, badge `1 ca bỏ sót`, bảng 6 ca, nút Nhắc + Giao việc cho ca bỏ sót.                                                                                                                                                         |
| M5 Giao việc         | `#m5`        | `/manager/tasks`           | Khớp          | Toolbar `+ Giao việc mới` mở dialog dùng chung (nhân viên kèm số việc đang mở, hạn `12/03 14:00`, ưu tiên, ghi chú 200 ký tự); bảng `Danh sách việc đang mở (N)`.                                                                                          |
| M6 Nhu cầu nhập hàng | `#m6`        | `/manager/restock`         | Khớp          | Info-banner giữ nguyên câu văn mock; nút `Gửi đề nghị` chuyển toàn bộ sang `Đã ghi nhận` + toast `(4 SKU)`; bảng 7 cột + link nguồn sang `/manager/alerts`.                                                                                                |
| M7 Planogram         | `#m7`        | `/manager/planogram`       | Đã sửa & khớp | Ban đầu mặc định `Kệ 1 (mát)` lệch với mock (`Kệ 3 (mát)`); đã sửa mặc định `Kệ 3 (mát)` và chụp lại `m7-react.png`. Lưới 3×4, drawer cấu hình ô (SKU, tối thiểu 1–12, sức chứa 1–20 kẹp `cap >= min`), helper text giữ nguyên, `Lưu nháp` & `Publish v4`. |
| M8 Lịch kiểm tra     | `#m8`        | `/manager/schedules`       | Khớp          | Form tạo ca (kệ gồm `Kệ 1, Kệ 2, Kệ 3`, giờ `10:00`, phút 15–180 mặc định 30, nhân viên); bảng 7 cột + `Tổng N ca định kỳ`.                                                                                                                                |

**Ghi chú chung:** Ảnh React ở chế độ `dev` (`localhost:5173`) có thêm nút TanStack Router Devtools ở góc dưới phải (ẩn ở bản production build). Chưa tự động bấm kiểm tra từng modal trên trình duyệt qua `agent-browser`; hành vi dialog/mutation được phủ bằng Vitest unit tests.

## 2. A11y đã kiểm tra

- **Dialog (`AssignTaskDialog`, `DismissAlertDialog`):** Dùng Radix `Dialog` (`@/components/ui/dialog`) có focus trap, phím `Esc` đóng và trả focus về nút mở.
- **Bảng / ô tương tác:** `tr` trong M2 (`alerts-page.tsx`), tile lưới 3×4 trong M3 (`shelf-analysis-page.tsx`) và M7 (`planogram-page.tsx`) đều có `role="button"`, `tabIndex={0}`, kích hoạt bằng `Enter` / `Space`.
- **Badge & Toast:** `StatusBadge`, badge sidebar và badge chuông đều có text; toast dùng Sonner `<Toaster />` có `aria-live="polite"`.

## 3. Unit tests đã thêm

Tệp: `apps/web/tests/unit/store-manager/store-manager.test.tsx` (5 ca deterministic):

1. Lọc cảnh báo theo pill `Sai SKU (1)` và hiển thị empty state `"Không có cảnh báo nào phù hợp bộ lọc hiện tại."` khi search không khớp.
2. Bấm `Xác nhận` cảnh báo ở M2 giảm số `pending_review` từ `4` xuống `3` và chuyển drawer sang `"Cảnh báo đã xác nhận (chỉ đọc)"`.
3. Bỏ qua cảnh báo ở M2 chọn `"Khác"` với ghi chú rỗng bị chặn (giữ dialog mở và giữ nguyên 5 cảnh báo); nhập ghi chú rồi submit xoá cảnh báo còn 4.
4. `Publish v4` ở M7 tăng `publishedVersion` trong store từ `3` lên `4` và cập nhật nhãn sang `v5 · Bản nháp` / `Publish v5`.
5. Tạo ca kiểm tra mới ở M8 (`11:45`) thêm dòng `"Ca kiểm tra mới (11:45)"` vào đầu bảng và tăng `"Tổng 5 ca định kỳ"` → `"Tổng 6 ca định kỳ"`.

## 4. Lệnh kiểm tra & kết quả

- `bun run check`: **PASS** (4/4 packages: `@retaileye/shared`, `@retaileye/api-client`, `mobile`, `web`).
- `bun run test`: **PASS** (`@retaileye/shared`: 4/4 tests; `web`: 9/9 test files, 27/27 tests).
- `bun run build --filter=web`: **PASS** (`tsc --noEmit && vite build`, built in 809ms).
- `bun run fmt:check`: **PASS** (`All 256 files are formatted.`).
- `rg -n "lucide-react" apps/web/src/features/store-manager apps/web/src/components/layout`: **PASS** (`0 matches`).
- `git status -s -- mock-ui`: **PASS** (không sửa file nào trong `mock-ui/`).
