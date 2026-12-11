# Brainstorm Report: Luồng xử lý Cảnh báo Độ tin cậy thấp (Low-Confidence Alert Flow)

**Ngày:** 2026-12-11
**Bối cảnh:** Đối chiếu `docs/dky2.docx` (đề bài gốc), `docs/UseCase-Flow-Entity.md`, `docs/UseCase-List.md`, `docs/reports/cross-check-business-analysis-2026-12-11.md` (mục 13.2 & 13.3) và trao đổi team ngày 11/12/2026.

---

## 1. Problem Statement & Requirements

### Vấn đề thực tế

Trong quá trình rà soát nghiệp vụ ngày 11/12/2026, team phát hiện 3 điểm dễ gây hiểu nhầm và tắc nghẽn vận hành xoay quanh **cảnh báo độ tin cậy thấp (`low confidence`)**:

1. **Nhân viên bị kẹt nếu phải chờ Manager 24/7:** Khi nhân viên chụp ảnh kệ thấy sản phẩm xoay mặt, đặt lộn ô hoặc thiếu hàng, nếu hệ thống bắt buộc chờ Store Manager duyệt rồi mới được sửa/châm hàng thì phi thực tế.
2. **Đề xuất "bắt chụp lại khi `confidence < 70%`" không giải quyết triệt để:** Ảnh rất nét vẫn có thể ra `confidence` thấp (bao bì đổi mẫu, hai SKU gần giống nhau, sản phẩm quay mặt sau, vùng ranh giới `stocked`/`low_stock`). Bắt chụp lại nhiều lần sẽ làm nhân viên kẹt tại kệ.
3. **Nhầm lẫn giữa 3 khái niệm:**
   - **Kiểm kê định kỳ** (Store Manager giao theo lịch cho nhân viên) vs **Kiểm tra đột xuất** (Chain Manager phát cho cả ca, ai nhận trước khóa lại — mục 13.3).
   - **Độ tin cậy AI (`AI confidence`, 0–100)** trên từng ô ảnh vs **Điểm tin cậy cửa hàng (`Store Trust Score`)** ở màn Chain Manager.
   - **Nhiệm vụ chụp ảnh (`Audit Round` / `Spot Audit` — cấp kệ)** vs **Tác vụ châm/sửa hàng (`Restocking Task` — cấp ô kệ)**.

### Ràng buộc bắt buộc từ `docs/dky2.docx`

- **Tự động vs Chờ duyệt (NFR & Proposed Solutions):** Chỉ các ô có `confidence ≥ ngưỡng` mới tự động tạo alert & task; kết quả dưới ngưỡng được gắn cờ cho Store Manager xem xét (`Confirm` hoặc `Dismiss` kèm lý do).
- **Audit control bắt buộc trong MVP:** Ô bị Store Manager bác bỏ (`Dismiss`) tính là `not checked` (không bao giờ tính là `stocked`), phải lưu lý do + ảnh để Chain Manager rà soát `alert-dismissal rate` và làm nguồn mẫu `cross-check`.
- **Tách quyền chống tự tẩy trắng số liệu:** Không để nhân viên tự bác bỏ cảnh báo để làm đẹp KPI ca trực; Store Manager là người chịu trách nhiệm giải trình tỷ lệ bác bỏ của cửa hàng.

---

## 2. Evaluated Approaches

| Tiêu chí                        | Phương án A: Chờ Manager duyệt mới được sửa kệ | Phương án B: Staff tự chốt & đóng tại kệ (Mục 13.2)                   | Phương án C: Song song — Staff làm luôn, Manager duyệt bản ghi (Đề xuất)            |
| ------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **Vận hành tại kệ**             | Kém — nhân viên phải đợi Manager 24/7          | Rất nhanh — chốt tại chỗ                                              | **Rất nhanh** — nhân viên sửa/châm và chụp _after-photo_ ngay                       |
| **Bám sát `dky2.docx`**         | Đúng chữ, nhưng sai thực tế                    | **Lệch đề bài** (bỏ quyền Confirm/Dismiss bước đầu của Store Manager) | **Đúng 100% chữ `dky2.docx`** (Store Manager vẫn Confirm/Dismiss kèm lý do)         |
| **Chống gian lận / làm đẹp số** | Tốt                                            | Rủi ro — nhân viên tự bấm "Máy đọc sai" để né việc                    | **Tốt** — nhân viên không có nút `Dismiss`; Store Manager phải giải trình lý do bác |
| **Độ phức tạp bảo vệ đồ án**    | Thấp                                           | Cao — phải giải trình lý do sửa quy trình gốc                         | **Thấp** — chỉ giải thích thêm cơ chế lưu sẵn _after-photo_ trước khi task mở       |

---

## 3. Recommended Solution: Luồng song song không chặn (Parallel Non-Blocking Flow)

