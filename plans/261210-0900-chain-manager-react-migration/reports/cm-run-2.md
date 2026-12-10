# Báo cáo triển khai Chain Manager — Run 2 (Phase 5 → Phase 7)

## 1. Phạm vi đã thực hiện

Hoàn thành **Phase 5 → Phase 7** của `plans/261210-0900-chain-manager-react-migration/plan.md`:

- **Phase 5 — C4 Kiểm tra đột xuất** (`apps/web/src/features/chain-manager/components/spot-audit-page.tsx`):
  - Tab bar `"Gửi kiểm tra đột xuất"` | `"Cấu hình chụp ngẫu nhiên"` đồng bộ URL `?tab=send|config` (`role="tablist"` / `role="tab"`, `aria-selected`).
  - Tab `send`: danh sách checkbox 3 cửa hàng (hiển thị `"Độ phủ x%"` bên phải, mặc định chọn Q1 + Thủ Đức), select kệ (3 kệ + `"Tất cả kệ"`, mặc định `"Kệ 3 (mát)"`), select khung giờ 4 mục có nhãn `"(Cao điểm)"` (mặc định `"14:00–16:00"`), input `datetime-local` mặc định `2026-03-12T16:00`, textarea ghi chú, submit với 0 cửa hàng hiện toast lỗi `"Vui lòng chọn ít nhất 1 cửa hàng."`, hợp lệ thêm dòng `"Mới gửi"` (hạn `dd/MM HH:mm`) vào bảng lịch sử 5 cột và hiện toast `"Đã gửi kiểm tra đột xuất tới N cửa hàng"`.
  - Tab `config`: giờ bắt đầu/kết thúc (`06:00` / `22:00`), chip khung giờ cao điểm kèm nút `×` xóa và nút `"+ Thêm"` mở Dialog `"Thêm khung giờ cao điểm cần tránh"` (input mặc định `20:00-21:00`, nút `Hủy`/`Thêm`, không thêm trùng), số ảnh/tuần (1–30), thời lượng tối thiểu (30–180 step 15), nút `"Lưu cấu hình"` hiện toast `"Đã lưu cấu hình chụp ngẫu nhiên cho toàn chuỗi"`.
- **Phase 6 — C5 Kiểm soát chất lượng** (`apps/web/src/features/chain-manager/components/quality-page.tsx`):
  - Bảng tỷ lệ bác bỏ cảnh báo theo cửa hàng (ngưỡng `targets.dismissal%`), highlight dòng vượt ngưỡng (`bg-warning/8`), badge `"Vượt ngưỡng {threshold}%"` / `"Đạt"`.
  - Bảng `"Chấm chéo chất lượng ảnh tuần này"` với 3 badge tổng hợp (`12 ảnh`, `9 ảnh khớp`, `3 ảnh lệch`), thumbnail CSS 6 ô (`ok`/`warn`/`err`), nút `"Đánh dấu lệch"` cập nhật verdict sang `"Lệch"`, cập nhật summary (`match - 1`, `mismatch + 1`), hiện chữ `"Đã đánh dấu lệch"` và toast `"Đã đánh dấu lệch cho ảnh tại {store} ({slot})"`.
  - Card `"Điểm tin cậy 3 cửa hàng"` với badge `x/100`, thanh `progressbar` (`role="progressbar"`, `aria-valuenow/min/max`) và meta tỷ lệ bỏ qua / ca bỏ sót.
- **Phase 7 — Parity, a11y, test**:
  - Đối chiếu parity 5 màn bằng `agent-browser` CLI ở viewport `1440×900` (`mock-ui/chain-manager/#c1..#c5` vs `/chain/*`).
  - Kiểm tra a11y: Radix `Dialog` (focus trap, `Esc`, click overlay, trả focus) cho trust modal (`compare-page.tsx`) và add-peak modal (`spot-audit-page.tsx`); row/tile tương tác có `role="button" tabIndex={0}` + `Enter`/`Space`; badge có text; toast `Sonner` có `aria-live="polite"`; `Select-String` `"lucide-react"` trong `apps/web/src/features/chain-manager` = 0.
  - Thêm 4 ca test deterministic trong `apps/web/tests/unit/chain-manager/chain-manager.test.tsx`.

## 2. Bảng parity 5 màn (`agent-browser` CLI)

Tất cả ảnh chụp (`--full`) và accessibility snapshot (`snapshot -c`) được lưu tại `plans/261210-0900-chain-manager-react-migration/reports/`:

