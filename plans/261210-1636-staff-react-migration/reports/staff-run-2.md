# Báo cáo triển khai Store Staff (Phase 4 → Phase 7)

## 1. Bảng parity 5 màn hình (`390×844`)

| Màn hình                   | URL React         | Trạng thái                   | Đối chiếu mock (`mock-ui/staff`)                                                                                                                                                                                                                                                                                                                                                                                                                    | Ghi chú / Lệch còn lại                                                                            |
| -------------------------- | ----------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| S1 Ca kiểm tra             | `/staff/shifts`   | Khớp                         | Segment `Hôm nay \| Tuần này`, badge `Chưa chụp`/`Đang làm`/`Đã xong`, tiến độ theo `capturedShelves`, card đột xuất viền primary + countdown vàng, FAB `+📷`                                                                                                                                                                                                                                                                                       | Dev mode có nút floating TanStack Devtools ở góc dưới phải (ẩn ở bản build).                      |
| S2 Quét QR & Chụp          | `/staff/capture`  | Khớp                         | Bước 1 khung QR SVG + select 4 kệ + `Nhập mã kệ` (sheet) + `Giả lập quét được`; Bước 2 header kệ, `Đèn pin`, `CameraPreview` + 4 góc hướng dẫn, `Chọn kệ khác`, shutter `◉`, `Quét lại QR`, loading 700ms                                                                                                                                                                                                                                           | Đèn pin chỉ đổi nhãn/trạng thái UI (`shortcut:` như plan), chưa bật torch phần cứng.              |
| S3 Kết quả phân tích       | `/staff/analysis` | Khớp (đã triển khai Phase 4) | Meta `Planogram: v3 (12/03) · Circle K Q1`, `Chạm ô để xem`, lưới 3×4 nút `<button>` thật (chai theo `skuColor`, viền/nền theo trạng thái, ô `unchecked` có `—`), legend 5 chip kèm count, tiêu đề `{open} ô cần xử lý` (+ `· {unread} ô chưa đọc`), 3 panel loại trừ nhau, sticky `Châm tất cả`, `CellDetailSheet` có `Châm ô này` cho mọi trạng thái trừ `unchecked` (`Chụp lại nếu cần`), app bar badge `Đang châm`/`Còn ô chưa đọc`/`Đạt chuẩn` | Ô `unchecked` hiển thị thêm dấu `—` ở góc trên phải để phân biệt rõ với các trạng thái khác.      |
| S4 Cảnh báo                | `/staff/alerts`   | Khớp (đã triển khai Phase 5) | Search bar (`Tìm theo kệ hoặc SKU...`), tab `Cần xử lý (N)` / `Đã xong` (dùng param `view`), chip `Tất cả \| Trống \| Sai SKU \| Chờ duyệt`, thumbnail theo trạng thái, detail `?alert=` với lưới highlight đậm + `Lịch sử ô này` + `Châm ngay` / `Báo hết kho`, empty `Không có cảnh báo phù hợp`                                                                                                                                                  | Search param tab dùng `view` thay cho `tab` để tránh xung đột union search với `chain-manager`.   |
| S5 Châm hàng & After-photo | `/staff/tasks`    | Khớp (đã triển khai Phase 6) | List `Việc đang mở` từ `openTasks()`, active card `Ô i/n` + pos + `Số lượng {facing} · cần châm`, khung hướng dẫn 1 ô, `Chụp after-photo` mở overlay camera toàn màn (`useCamera`), 3 nút `Mô phỏng: Đạt/Chưa đạt/Không đọc được`, loading 1200ms, 3 kết quả nguyên văn, `resolveShelfCell` dùng `Math.max(conf, 95)` và cập nhật alert `tab: "done"`, `Báo hết kho sau` (stepper min 1, không đóng task)                                           | Tiến độ queue S5 thêm param `idx` vào search để AppBar cập nhật đúng `pos` khi bấm `Ô tiếp theo`. |

Ảnh chụp parity đã lưu trong `plans/261210-1636-staff-react-migration/reports/`:

- `s1-mock.png`, `s1-react.png`
- `s2-mock.png`, `s2-react.png`
- `s3-mock.png`, `s3-react.png`
- `s4-mock.png`, `s4-react.png`
- `s5-mock.png`, `s5-react.png`

## 2. Kiểm tra Desktop Guard (`1280×800`) & A11y

- **Desktop guard (`1280×800`)**: Đã mở `http://localhost:5173/staff/shifts` bằng `agent-browser` ở viewport `1280×800`. Dialog `"Chưa hỗ trợ màn hình máy tính"` hiển thị đầy đủ; bấm `"Vẫn xem tiếp (bản xem trước)"` (`@e13`) thì dialog biến mất khỏi DOM/accessibility tree.
- **A11y**:
  - Ô lưới S3 là `<button type="button">` thật với `aria-label="Ô {pos} · {sku} · {label}"`.
  - Tab S1/S4 có `role="tab"` + `aria-selected`; filter chip S4 có `aria-pressed`.
  - `BottomSheet` dùng Radix Dialog (`role="dialog"`, `aria-modal`, Esc đóng, trả focus về trigger); overlay camera S5 có `role="dialog"`, `aria-modal`, Esc đóng và tắt camera stream.

## 3. File đã tạo / sửa

- `apps/web/src/features/staff/api/staff-store.ts` — sửa `resolveShelfCell` đặt `conf = Math.max(target.conf, 95)`.
- `apps/web/src/features/staff/lib/search.ts` — thêm `idx` optional cho queue S5.
- `apps/web/src/features/staff/components/staff-shell.tsx` — cập nhật title S5 theo `search.idx`.
- `apps/web/src/features/staff/components/shelf-grid.tsx` — lưới 3×4 CSS grid (`button` tương tác cho S3, non-interactive + `highlightPos` cho S4 detail).
- `apps/web/src/features/staff/components/backroom-sheet.tsx` — bottom sheet `Báo hết kho sau` dùng chung cho S3/S4/S5.
- `apps/web/src/features/staff/components/analysis-page.tsx` — S3 Kết quả phân tích.
- `apps/web/src/features/staff/components/alerts-page.tsx` — S4 Cảnh báo (list + detail).
- `apps/web/src/features/staff/components/tasks-page.tsx` — S5 Châm hàng & After-photo (camera overlay thật + queue + 3 nhánh kết quả).
- `apps/web/tests/unit/staff/staff.test.tsx` — 4 unit test tích hợp S3/S4/S5.

## 4. Lệnh kiểm tra & kết quả thực tế

- `bun run check`: **PASS** (`4 successful, 4 total`).
- `bun run test`: **PASS** (`@retaileye/shared`: 4 pass; `web`: 13 test files, 42 tests pass — gồm `seed.test.ts` 5/5 và `staff.test.tsx` 4/4).
- `bun run build --filter=web`: **PASS** (`3 successful, 3 total`, `dist/` built in 821ms).
- `bun run fmt:check` (toàn repo): **PASS** — `All 319 files are formatted` (2 file markdown của plan đã được format ở bước handoff).
- `rg -n "lucide-react" apps/web/src/features/staff apps/web/src/routes/staff`: **0 kết quả** (exit code 1).

## 5. Phần còn thiếu / lưu ý

- Handoff đã format `plan.md` + `staff-run-1.md`; `fmt:check` toàn repo xanh.
- Camera thật trong `agent-browser` headless fallback về SVG mô phỏng (đúng hành vi khi không có thiết bị camera/quyền).
