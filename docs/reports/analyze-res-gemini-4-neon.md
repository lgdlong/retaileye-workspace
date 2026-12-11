### Xác minh nguồn & Gỡ mâu thuẫn trong đề bài gốc (`dky2.docx`)

**Đối chiếu nguyên văn `(Register: dky2.docx)`:** Cả 4 trích dẫn trong đề bài khớp nguyên văn với tệp `dky2.docx` trong gói tài liệu bàn giao. Riêng phần NFR của `dky2.docx` có thêm một dòng củng cố trực tiếp cho Ràng buộc 2: _"Role-based access with JWT; staff and managers see only their own store, the chain manager sees all stores"_ `(Register)`.

**Giải quyết 2 ràng buộc cứng và 1 mâu thuẫn nội tại:**

- **Ràng buộc 1 ("against the shelf" vs Out of scope):** `dky2.docx` ghi _"manual cross-check against the shelf"_ ở vai Chain Manager `(Register)`, nhưng mục `4. Other comments -> Out of scope` loại trừ rõ kiểm tra thực địa bởi người ngoài cửa hàng (_"independent audits by a person from outside the store: spot audits are still photographed by the store's own staff"_) `(Register)`.
- **Phương án chốt `(Đề xuất)`:** Chọn cách hiểu **chấm trên ảnh (photo-based cross-check)** — người chấm nhìn ảnh kệ chụp thực tế kèm lớp phủ planogram để đối chiếu với kết luận của AI. Cách hiểu "đến tận nơi xem kệ thật" vi phạm trực tiếp mục Out of scope và bất khả thi với quy mô chuỗi cũng như đồ án 14 tuần.

- **Mâu thuẫn nội tại giữa Ràng buộc 1 và Ràng buộc 2 `(Register)`:**
- Vai Chain Manager cho phép giao chấm chéo cho _"a staff member of another store of the chain or a headquarters person"_ `(Register)`.
- Mục NFR lại khóa cứng: ảnh chỉ được xem bởi các vai thuộc **cùng cửa hàng** và **Chain Manager**; nhân viên và quản lý chỉ thấy dữ liệu của cửa hàng mình `(Register)`.
- **Cách gỡ `(Đề xuất)`:** Chia 2 pha. **Pha 1 (MVP / Demo 14 tuần):** Chỉ **Chain Manager (người trụ sở)** chấm chéo — tuân thủ 100% cả hai ràng buộc trong `dky2.docx` mà không phải phá vỡ luật RBAC theo cửa hàng. **Pha 2 (Vận hành chuỗi lớn):** Mở rộng cho **Store Manager cửa hàng khác** bằng cơ chế **ngoại lệ quyền theo đợt chấm (scoped batch token)** — chỉ mở quyền xem đúng các ảnh trong đợt được giao, ẩn danh cửa hàng/kệ, tự động thu hồi quyền ngay khi đợt đóng.

- **Ranh giới Điểm tin cậy (`Store Trust Score`) với quy định tách chỉ số Dashboard `(Phần B2)`:**
- `dky2.docx` cấm gộp OSA với độ phủ dữ liệu và ca bỏ sót thành một điểm duy nhất để không phạt cửa hàng khai trung thực ô không đọc được `(Register)`.
- **Ranh giới bảo vệ trước hội đồng `(Đề xuất)`:**

1. **Chỉ số bổ sung, không thay thế:** Bảng so sánh vẫn giữ nguyên các cột rời (`OSA`, `Độ phủ`, `Ca bỏ sót/tuần`, `Tỷ lệ bác bỏ`) như `compare-page.tsx` đang làm `(Code hiện tại)`.
2. **Khác mục tiêu đo:** OSA + Độ phủ đo _tình trạng hàng hóa trên kệ_; Điểm tin cậy đo _độ tin cậy của quy trình báo cáo_ để trụ sở ưu tiên chọn cửa hàng cần spot audit.
3. **Không phạt ô không đọc được (`unreadable`):** Nếu ảnh mờ/bị che thật và AI gắn `unreadable`, người chấm xác nhận **Khớp** — cửa hàng không bị trừ điểm tin cậy vì khai trung thực.
4. **Bắt buộc giải trình thành phần:** Nhấn vào ô Điểm tin cậy phải mở ngăn kéo hiển thị rõ 3 thành phần cấu thành và cỡ mẫu, không bao giờ là hộp đen.

### 1. Tóm tắt nghiệp vụ đề xuất `(Đề xuất)`

Mỗi tuần một lần, **Chain Manager** khởi tạo đợt chấm chéo trên màn hình Kiểm soát chất lượng để hệ thống rút mẫu ngẫu nhiên một số ảnh kệ chụp trong kỳ (ưu tiên ảnh có cảnh báo bị Store Manager bác bỏ), ẩn tên cửa hàng và mã kệ rồi trộn thêm ảnh đối chứng (ở pha vận hành). Người chấm (Chain Manager ở Pha 1 MVP; hoặc Store Manager cửa hàng khác theo cơ chế xoay vòng một chiều ở Pha 2) đối chiếu trực tiếp ảnh chụp kệ với kết luận của AI và planogram mẫu để gắn nhãn **Khớp / Lệch** cho từng ô trong hạn chót. Khi đợt đóng, hệ thống tổng hợp tỷ lệ khớp theo từng cửa hàng, cập nhật **Điểm tin cậy (`Store Trust Score`)** như một chỉ số bổ trợ bên cạnh các cột OSA/độ phủ tách rời, đồng thời gợi ý Chain Manager phát lệnh kiểm tra đột xuất (`spot audit`) nếu độ lệch vượt ngưỡng.