Chốt nguyên tắc từ `docs/UseCase-Flow-Entity.md`: **`Task` là dấu trang theo dõi, không phải giấy phép hành động; cái chờ là bản ghi, không phải quyền làm.**

### 3.1. Tại kệ (Phía Store Staff)

1. **Kiểm tra chất lượng ảnh (tầng 1):** Nếu ảnh mờ, rung, thiếu sáng hoặc lệch góc rõ rệt → nhắc chụp lại ngay (tối đa 1–2 lần) hoặc đánh dấu `unreadable` (`not_checked`).
2. **Xử lý kết quả AI (tầng 2):**
   - **Ô `confidence ≥ ngưỡng` (`auto_confirmed`):** Tự sinh `Restocking Task` ngay → nhân viên châm/sửa và chụp _after-photo_ để đóng task.
   - **Ô `confidence < ngưỡng` (`pending_review`):** Hiển thị nhãn _"AI chưa chắc"_ ngay tại kệ. Nhân viên **không phải chờ Manager**:
     - Nếu mắt thường thấy kệ sai/thiếu/lộn mặt → **sửa/châm luôn và chụp _after-photo_ ngay** (ảnh lưu gắn vào `CellObservation` / `Alert`).
     - Nếu thấy kệ vốn bình thường → bỏ qua, chuyển sang kệ khác (**không có nút tự `Dismiss`**).
3. **Hoàn tất ca chụp / Nhiệm vụ đột xuất:**
   - Nhiệm vụ chụp ảnh (`Scheduled Round` hoặc `Spot Audit`) **đóng ngay khi chụp đủ ảnh các kệ và ảnh lên server**, tuyệt đối không bị treo chờ Store Manager duyệt các ô `low confidence`.

### 3.2. Trên màn hình Store Manager (`Pending Review`)

Store Manager duyệt các `Alert` có trạng thái `pending_review`, xem ảnh _before_, độ tin cậy AI (và ảnh _after_ nếu nhân viên đã chủ động xử lý):

- **Bấm `Confirm`:**
  - Nếu **đã có _after-photo_ đạt chuẩn** → sinh `Restocking Task` và **đóng ngay lập tức** (0 độ trễ, nhân viên không phải quay lại kệ).
  - Nếu **chưa có _after-photo_** → sinh 1 `Restocking Task` trạng thái `open` cho **ô kệ đó** để giao nhân viên đi xử lý.
  - **Luật chống trùng:** Nếu ô kệ đó đã có sẵn 1 `Restocking Task` đang `open` (từ ca trước), chỉ gắn tham chiếu vào task hiện có, không tạo task thứ hai.
- **Bấm `Dismiss` + bắt buộc chọn lý do (+ ghi chú):**
  - Lưu đầy đủ `status = dismissed`, `reason`, `note`, `reviewedBy`, `reviewedAt`, và `sourceCaptureId`.
  - Ô chuyển thành `not_checked` (không sinh task).
  - Dữ liệu đẩy sang màn Chain Manager để tính `alert-dismissal rate` (kèm ảnh + lý do) và ưu tiên chọn vào mẫu `cross-check`.

### 3.3. Tách bạch hai loại lịch chụp

- **Kiểm kê định kỳ (`Scheduled Audit Rounds`):** Store Manager lên lịch và **giao cụ thể cho từng nhân viên** theo ca (theo dõi tỷ lệ bỏ ca theo nhân viên).
- **Kiểm tra đột xuất (`Spot Audit` — mục 13.3):** Chain Manager tạo nhiệm vụ (cửa hàng, danh sách kệ, khung giờ, hạn) → hệ thống phát cho **toàn bộ nhân viên trong ca trực**, người đầu tiên bấm _Nhận việc_ sẽ khóa nhiệm vụ.

### 3.4. Sơ đồ quyết định & làm rõ các nhánh (`D1`–`D6`)

Xem sơ đồ đầy đủ tại [low-confidence-alert-flow-2026-12-11.png](./low-confidence-alert-flow-2026-12-11.png) ([SVG](./low-confidence-alert-flow-2026-12-11.svg)).

1. **5 trạng thái chuẩn của một ô kệ (không có trạng thái `"lỗi"` chung):**
   - `stocked` (`ok`), `low_stock` (`low`), `empty` (`empty`), `wrong_product` (`wrong`), và `not_checked` (`unchecked`).
2. **Nguồn gốc `confidence` & nhánh `[D3]`:**
   - Theo `docs/dky2.docx`, `confidence` (`0–100`, ngưỡng mặc định hiện tại trong `packages/shared/src/utils/alerts.ts` là `75`) phản ánh độ chắc chắn của pipeline CV (YOLO detector + cell classifier + reference-photo SKU matching).
   - `confidence ≥ ngưỡng` & `stocked` → xong ô.
   - `confidence ≥ ngưỡng` & (`low_stock` / `empty` / `wrong_product`) → tự sinh `Restocking Task` (`open`).
   - `confidence < ngưỡng` (**bất kỳ trạng thái nào**, kể cả khi AI đoán `stocked` nhưng không chắc) → `Alert = pending_review`.
