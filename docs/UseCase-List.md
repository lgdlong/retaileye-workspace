# Use Case List — RetailEye

Nguồn: `docs/Prototype-painpoint-usecase-list.pdf` (nhóm biên soạn từ `docs/dky2.docx`).

Mã `SS/SM/CM/SA` do người tổng hợp thêm để trao đổi; câu chữ giữ nguyên bản gốc. Đã bỏ các cụm `dky2.docx` dính vào cuối câu do lỗi copy-paste từ Word.

---

## 1. Store Staff — Mobile Web

### 1.1. Kiểm tra kệ & Chụp ảnh trực tiếp

| Mã    | Use case                                                                                                                                                                                                                                                                                                                                                         |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SS-01 | Xem danh sách ca kiểm tra kệ định kỳ được phân công và các yêu cầu chụp đột xuất (kèm thời gian giới hạn)                                                                                                                                                                                                                                                        |
| SS-02 | Quét mã QR trên kệ và chụp ảnh trực tiếp bằng camera trong ứng dụng (chỉ dùng live camera, không chọn ảnh từ thư viện)                                                                                                                                                                                                                                           |
| SS-03 | Xem kết quả phân tích trạng thái các ô kệ ngay sau khi chụp (stocked, low-stock, empty, wrong product, unreadable / not checked); với các ô lỗi có độ tin cậy cao (confirmed alert), hệ thống tự động tạo và hiển thị ngay tác vụ châm/xếp lại hàng để nhân viên xử lý luôn (ô độ tin cậy thấp chuyển Store Manager duyệt, ô không đọc được tính là not checked) |

### 1.2. Cảnh báo & Xử lý Tác vụ

| Mã    | Use case                                                                                                                                                                                                                                              |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SS-04 | Xem danh sách cảnh báo hiện tại (stock-out, low-stock, planogram-mismatch) kèm vùng kệ                                                                                                                                                                |
| SS-05 | Mở lớp phủ sơ đồ kệ (shelf-map overlay) của cảnh báo để định vị khoảng trống hoặc sản phẩm đặt sai vị trí                                                                                                                                             |
| SS-06 | Thực hiện tác vụ châm hàng / sắp xếp lại (gồm cả tác vụ sinh ngay từ confirmed alert khi chụp và tác vụ do Store Manager giao sau khi duyệt low confidence) và nộp ảnh nghiệm thu (after-photo) để đóng tác vụ (chỉ đóng khi ảnh sau xử lý đạt chuẩn) |
| SS-07 | Báo cáo mặt hàng cũng đã hết trong kho sau (backroom out-of-stock) để chuyển cấp lên Store Manager                                                                                                                                                    |

## 2. Store Manager — Desktop Web

### 2.1. Dashboard & Theo dõi vận hành cửa hàng

| Mã    | Use case                                                                                                       |
| ----- | -------------------------------------------------------------------------------------------------------------- |
| SM-01 | Xem tổng quan trạng thái kệ với số lượng, vị trí các cảnh báo hiện tại và đối chiếu với chỉ tiêu toàn chuỗi    |
| SM-02 | Xem danh sách cảnh báo kèm lớp phủ sơ đồ kệ (shelf-map overlay phủ trực tiếp lên ảnh chụp kệ đã nắn phẳng)     |
| SM-03 | Xem biểu đồ nhiệt hết hàng (stock-out heatmap) theo vùng kệ, khung giờ trong ngày và thời gian phản hồi tác vụ |
| SM-04 | Theo dõi số ca kiểm tra bị bỏ lỡ (missed audit rounds) theo từng nhân viên                                     |

### 2.2. Kiểm duyệt Cảnh báo & Điều phối Tác vụ

| Mã    | Use case                                                                                                                                         |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| SM-05 | Kiểm duyệt các cảnh báo độ tin cậy thấp (low confidence): Xác nhận (Confirm) hoặc Bác bỏ (Dismiss kèm lý do — ô bị bác bỏ tính là not checked)   |
| SM-06 | Giao tác vụ cho nhân viên (đối với các cảnh báo vừa duyệt xác nhận hoặc khi cần điều phối nhân sự) và theo dõi thời gian đến khi nghiệm thu xong |
| SM-07 | Xử lý các báo cáo hết hàng kho sau bằng cách ghi nhận nhu cầu nhập hàng                                                                          |

### 2.3. Quản lý Planogram & Lịch kiểm tra