### 2. Sơ đồ luồng nghiệp vụ `(Đề xuất)`

```mermaid
flowchart TD
    A["1. Tạo đợt chấm (Chain Manager bấm tay / lịch tuần)"] --> B["2. Hệ thống rút mẫu ảnh trong kỳ (ưu tiên ảnh bị bác) + ẩn danh cửa hàng/kệ"]
    B --> C{"3. Phân công người chấm"}
    C -->|"Pha 1 MVP"| D["Chain Manager (HQ) tự chấm"]
    C -->|"Pha 2 Chuỗi lớn"| E["Ghép vòng 1 chiều cho Store Manager khác (cấp quyền tạm theo đợt)"]
    D --> F["4. Chấm từng ô trên ảnh (ảnh gốc + crop ô + SKU mẫu + kết luận AI -> Khớp/Lệch)"]
    E --> F
    F --> G{"5. Kiểm tra hoàn tất trước hạn chót?"}
    G -->|"Chưa đủ / Quá hạn"| H["Đóng đợt dạng Quá hạn / Không hoàn tất (không tính ca bỏ lỡ)"]
    G -->|"Đủ ô & Gửi kết quả"| I["6. Đóng đợt & Thu hồi quyền xem ảnh tạm"]
    I --> J["7. Kiểm tra ảnh đối chứng (Pha 2) -> Hợp lệ / Gắn cờ lô chấm"]
    J --> K["8. Tổng hợp tỷ lệ khớp từng cửa hàng"]
    K --> L{"Đủ ngưỡng mẫu tối thiểu?"}
    L -->|"Chưa đủ"| M["Hiện dấu '—' + ghi chú tiến độ mẫu"]
    L -->|"Đủ ngưỡng"| N["9. Tính & Cập nhật Store Trust Score (bên cạnh OSA/Độ phủ rời)"]
    N --> O{"Tỷ lệ lệch vượt ngưỡng?"}
    O -->|"Có"| P["Gắn cờ cảnh báo chất lượng -> Gợi ý HQ gửi Spot Audit"]
    O -->|"Không"| Q["Lưu lịch sử kiểm toán"]

```

### 3. Bảng so sánh 3 hướng giao việc ở Phần F `(Đề xuất)`

| Tiêu chí               | Hướng A: Chain Manager (HQ) tự chấm                                               | Hướng B: Store Manager A chấm Store B (xoay vòng)                                                       | Hướng C: Store Staff tự nguyện + đền bù                                                               |
| ---------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| **Động lực**           | **Cao.** Người chấm chính là người hưởng lợi từ độ tin cậy dữ liệu chuỗi.         | **Trung bình – Khá.** Kiểm soát chất lượng nằm trong chức trách quản lý, nhưng vẫn dễ nể nang đồng cấp. | **Thấp.** Nhân viên ưu tiên bán hàng/châm kệ; khó tạo cơ chế thưởng công bằng trong phần mềm.         |
| **Chất lượng dữ liệu** | **Cao & đồng đều.** Hiểu chuẩn chuỗi, không sợ mất lòng cửa hàng.                 | **Khá.** Hiểu sản phẩm và kệ thực tế, nhưng cần ẩn danh + ảnh đối chứng để tránh chấm qua loa.          | **Thấp / Không ổn định.** Dễ bấm đại cho xong để nhận đền bù.                                         |
| **Chi phí vận hành**   | **Thấp ở quy mô nhỏ** (3–15 cửa hàng), **nghẽn cổ chai** khi chuỗi > 20 cửa hàng. | **Tốt khi mở rộng.** Chia tải đều giữa các cửa hàng mà không tốn thêm nhân sự HQ.                       | **Cao.** Phát sinh quản lý định mức giờ làm, tính công/thưởng và kiểm duyệt chất lượng chấm.          |
| **Rủi ro quan hệ**     | **Thấp.** Quan hệ trụ sở – cửa hàng là kiểm soát chuẩn theo cơ cấu tổ chức.       | **Trung bình.** Giảm mạnh nếu ẩn danh tên cửa hàng và ghép vòng 1 chiều.                                | **Cao.** Dễ gây xung đột giữa nhân viên các cửa hàng hoặc bất mãn vì việc phụ.                        |
| **Độ phức tạp code**   | **Rất thấp.** Không đụng NFR RBAC; tái dùng luôn màn hình Chain Manager hiện có.  | **Trung bình.** Thêm màn hình chấm riêng, cơ chế ghép vòng 1 chiều và quyền xem ảnh tạm theo đợt.       | **Cao.** Thêm luồng nhận việc, giới hạn thời gian, tính công/đền bù và màn hình mobile cho nhân viên. |

**Khuyến nghị chốt `(Đề xuất)`:** Dùng **Hướng A cho Pha 1 (MVP / Demo 14 tuần)** để khớp tuyệt đối `dky2.docx` và tối giản code; thiết kế cấu trúc dữ liệu mở sẵn `assigneeId` để nâng cấp lên **Hướng B ở Pha 2** khi chuỗi mở rộng.