3. **Vì sao nhánh `[D5]` _"Thấy kệ ổn"_ không chụp _after-photo_?**
   - Vì AI đang ở trạng thái chưa chắc (`< ngưỡng`), thực tế tại kệ có 2 khả năng: kệ có lỗi thật (Staff sửa/châm luôn + chụp _after-photo_ sẵn), hoặc AI nghi ngờ nhầm trên một kệ đang đầy đủ/đúng hàng (không có thao tác sửa để chụp _after-photo_).
   - Staff không tự bấm `Dismiss` mà để Store Manager xem ảnh _before_ ở `[D6]` để `Dismiss` kèm lý do (_"Hàng đã có sẵn"_ / _"AI nhận sai"_). Nếu Staff nhìn ẩu/bỏ qua lỗi thật, Store Manager bấm `Confirm` → hệ thống thấy chưa có _after-photo_ sẽ sinh 1 `Restocking Task` (`open`) đẩy lại cho Staff xử lý.
4. **Không sinh task trùng khi đang làm `Spot Audit`:**
   - `Spot Audit` (ví dụ Kệ 1, 2, 3) là **nhiệm vụ chụp ảnh cấp kệ**, đóng ngay khi chụp đủ ảnh lên server.
   - `Restocking Task` là **tác vụ xử lý cấp ô kệ**, chỉ sinh tối đa 1 task `open` cho mỗi ô (nếu ô đã có task `open` sẵn thì gắn vào task đó, không tạo thêm).

---

## 4. Implementation Considerations & Risks

- **Lỗ dữ liệu hiện tại cần vá (theo `cross-check-business-analysis-2026-12-11.md`):**
  - `AlertReviewStatusSchema` hiện chỉ có `pending_review` và `auto_confirmed` → cần bổ sung `confirmed` và `dismissed`.
  - `useDismissAlertMutation` và `store.dismissAlert` hiện chỉ truyền `alertId` và xóa cứng alert khỏi danh sách → cần lưu `reason`, `note`, `reviewedAt`, giữ nguyên bản ghi để nối sang màn Chain Manager.
- **Nối dữ liệu giữa Store Manager và Chain Manager:** Số liệu `alert-dismissal rate` bên Chain Manager phải đọc từ tập alert đã `dismissed` thật thay vì mock tĩnh.
- **Rủi ro sót _after-photo_ sớm:** Khi nhân viên chụp _after-photo_ cho ô `pending_review` trước lúc Manager bấm `Confirm`, backend phải liên kết được `afterCapture` với `Alert` (hoặc `CellObservation`) để khi `Confirm` tự động đối soát và đóng task.
- **Rủi ro giải trình:** Cần phân biệt rõ trong UI và tài liệu bảo vệ hai khái niệm `AI confidence` (độ chắc chắn nhận diện ô ảnh) và `Store Trust Score` (điểm tin cậy cửa hàng).

---

## 5. Success Metrics & Validation Criteria

- **Không tắc nghẽn tại kệ:** 100% ca chụp định kỳ và nhiệm vụ đột xuất có thể hoàn tất ngay khi chụp đủ ảnh, không phụ thuộc trạng thái online của Store Manager.
- **Không trùng lặp task:** Mỗi ô kệ tại một thời điểm chỉ có tối đa 1 `Restocking Task` ở trạng thái `open`.
- **Truy vết audit đầy đủ:** 100% lượt `Dismiss` lưu đủ `reason`, `note` (khi chọn _Khác_), ảnh gốc và phản ánh ngay vào `alert-dismissal rate` của Chain Manager.
- **Khớp `dky2.docx`:** Đầy đủ vòng đời `Capture → CellObservation (confidence) → Alert (auto_confirmed / pending_review) → Task (open / closed via after-photo)`.

---

## 6. Next Steps & Dependencies

1. **Thống nhất nội bộ với Khang:** Xác nhận giữ nguyên luồng `dky2.docx` (định kỳ giao theo nhân viên, đột xuất ai nhận trước khóa lại, Store Manager vẫn giữ quyền `Confirm`/`Dismiss`) và bổ sung cơ chế **nhân viên được sửa/châm + chụp _after-photo_ luôn không cần chờ** cho ô `low confidence`.
2. **Cập nhật đặc tả (`docs/UseCase-Flow-Entity.md` / `docs/UseCase-List.md`):** Bổ sung quy tắc gắn _after-photo_ sớm vào `Alert` `pending_review` và luật chống trùng `Restocking Task` theo ô.
3. **Lập kế hoạch triển khai (nếu team chốt):** Sửa schema `packages/shared`, mutation lưu lý do dismiss ở `store-manager`, và nối dữ liệu sang `chain-manager`.