| Màn                     | Mock (`http://127.0.0.1:4174/#cN`) | React (`http://127.0.0.1:4173/chain/*`) | Snapshot & Screenshot                                                  | Trạng thái                                                                           |
| ----------------------- | ---------------------------------- | --------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| C1 So sánh chuỗi        | `#c1`                              | `/chain/compare`                        | `mock-c1.png`, `react-c1.png`, `mock-c1-snap.txt`, `react-c1-snap.txt` | Đạt parity bố cục, 4 KPI, info-banner, bảng 3 cửa hàng, chart 4 tuần, form chỉ tiêu  |
| C2 Phân tích thiếu hàng | `#c2`                              | `/chain/shortage`                       | `mock-c2.png`, `react-c2.png`, `mock-c2-snap.txt`, `react-c2-snap.txt` | Đạt parity bảng Top SKU thiếu + inline bar, Vùng kệ tái diễn, bản đồ nhiệt 3×4       |
| C3 Chi tiết cửa hàng    | `#c3`                              | `/chain/store-detail`                   | `mock-c3.png`, `react-c3.png`, `mock-c3-snap.txt`, `react-c3-snap.txt` | Đạt parity breadcrumb, select cửa hàng, 3 KPI, bảng kệ, lưới 3×4 + drawer ảnh/KV     |
| C4 Kiểm tra đột xuất    | `#c4`                              | `/chain/spot-audit`                     | `mock-c4.png`, `react-c4.png`, `mock-c4-snap.txt`, `react-c4-snap.txt` | Đạt parity tab bar, form gửi kiểm tra đột xuất + bảng lịch sử 5 cột                  |
| C5 Kiểm soát chất lượng | `#c5`                              | `/chain/quality`                        | `mock-c5.png`, `react-c5.png`, `mock-c5-snap.txt`, `react-c5-snap.txt` | Đạt parity bảng tỷ lệ bác bỏ, bảng chấm chéo 6 ô thumb, card điểm tin cậy 3 cửa hàng |

> Ghi chú trung thực: `agent-browser` chụp trạng thái mặc định của C4 (`?tab=send`); tab `?tab=config` và dialog `"Thêm khung giờ cao điểm cần tránh"` được kiểm tra qua code/build/a11y nhưng chưa chụp screenshot riêng.

## 3. Test đã thêm (`apps/web/tests/unit/chain-manager/chain-manager.test.tsx`)

1. `filters C1 compare table by chain scope search param`: `/chain/compare?scope=ck-q1` chỉ hiển thị `Circle K Q1`, ẩn `Circle K Q3` và `Circle K Thủ Đức`.
2. `updates status chips and OSA chart target line when saving targets on C1`: đổi OSA tối thiểu thành `95` và lưu → badge `"Chỉ tiêu 95%"` và các chip trạng thái cập nhật sang `"Dưới chỉ tiêu"`.
3. `blocks spot audit submit with 0 stores and adds 2 history rows when 2 stores are selected`: bỏ chọn hết → submit hiện toast `"Vui lòng chọn ít nhất 1 cửa hàng."` và giữ nguyên `2 lượt`; chọn 2 cửa hàng → submit tăng thành `4 lượt` và thêm 2 dòng `"Mới gửi"`.
4. `updates cross-check summary and verdict when marking a photo as mismatch on C5`: bấm `"Đánh dấu lệch"` ở dòng đầu tiên → `"9 ảnh khớp"` / `"3 ảnh lệch"` đổi thành `"8 ảnh khớp"` / `"4 ảnh lệch"`, nút đổi thành `"Đã đánh dấu lệch"`.

## 4. Lệnh kiểm tra và kết quả

Chạy từ root `E:\FPT\Semester_9\SEP490\retaileye\retaileye-workspace` sau khi hoàn tất code & test:

| Lệnh                                                                                   | Kết quả          | Chi tiết                                                                     |
| -------------------------------------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------- |
| `Select-String -Path apps/web/src/features/chain-manager/**/* -Pattern "lucide-react"` | Pass (0 kết quả) | Không dùng `lucide-react` trong `chain-manager`                              |
| `bun run check`                                                                        | Pass (exit 0)    | 4/4 packages (`@retaileye/shared`, `@retaileye/api-client`, `mobile`, `web`) |
| `bun run test`                                                                         | Pass (exit 0)    | `@retaileye/shared`: 4/4 pass; `web`: 11 test files, 33/33 tests pass        |
| `bun run build --filter=web`                                                           | Pass (exit 0)    | `tsc --noEmit && vite build` thành công                                      |
| `bun run fmt:check`                                                                    | Pass (exit 0)    | 283 files đạt chuẩn format                                                   |