### 4. Trả lời chi tiết 14 câu hỏi nghiệp vụ (Phần H)

**1) Người chấm là ai, lợi ích trực tiếp? Chia 2 pha được không?**

- **Đề xuất `(Đề xuất)`:** Có, chia 2 pha. **Pha 1 (Demo & chuỗi nhỏ):** Chain Manager (HQ) trực tiếp chấm — lợi ích trực tiếp là nắm dữ liệu thật để quản trị chuỗi và phân bổ spot audit đúng chỗ. **Pha 2 (Vận hành chuỗi lớn):** Store Manager cửa hàng khác chấm xoay vòng — lợi ích trực tiếp là hoàn thành KPI quản trị vận hành chuỗi và học chéo lỗi trưng bày thực tế mà không cần đến cửa hàng bạn.
- **Lý do:** Giải quyết mâu thuẫn NFR trong `(Register)` ở Pha 1, đồng thời loại bỏ việc bóc lột lao động không công của Store Staff.
- **Rủi ro:** Hội đồng có thể hỏi _"vậy có còn tính chéo giữa các cửa hàng không?"_ — cần giải trình rõ `dky2.docx` cho phép _"or a headquarters person"_ `(Register)` và kiến trúc dữ liệu đã hỗ trợ gán sang quản lý cửa hàng khác ở Pha 2.

**2) Bắt buộc hay tự nguyện? Nếu bắt buộc thì dựa trên chức trách nào?**

- **Đề xuất `(Đề xuất)`:** **Bắt buộc trong phạm vi chức trách quản lý**, không áp cho Store Staff. Pha 1 là chức trách kiểm soát chất lượng chuỗi của Chain Manager `(Register)`. Pha 2 là nhiệm vụ hậu kiểm định kỳ nằm trong mô tả công việc của Store Manager (ngang cấp kiểm tra chéo, giới hạn tối đa 10–15 phút/tuần).
- **Lý do:** Tự nguyện dẫn đến bỏ trống đợt chấm; ép Store Staff là bất công vì chức trách của họ là bán hàng và châm kệ.
- **Rủi ro:** Store Manager bận ca cao điểm có thể chấm đối phó — giảm thiểu bằng giới hạn số ô nhỏ (12–15 ô/đợt) và ảnh đối chứng ở Pha 2.

**3) Chấm ảnh hay kiểm tra thực địa? Nếu chấm ảnh cần thấy gì?**

- **Đề xuất `(Đề xuất)`:** **Chấm trên ảnh.** Màn hình chấm bắt buộc hiển thị 5 thông tin cho mỗi ô: (1) ảnh kệ tổng thể có khung tô sáng vị trí ô đang chấm, (2) ảnh cắt phóng to (crop) của chính ô đó, (3) tên + mã SKU + ảnh mẫu sản phẩm theo planogram, (4) kết luận của AI (`aiState` — đang bị ẩn ở `(Code hiện tại)`), (5) cặp nút **Khớp / Lệch** (kèm lý do nhanh nếu chọn Lệch: _AI nhận sai trạng thái / Ảnh mờ không đọc được / Nghi ngờ che kệ_).
- **Lý do:** Kiểm tra thực địa vi phạm `Out of scope` `(Register)`. Nếu không hiện `aiState` và ảnh crop rõ, người chấm không có căn cứ phán đoán.
- **Rủi ro:** Ảnh chụp bị lóa hoặc khuất góc có thể khiến người chấm không chắc — giải quyết bằng việc cho phép xác nhận đúng trạng thái `không đọc được`.

**4) Kỳ dài bao lâu, số ảnh mỗi kỳ, hạn chót chấm?**

- **Đề xuất `(Đề xuất)`:**
- **Độ dài kỳ:** **1 tuần** (khớp với đơn vị `Ca bỏ sót/tuần` và tiêu đề _"tuần này"_ đang có trong `(Code hiện tại)`).
- **Số ảnh/ô mỗi kỳ:** **3–4 ảnh/cửa hàng/tuần**, mỗi ảnh chấm **4–5 ô trọng điểm** (ưu tiên ô có cảnh báo bị bác hoặc AI tin cậy thấp) $\rightarrow$ khoảng **12–20 ô/cửa hàng/tuần** (mất ~3–5 phút/cửa hàng).
- **Hạn chót chấm:** **48 giờ** kể từ lúc tạo đợt (nếu tạo sáng Thứ Hai thì đóng trưa Thứ Tư).

- **Lý do:** `(Register)` không quy định con số cụ thể. Kỳ 1 tuần đủ ngắn để phát hiện gian lận sớm; 12–20 ô/cửa hàng giữ tải nhẹ cho đồ án và vận hành thật.
- **Rủi ro:** Cỡ mẫu tuần nhỏ có thể gây dao động điểm — giảm thiểu bằng cửa sổ trượt 4 tuần (rolling 4 weeks) khi tính Điểm tin cậy.

**5) Lệch quá nhiều thì chuyện gì xảy ra? Có tự mở lại cảnh báo đã bác không?**