| Mã    | Use case                                                                                                                                    |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| SM-08 | Tạo và phát hành các phiên bản Planogram trên trình chỉnh sửa lưới ô (cell-grid editor: chia ô, vị trí, mã SKU kỳ vọng và ngưỡng tối thiểu) |
| SM-09 | Thiết lập lịch kiểm tra kệ và phân công các ca kiểm tra cho nhân viên                                                                       |

## 3. Chain Manager / Headquarters — Desktop Web

### 3.1. Dashboard So sánh Toàn chuỗi

| Mã    | Use case                                                                                                                                                                                               |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| CM-01 | So sánh tỷ lệ hiện diện hàng trên kệ (OSA rate) và thời gian phản hồi tác vụ giữa các cửa hàng (dữ liệu mẫu 3 cửa hàng A, B, C)                                                                        |
| CM-02 | Xem chỉ số độ phủ dữ liệu (data-coverage: số ca đã chụp, số ô đọc được, số cảnh báo bị bác bỏ) và số ca bỏ lỡ (missed rounds) hiển thị tách biệt hoàn toàn với OSA rate (không gộp chung thành 1 điểm) |
| CM-03 | Xem danh sách toàn chuỗi các mã SKU thiếu nhiều nhất và các vùng kệ hay tái diễn sự cố                                                                                                                 |
| CM-04 | Thiết lập chỉ tiêu toàn chuỗi cho OSA rate và thời gian phản hồi tác vụ                                                                                                                                |

### 3.2. Kiểm soát Kiểm toán (Audit Controls)

| Mã    | Use case                                                                                                                                             |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| CM-05 | Truy xuất chi tiết (drill down) từ một cửa hàng xuống từng kệ hàng và xem ảnh chụp đã chú thích của các đợt kiểm tra gần nhất                        |
| CM-06 | Gửi yêu cầu kiểm tra đột xuất (spot audit) chọn kệ cần chụp trong khung thời gian giới hạn (và cấu hình khung thời gian cho yêu cầu chụp ngẫu nhiên) |
| CM-07 | Rà soát tỷ lệ bác bỏ cảnh báo (alert-dismissal rate) của từng cửa hàng kèm ảnh chụp và lý do bác bỏ                                                  |
| CM-08 | Hậu kiểm chéo ảnh ngẫu nhiên (manual cross-check từ tập ảnh chụp trong kỳ) để tính điểm tin cậy cửa hàng (Store Trust Score)                         |

## 4. System Administrator — Desktop Web (mức tối giản cho Prototype)

### 4.1. Hạ tầng Kệ hàng & Danh mục SKU

| Mã    | Use case                                                                          |
| ----- | --------------------------------------------------------------------------------- |
| SA-01 | Đăng ký kệ hàng kèm nhãn mã QR và 4 dấu định vị góc (corner markers)              |
| SA-02 | Quản lý danh mục sản phẩm (SKU catalog) kèm ảnh mẫu tham chiếu (reference photos) |

### 4.2. Người dùng & Cấu hình

| Mã    | Use case                                                                                                      |
| ----- | ------------------------------------------------------------------------------------------------------------- |
| SA-03 | Quản lý tài khoản người dùng, vai trò và cửa hàng (phân quyền theo cửa hàng, JWT)                             |
| SA-04 | Cấu hình ngưỡng phân loại và ngưỡng kiểm duyệt trong khoảng đã kiểm nghiệm; xem nhật ký kiểm toán (audit log) |

---

## 5. Ba quy tắc luồng cốt lõi cần thống nhất khi dựng Mock Data

**R1 — Phân nhánh kết quả sau khi Staff chụp ảnh**

Ô lỗi có độ tin cậy cao (confirmed alert) tạo tác vụ cho nhân viên xử lý ngay; ô có độ tin cậy thấp (low confidence) đẩy xuống Store Manager duyệt (Confirm để giao tác vụ cho nhân viên, hoặc Dismiss kèm lý do để chuyển sang NOT CHECKED); ô không đọc được (unreadable do bị che, mờ hoặc lệch góc) chuyển thẳng sang NOT CHECKED và không tạo tác vụ.

**R2 — Kịch bản mô phỏng bắt buộc khi Demo**

Hỗ trợ mô phỏng tình huống cố tình bỏ qua 1 ca kiểm tra (missed round) để thể hiện rõ trên Dashboard rằng ca đó được tính là NOT CHECKED, tuyệt đối không tính là stocked.

**R3 — Tư duy thiết kế Cell-Grid Editor**

Giữ giao diện gọn theo hướng ánh xạ lưới tọa độ cho AI nhận diện (chọn hàng/cột, gán SKU và ngưỡng), tránh thiết kế phức tạp như phần mềm vẽ đồ họa chuyên dụng.
