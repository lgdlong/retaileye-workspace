# Nguồn UI và backlog lệch

## Kết luận

Hai tài liệu lệch nhau **không phải do ux-audit** và **không phải do bạn quên chốt** — mà do lỗi triển khai:
`docs/ux/UX-System-Admin.md` được viết trước, mock `mock-ui/admin` được dựng sau bằng một prompt tóm tắt
(không đọc lại file spec), nên mock ra đời **thiếu** các thành phần spec mô tả và không ai diff lại.

Bằng chứng:

| Bằng chứng                                | Kết quả                                                                                                                                                    |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Thứ tự trong phiên                        | Bạn yêu cầu viết tài liệu UX trước ("mỗi actor 1 file"), sau đó mới yêu cầu dựng wireframe vào `mock-ui`                                                   |
| Git                                       | Cả 2 nhóm file vào commit đầu tiên (`06fc4b0`, `1b06006`) — không có commit nào sửa nội dung sau đó                                                        |
| Grep token spec-only trên `mock-ui/admin` | `giờ mở` 0 · `múi giờ` 0 · `Đặt lại mật khẩu` 0 · `Ngừng hoạt động` 0 · `diện tích` 0 · `số ô tối đa` 0 · `phân trang` 0 · `Export` 0 · `đăng nhập cuối` 0 |
| `docs/reports/ux-audit-*`                 | 8 nhóm finding đều là a11y/feedback/data-display/copy/nav/visual/form; không thêm hay bớt thành phần nghiệp vụ                                             |
| Các lần bạn sửa mock sau đó               | Tách tab A4/A5 ở sidebar, thêm Import CSV + barcode, sửa thuật ngữ "Số lượng tối thiểu" — đều là **kéo mock về gần spec**, không phải spec đổi theo mock   |

## Quy tắc cho lần port này

1. **Mock là nguồn cho hình thức và hành vi port**: đúng yêu cầu "UI cần giống", và mock là bản bạn đã review + sửa trực tiếp.
2. **Spec là baseline cho phần mock chưa có**, nhưng **không chặn** phase nào: mọi mục dưới đây xếp vào backlog, làm sau nếu bạn muốn.
3. Không mục nào trong backlog được tự ý thêm trong lúc port (giữ scope 5 màn như mock).

## Backlog: phần spec có mà mock chưa có

| #   | Màn | Thiếu so với spec                                                 | Effort | Ghi chú                                                                                        |
| --- | --- | ----------------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------- |
| 1   | A1  | Panel phải `StoreDetail` khi bấm dòng                             | 3h     | Cần layout 2 cột, không chỉ thêm cột                                                           |
| 2   | A1  | Dialog cửa hàng: giờ mở–đóng, múi giờ                             | 1h     | Thêm 2 field + schema `Store`                                                                  |
| 3   | A1  | `Ngừng hoạt động` cho cửa hàng/người dùng + chặn khi còn kệ       | 2h     | Đụng rule nghiệp vụ, cần thống nhất điều kiện chặn                                             |
| 4   | A1  | Cột "đăng nhập cuối"                                              | 0.5h   | Cần field + dữ liệu giả                                                                        |
| 5   | A1  | `Đặt lại mật khẩu` (mật khẩu tạm hiện 1 lần)                      | 1h     | Không có backend auth → chỉ UI + toast                                                         |
| 6   | A2  | 4 checkbox corner marker + trạng thái `Nháp/Hoạt động/Ngừng`      | 3h     | Đổi `ShelfSchema`, ảnh hưởng danh sách ca (ngoài scope)                                        |
| 7   | A2  | Tên kệ, mô tả vị trí; bỏ nhập số ô (do planogram quyết định)      | 1h     | Phụ thuộc planogram (chưa có)                                                                  |
| 8   | A2  | Tách `Xem` / `In` trang A6                                        | 1h     | `window.print()` + CSS in                                                                      |
| 9   | A3  | Upload nhiều ảnh mẫu + lưới ảnh + xem lớn                         | 3h     | Không có API upload → chỉ object URL                                                           |
| 10  | A3  | Chặn xoá SKU đang dùng trong planogram                            | 1h     | Phụ thuộc planogram                                                                            |
| 11  | A4  | Bộ 3 trường theo spec (slider 0.60–0.95, diện tích ô %, số ô/ảnh) | 2h     | **Xung đột** với bộ 4 trường mock mà bạn vừa sửa thuật ngữ → coi spec là bản nháp cũ, giữ mock |
| 12  | A5  | Lọc người/hành động/ngày, export CSV, phân trang 50, drawer JSON  | 3h     | Mock tối giản; thêm sau                                                                        |

Tổng backlog ≈ 22h. Không nằm trong 14h của plan.

## Nếu sau này muốn làm backlog

Mở plan riêng `port UX-complete for admin` (cùng template), dùng chính bảng trên làm danh sách phase.
Mục #11 phải chốt trước khi làm vì nó **thay** cấu hình A4 hiện tại, không bổ sung.

## Phụ lục — đối chiếu đủ 19 điểm (bản ghi, không phải việc phải làm)

| #   | Màn   | Mock                         | Spec                               | Xử lý                             |
| --- | ----- | ---------------------------- | ---------------------------------- | --------------------------------- |
| 1   | A1    | Bảng 5 cột, không panel phải | + giờ mở cửa, `StoreDetail`        | backlog #1, #2                    |
| 2   | A1    | Dialog 3 trường              | + giờ mở–đóng, múi giờ             | backlog #2                        |
| 3   | A1    | Không nút ngừng              | `Ngừng hoạt động` + chặn           | backlog #3                        |
| 4   | A1    | Bảng 5 cột                   | + đăng nhập cuối                   | backlog #4                        |
| 5   | A1    | Dialog 4 trường              | + mật khẩu tạm, ẩn store với CM/SA | backlog #5                        |
| 6   | A1    | Không có                     | Đặt lại mật khẩu, Ngừng người dùng | backlog #5                        |
| 7   | A1    | Log 3 chỗ                    | Log mọi thao tác ghi               | giữ mock (log đủ cho demo)        |
| 8   | Chung | Lọc tức thì                  | Debounce 300ms                     | làm theo spec (vô hình)           |
| 9   | A2    | Bảng gộp cửa hàng            | `StoreSelect` bắt buộc             | giữ mock                          |
| 10  | A2    | 5 cột                        | + tên, **số góc**, **trạng thái**  | backlog #6                        |
| 11  | A2    | Nhập số ô tay                | Số ô do planogram                  | backlog #7                        |
| 12  | A2    | Không corner marker          | 4 checkbox + `Nháp`                | backlog #6                        |
| 13  | A2    | 1 nút In                     | Xem + In trang A6                  | backlog #8                        |
| 14  | A3    | 8 cột, bấm nút               | 6 cột, bấm dòng `SkuDetail`        | giữ mock                          |
| 15  | A3    | Badge ảnh                    | Upload nhiều ảnh + lưới            | backlog #9                        |
| 16  | A3    | Xoá cứng                     | Chặn nếu trong planogram           | backlog #10                       |
| 17  | A4    | 4 trường                     | 3 trường khác (slider…)            | backlog #11 — coi spec là nháp cũ |
| 18  | A5    | 3 cột + search               | + filter, CSV, phân trang, drawer  | backlog #12                       |
| 19  | A1    | "Tạm dừng"                   | "Ngừng", không xoá cứng            | giữ mock                          |