- **Đề xuất `(Đề xuất)`:** **Chỉ ghi nhận + gắn cờ cảnh báo chất lượng + gợi ý Chain Manager tạo Spot Audit thủ công.** **KHÔNG tự động mở lại cảnh báo đã bác** và không tự sinh task châm hàng.
- **Lý do:** Chấm chéo là hậu kiểm dữ liệu quá khứ (ảnh chụp từ nhiều giờ/ngày trước). Tình trạng kệ hiện tại đã thay đổi; tự mở lại cảnh báo cũ sẽ tạo task rác cho nhân viên. `(Register)` cũng chỉ nêu độ lệch đi vào Điểm tin cậy (_"the difference feeds a trust score of the store"_).
- **Rủi ro:** Nếu quản lý cửa hàng cố tình bác sai liên tục, lỗi không được sửa ngay tức thì — khắc phục bằng nút tắt _"Gửi kiểm tra đột xuất (Spot Audit)"_ ngay cạnh dòng cửa hàng vượt ngưỡng lệch (ví dụ: tỷ lệ lệch > 20%).

**6) Điểm tin cậy: ranh giới với hiển thị rời và ngưỡng mẫu tối thiểu (có giữ 30 ô không)?**

- **Đề xuất `(Đề xuất)`:**
- **Ranh giới:** Điểm tin cậy luôn đứng ở cột riêng ngoài cùng, đi kèm nhãn phụ _"Chỉ số bổ trợ độ tin cậy dữ liệu"_, không bao giờ thay thế 4 cột rời (`OSA`, `Độ phủ`, `Ca bỏ sót/tuần`, `Tỷ lệ bác bỏ`) `(Register)`.
- **Ngưỡng mẫu tối thiểu:** **Bỏ con số 30 ô/tuần** do `(Tài liệu phụ: UX-Chain-Manager.md)` tự đặt vì quá nặng cho 3 cửa hàng demo và không có trong `(Register)`. Đề xuất đặt ngưỡng cấu hình được: **mặc định 10 ô trong cửa sổ 4 tuần** cho bản demo (và 20–30 ô/4 tuần khi vận hành chuỗi thật). Chưa đủ ngưỡng thì hiện `—` kèm tooltip _"Cần tối thiểu X ô chấm"_.

- **Lý do:** 30 ô/tuần đòi hỏi chấm 90 ô cho 3 cửa hàng trước khi thấy điểm, làm chết trải nghiệm demo.
- **Rủi ro:** Ngưỡng 10 ô có biên độ nhiễu cao hơn 30 ô — giảm thiểu bằng việc hiển thị cỡ mẫu ngay cạnh điểm (ví dụ: `84 (n=15 ô)`).

**7) Ẩn danh tới mức nào? Ẩn với ai và không ẩn với ai?**

- **Đề xuất `(Đề xuất)`:**
- **Trong lúc chấm (với Người chấm ở Pha 2, và tùy chọn bật ở Pha 1):** Ẩn **tên cửa hàng**, **mã cửa hàng**, **tên/vị trí kệ cụ thể**, và **tên người chụp**. Chỉ hiện mã phiên ẩn danh (ví dụ: `Mẫu #CC-042`, `Ô H2-C3`).
- **Sau khi đợt đóng (trên Dashboard tổng hợp):** **Không ẩn với Chain Manager** — HQ phải thấy rõ điểm từng cửa hàng để điều hành. **Vẫn ẩn danh tính người chấm với Store Manager** (cửa hàng chỉ thấy tỷ lệ khớp/lệch tổng hợp của mình, không biết ai chấm).

- **Lý do:** Ngăn chấm nể nang hoặc trả đũa giữa các cửa hàng; sửa lỗi lộ tên cửa hàng trực tiếp trên bảng chấm của `(Code hiện tại)`.
- **Rủi ro:** Nền ảnh kệ có thể vô tình lộ biển hiệu/bố cục quen mắt — chấp nhận được ở mức cửa hàng tiện lợi có thiết kế đồng nhất; ưu tiên cắt khung (crop) sát ô kệ.

**8) Ảnh đối chứng (ground truth): tỉ lệ, ai tạo, có công khai không, lộ thì sao?**

- **Đề xuất `(Đề xuất)`:**
- **Tỉ lệ:** **15%–20%** số ô trong mỗi đợt (ví dụ 2 ô đối chứng trong lô 12 ô). Chỉ bật ở **Pha 2** (khi giao cho người khác chấm); **cắt khỏi MVP Pha 1** vì Chain Manager tự chấm không cần tự kiểm tra mình.
- **Ai tạo:** System Admin hoặc Chain Manager chọn từ kho ảnh mẫu đã xác minh đáp án cố định (bao gồm cả ảnh đúng và ảnh cố tình gắn sai `aiState`).
- **Công khai quy chế, bí mật vị trí:** **Công khai** với người chấm rằng _"hệ thống có trộn ảnh đối chứng định kỳ"_ để răn đe chấm ẩu, nhưng **giấu kín** ảnh nào là đối chứng.
- **Nếu người chấm phát hiện:** Không sao nếu họ chỉ biết cơ chế tồn tại (càng làm tăng sự cẩn thận). Nếu họ nhớ thuộc ảnh mẫu cũ $\rightarrow$ xoay kho ảnh đối chứng mỗi tháng và dùng ảnh thật đã được HQ duyệt từ kỳ trước.

- **Lý do:** Không có ground truth thì tỷ lệ khớp chỉ đo tần suất bấm nút `(Phần E)`.
- **Rủi ro:** Tốn công chuẩn bị kho ảnh chuẩn — giữ kho nhỏ 15–20 ảnh là đủ cho vận hành ban đầu.

**9) Có chặn chấm hai chiều không, bằng cách nào?**

- **Đề xuất `(Đề xuất)`:** **Có chặn ở Pha 2.** Dùng **vòng tròn có hướng ngẫu nhiên theo kỳ** (ví dụ kỳ 1: $A \rightarrow B \rightarrow C \rightarrow A$; kỳ 2: $A \rightarrow C \rightarrow B \rightarrow A$). Cấm tuyệt đối hai điều: (1) tự chấm cửa hàng mình, (2) cặp $(A, B)$ chấm chéo lẫn nhau trong cùng một kỳ.
- **Lý do:** Ngăn thông đồng "tôi chấm đẹp cho bạn, bạn chấm đẹp cho tôi" `(Phần E)`.
- **Rủi ro:** Với chỉ 2 cửa hàng thì không thể tạo vòng 1 chiều (tối thiểu cần 3 cửa hàng — vừa khít 3 cửa hàng demo).

**10) Kết quả chấm có quay lại đánh giá cá nhân không?**

- **Đề xuất `(Đề xuất)`:** **KHÔNG đánh giá cá nhân Store Staff hay Store Manager.** Kết quả chấm chéo chỉ phục vụ 2 mục đích: (1) đo độ tin cậy dữ liệu cấp **cửa hàng** (`Store Trust Score`), (2) làm dữ liệu cải thiện độ chính xác mô hình **AI/CV**.
- **Lý do:** Thứ được chấm là _máy đọc ảnh đúng hay sai_, không phải thái độ cá nhân `(Phần E)`. Nếu gắn vào KPI phạt cá nhân sẽ kích thích đối phó và phá vỡ tâm lý hợp tác.
- **Rủi ro:** Cửa hàng vẫn có thể lo ngại bị trừ thưởng tập thể khi Điểm tin cậy thấp — cần truyền thông rõ Điểm tin cậy chỉ kích hoạt kiểm tra hỗ trợ/spot audit, không tự động trừ lương.

**11) Ai được tạo đợt: Chain Manager bấm tay hay hệ thống tự động?**

- **Đề xuất `(Đề xuất)`:** **Chain Manager bấm tay tạo đợt cho MVP** (nút _"Tạo đợt chấm tuần này"_ / _"Lấy mẫu ngẫu nhiên"_), kèm cấu hình lịch tự động sinh đợt mỗi tuần ở Pha 2 (phù hợp `scheduled jobs` trong `(Register)`).
- **Lý do:** Bấm tay dễ trình diễn trực tiếp trước hội đồng demo và tránh phải dựng cron job phức tạp khi chưa có backend hoàn chỉnh `(Code hiện tại)`.
- **Rủi ro:** Chain Manager quên bấm tạo đợt trong tuần — giảm thiểu bằng nhãn cảnh báo _"Tuần này chưa có đợt chấm chéo"_ trên màn hình Chất lượng.

**12) Chấm lại / sửa kết quả chấm: có được không, trong bao lâu, ai sửa?**

- **Đề xuất `(Đề xuất)`:**
- **Trong khi đợt đang mở (`in_progress`):** Người chấm được sửa tự do giữa **Khớp / Lệch** trước khi bấm _"Gửi & Đóng đợt"_ (sửa lỗi nút 1 chiều vĩnh viễn của `(Code hiện tại)`).
- **Sau khi đợt đã đóng (`completed`):** Khóa kết quả đối với người chấm. Chỉ **Chain Manager** được phép mở lại hoặc điều chỉnh kết quả trong vòng **24 giờ** kèm lý do bắt buộc (ghi vào audit log).

- **Lý do:** Tránh bấm nhầm không cứu được như bản mock hiện tại, đồng thời bảo toàn tính toàn vẹn kiểm toán sau khi đã tính điểm.
- **Rủi ro:** Chain Manager sửa tay làm sai lệch lịch sử nếu lạm dụng — giảm thiểu bằng việc ghi log bắt buộc (người sửa, giá trị cũ/mới, thời gian, lý do).

**13) Quyền xem ảnh: theo đợt hay theo cửa hàng? Đợt đóng thì quyền mất?**

- **Đề xuất `(Đề xuất)`:** **Theo đợt chấm (batch-scoped)** đối với người chấm ngoài cửa hàng (Pha 2). Khi đợt chuyển sang `completed` hoặc `expired`, quyền xem ảnh của người chấm lập tức hết hiệu lực. Riêng **Chain Manager** vẫn có quyền xem ảnh mọi cửa hàng theo đúng NFR của `(Register)`.
- **Lý do:** Đây là chìa khóa pháp lý/kỹ thuật để tháo gỡ mâu thuẫn Ràng buộc 2 trong `(Register)` mà không mở toang quyền xem toàn bộ ảnh của cửa hàng khác.
- **Rủi ro:** Người chấm muốn đối chiếu lại lỗi cũ sau khi đóng đợt sẽ không xem được ảnh gốc — chấp nhận được vì trách nhiệm của họ kết thúc khi nộp kết quả.

**14) Nếu không có ai chấm (không nhận đợt / quá hạn), hệ thống ghi nhận thế nào?**

- **Đề xuất `(Đề xuất)`:**
- Hệ thống đổi trạng thái đợt sang **`expired` (Quá hạn / Chưa hoàn tất)** và ghi log.
- **Điểm tin cậy:** Nếu còn đủ số ô hợp lệ trong cửa sổ 4 tuần gần nhất thì giữ nguyên điểm theo cửa sổ trượt kèm nhãn _"Chưa có đợt chấm mới tuần này"_; nếu không đủ ngưỡng mẫu tối thiểu thì hiện **`—`**.
- **KHÔNG tính là "ca bỏ lỡ" (`missed round`) của cửa hàng.**

- **Lý do:** Ca bỏ lỡ thuộc lỗi chụp ảnh của cửa hàng `(Register)`. Việc người chấm (HQ hoặc cửa hàng khác) không chấm là lỗi vận hành hậu kiểm, tuyệt đối không được đổ tội lên cửa hàng bị chấm.
- **Rủi ro:** Nếu đợt bị bỏ quên nhiều tuần liên tiếp, Điểm tin cậy sẽ bị cũ (stale) — khắc phục bằng cảnh báo quá hạn trên thanh tiêu đề của Chain Manager.

### 5. Đặc tả màn hình tối thiểu theo vai `(Đề xuất)`

**A. Vai Chain Manager — Màn hình Kiểm soát chất lượng (`C5`, nâng cấp từ `quality-page.tsx`)**

- **Nửa trên — Giám sát bác bỏ cảnh báo `(Code hiện tại)`:** Giữ bảng tỷ lệ bác bỏ theo cửa hàng, nối dữ liệu thật từ hành vi Dismiss của Store Manager (thay vì seed tĩnh). Thêm nút tắt _"Đưa vào mẫu chấm"_ cho cửa hàng vượt ngưỡng.
- **Nửa dưới — Quản lý & Chấm chéo:**
- **Thanh điều khiển đợt:** Nút _"Tạo đợt chấm ngẫu nhiên"_ (chọn số mẫu, ưu tiên ảnh bị bác), bộ đếm tiến độ (`7/12 ô`), hạn chót đợt, nút bật/tắt chế độ ẩn danh cửa hàng khi chấm.
- **Khu vực chấm chi tiết (mở khi bấm vào một dòng mẫu):** Ảnh kệ có khung vị trí ô + ảnh crop ô + thông tin SKU mẫu + **nhãn kết luận AI (`aiState`)** + cặp nút chuyển đổi **Khớp / Lệch** (sửa được trước khi gửi) + ô chọn lý do lệch.
- **Nút _"Gửi kết quả đợt"_:** Chỉ bật khi chấm đủ số ô bắt buộc; khi bấm sẽ khóa đợt, tính lại Điểm tin cậy và hiện toast xác nhận.

- **Màn hình So sánh chuỗi (`ComparePage`, giữ cấu trúc `compare-page.tsx`):**
- Giữ nguyên 6 cột rời; cột **Điểm tin cậy** hiện số (hoặc `—` nếu chưa đủ mẫu) kèm cỡ mẫu `(n=...)`.
- Bấm vào ô Điểm tin cậy mở **Ngăn kéo phân rã (`TrustBreakdownDrawer`)** gồm 3 thành phần, trọng số, và liên kết sang đợt chấm gần nhất.

**B. Vai Người chấm ngoài cửa hàng (Store Manager — Pha 2, chưa cần làm ở MVP)**

- **Mục menu _"Hậu kiểm chéo"_:** Chỉ hiện khi có đợt đang gán (`assigned / in_progress`), tự ẩn danh sách ảnh sau khi đợt đóng.
- **Giao diện chấm tối giản:** Giống khu vực chấm chi tiết của Chain Manager nhưng **ẩn hoàn toàn** tên cửa hàng, mã kệ và lịch sử của cửa hàng đó.

**C. Vai Store Manager (Cửa hàng bị chấm)**

- **Không cần màn hình chấm riêng ở Pha 1.** Chỉ bổ sung 1 thẻ nhỏ trên Dashboard cửa hàng (hoặc bỏ qua ở MVP) hiển thị _Điểm tin cậy_ và _tỷ lệ khớp tổng hợp_ ở chế độ chỉ đọc, **không** hiển thị tên người chấm hay ảnh của cửa hàng khác.

### 6. Thực thể dữ liệu cần thêm/sửa so với `CrossCheckPhotoSchema` hiện tại `(Đề xuất)`

`CrossCheckPhotoSchema` trong `(Code hiện tại)` gộp phẳng ảnh và kết luận mà thiếu hoàn toàn khái niệm đợt chấm, người chấm và trạng thái. Cần tách thành **2 thực thể** (không viết code):

| Thực thể                                                | Trường cần có                                                                                                                                                                                                                                                 | Nguồn / Thay đổi so với hiện tại                                                                     |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **`CrossCheckBatch`** _(Mới — quản lý đợt chấm)_        | `id`, `periodLabel` (VD: `2026-W50`), `createdBy` (ID Chain Manager), `assigneeId` (ID người chấm), `status` (`open` / `in_progress` / `completed` / `expired`), `createdAt`, `deadlineAt`, `completedAt`, `isAnonymous` (bool), `totalItems`, `scoredItems`. | **Thêm mới hoàn toàn.** Giải quyết thiếu sót _"không có thực thể đợt chấm"_ trong `(Code hiện tại)`. |
| **`CrossCheckItem`** _(Sửa từ `CrossCheckPhotoSchema`)_ | **Giữ & sửa:** `id`, `batchId` (FK), `captureId` (FK tới ảnh chụp), `storeId` (ẩn trên UI khi chấm), `slotCode`, `skuCode`, `skuName`, `aiState` (**bắt buộc hiển thị**), `thumbPattern` / `cropImageUrl`.<br>                                                |

<br>**Thêm mới:** `verdict` (`pending` / `match` / `mismatch` — cho phép đổi trước khi đóng đợt), `mismatchReason` (tùy chọn), `isControlItem` (bool — cờ ảnh đối chứng cho Pha 2), `expectedVerdict` (chỉ dùng cho ảnh đối chứng), `scoredAt`, `overrideLog` (lịch sử sửa sau khi đóng). | **Sửa từ `CrossCheckPhotoSchema` `(Code hiện tại)**` và khớp quan hệ `Capture 1–N CrossCheck`, `User 1–N CrossCheck` trong `(Tài liệu phụ: UseCase-Flow-Entity.md)`. |
| **`StoreTrustSnapshot`** _(Tính toán động / cache theo kỳ)_ | `storeId`, `periodLabel`, `matchRate`, `dismissalRate`, `missedRoundRate`, `sampleSize` (số ô đã chấm trong cửa sổ 4 tuần), `trustScore` (số `0–100` hoặc `null` nếu `sampleSize < minSample`). | **Thay thế** 3 con số `92, 84, 61` gõ cứng trong seed `(Code hiện tại)`. |

### 7. Công thức Điểm tin cậy & Ví dụ số cho 3 cửa hàng demo `(Đề xuất)`

`(Register)` chỉ quy định độ lệch chấm chéo đi vào điểm tin cậy, không quy định công thức. Công thức dưới đây hiện thực hóa mô hình 3 thành phần từ `(Tài liệu phụ: UseCase-Flow-Entity.md, UX-Chain-Manager.md)` với trọng số chấm chéo lớn nhất `(Đề xuất)`:

$$\text{Trust Score} = 0.50 \times M + 0.30 \times (100 - D) + 0.20 \times (100 - R)$$

Trong đó (tính trên cửa sổ trượt 4 tuần gần nhất, chỉ tính khi số ô chấm $n \ge 10$ ở bản demo):

- **$M$ (Match Rate, %):** Tỷ lệ ô chấm chéo **Khớp** với kết luận AI trên tổng số ô chấm hợp lệ (không tính ảnh đối chứng; ô mờ thật được AI gắn `unreadable` và người chấm xác nhận đúng vẫn tính là **Khớp**).
- **$D$ (Dismissal Rate, %):** Tỷ lệ cảnh báo bị Store Manager bác bỏ trên tổng cảnh báo phát sinh.
- **$R$ (Missed Round Rate, %):** Tỷ lệ ca chụp bị bỏ lỡ trên tổng ca chụp theo lịch + đột xuất.

**Kiểm chứng khớp 3 con số seed demo hiện tại (`92 / 84 / 61`):**

| Cửa hàng demo  | Tỷ lệ khớp $M$ (50%) | Tỷ lệ bác bỏ $D$ (30% cho $100-D$) | Tỷ lệ ca bỏ lỡ $R$ (20% cho $100-R$) | Phép tính chi tiết                                 | Trust Score | Ngưỡng màu            |
| -------------- | -------------------- | ---------------------------------- | ------------------------------------ | -------------------------------------------------- | ----------- | --------------------- |
| **Cửa hàng A** | 90% (27/30 ô)        | 6%                                 | 6% (1/16 ca)                         | $0.5(90) + 0.3(94) + 0.2(94) = 45.0 + 28.2 + 18.8$ | **92**      | Xanh ($\ge 80$)       |
| **Cửa hàng B** | 80% (24/30 ô)        | 12%                                | 12% (2/16 ca)                        | $0.5(80) + 0.3(88) + 0.2(88) = 40.0 + 26.4 + 17.6$ | **84**      | Xanh ($\ge 80$)       |
| **Cửa hàng C** | 50% (15/30 ô)        | 30%                                | 25% (4/16 ca)                        | $0.5(50) + 0.3(70) + 0.2(75) = 25.0 + 21.0 + 15.0$ | **61**      | Vàng ($60\text{–}79$) |

### 8. Danh sách quyết định CẦN NHÓM CHỐT `(Đề xuất)`

| #   | Quyết định cần chốt                       | Lựa chọn 1                                                                                | Lựa chọn 2                                                                     | Khuyến nghị BA                                                                                        |
| --- | ----------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| 1   | **Ai chấm trong bản demo?**               | Chỉ Chain Manager (HQ) tự chấm.                                                           | Thêm màn hình chấm chéo cho Store Manager cửa hàng khác.                       | **Lựa chọn 1.** Khớp 100% NFR của `(Register)`, tiết kiệm thời gian code.                             |
| 2   | **Ngưỡng tối thiểu tính Điểm tin cậy**    | Giữ `>= 30 ô` theo `(Tài liệu phụ)`.                                                      | Hạ xuống `>= 10 ô` (cấu hình được) cho bản demo 3 cửa hàng.                    | **Lựa chọn 2.** Dễ demo luồng từ `—` nhảy sang điểm thật ngay trước hội đồng.                         |
| 3   | **Thành phần của Điểm tin cậy**           | Công thức 3 thành phần (`50/30/20`) theo `(Tài liệu phụ)`.                                | Chỉ dùng duy nhất tỷ lệ khớp chấm chéo ($M$) để tách tuyệt đối khỏi Dashboard. | **Lựa chọn 1** (nhưng phải có Drawer phân rã 3 thành phần và giải trình ranh giới rõ trước hội đồng). |
| 4   | **Ẩn danh khi chấm ở Pha 1**              | Ẩn tên cửa hàng ngay cả khi Chain Manager tự chấm (hiện lại sau khi nộp).                 | Chỉ ẩn khi giao cho Store Manager khác ở Pha 2.                                | **Lựa chọn 1.** Chỉ tốn 1 cờ hiển thị UI nhưng ghi điểm lớn về tính khách quan khi bảo vệ.            |
| 5   | **Nối dữ liệu Dismiss thật giữa các màn** | Nối state giữa Store Manager (bác cảnh báo) sang Chain Manager (tỷ lệ bác + Trust Score). | Giữ seed tĩnh ở Chain Manager.                                                 | **Lựa chọn 1.** Bắt buộc để chứng minh hệ thống chạy liên thông đầu–cuối trong demo.                  |

### 9. Rủi ro còn lại & Điều phải nói rõ với hội đồng khi bảo vệ `(Đề xuất)`

- **Chủ động chỉ ra mâu thuẫn trong đề bài gốc `(Register)`:** Trình bày thẳng thắn với hội đồng rằng mục Functional Requirements cho phép nhân viên cửa hàng khác chấm chéo, nhưng mục NFR khóa quyền xem ảnh trong nội bộ cửa hàng và Chain Manager. Nhóm chọn giải pháp **Chain Manager chấm cho MVP** để tôn trọng tuyệt đối NFR, đồng thời đã thiết kế sẵn mô hình **quyền tạm theo đợt + ẩn danh** nếu mở rộng sang chấm chéo liên cửa hàng.
- **Giải trình ranh giới Điểm tin cậy vs. quy định tách chỉ số Dashboard:** Nhấn mạnh `Store Trust Score` là **chỉ số bổ trợ về độ tin cậy dữ liệu** (đứng riêng cạnh 4 cột gốc), không gộp vào OSA và không phạt các ô `unreadable` trung thực.
- **Thừa nhận giới hạn chống gian lận theo đúng `Out of scope` `(Register)`:** Chấm chéo trên ảnh giúp phát hiện AI đọc sai hoặc quản lý bác cảnh báo vô lý, nhưng **không thể chứng minh cửa hàng không bày hàng giả chỉ để chụp ảnh rồi cất đi** — vì kiểm tra thực địa bởi người ngoài nằm ngoài phạm vi đề tài.
- **Rủi ro dữ liệu demo mỏng:** Với 3 cửa hàng giả lập/seed, điểm tin cậy chỉ mang tính minh họa cơ chế hoạt động; trọng số `50/30/20` và ngưỡng mẫu tối thiểu đều được đặt là tham số cấu hình để doanh nghiệp tinh chỉnh khi triển khai thật.

### 10. Biên giới MVP — Những gì CÓ THỂ cắt bớt để kịp demo 14 tuần `(Đề xuất)`

- **Phải làm cho MVP (bám sát Task Package 4 trong `dky2.docx`):**
- Nút _"Tạo đợt chấm ngẫu nhiên"_ trên màn hình Chain Manager (ưu tiên rút ảnh có cảnh báo bị bác).
- Hiển thị đầy đủ `aiState` + ảnh/mô phỏng ô + tên SKU + cặp nút **Khớp / Lệch** sửa được trước khi gửi + bộ đếm tiến độ.
- Ẩn tên cửa hàng trong lúc chấm; hiện lại sau khi bấm _"Gửi kết quả"_.
- Hàm tính **Điểm tin cậy thật** (thay cho 3 số cứng `92/84/61`), tự cập nhật sau khi gửi kết quả chấm và nối với hành vi bác cảnh báo thật từ màn Store Manager.
- Ngưỡng mẫu tối thiểu (`>= 10 ô`, hiện `—` khi chưa đủ) và `TrustBreakdownDrawer` giải thích 3 thành phần.

- **Có thể cắt khỏi MVP (để ở phần Hướng phát triển / Pha 2):**
- Màn hình chấm chéo riêng cho Store Manager / Store Staff cửa hàng khác và cơ chế token quyền tạm theo đợt.
- Thuật toán ghép vòng 1 chiều liên cửa hàng.
- Kho ảnh đối chứng (`isControlItem`) và quy trình chấm điểm độ tin cậy của chính người chấm.
- Lịch tự động tạo đợt (cron job) và luồng nhắc hạn qua hệ thống thông báo bên ngoài.
- Quy trình mở lại/sửa kết quả chấm sau khi đã đóng đợt (audit log chỉnh sửa 24h).
