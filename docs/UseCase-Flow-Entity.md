# RetailEye — Use Case theo Flow & Entity

Mục đích: xem 28 use case không phải như một danh sách phẳng, mà như các thao tác trên **15 đối tượng** đi qua **5 luồng** nghiệp vụ.

Nguồn: `docs/UseCase-List.md` (28 UC) + `docs/dky2.docx` + `docs/Circle K Open Case Planogram  PDF  Cuisine  Foods.pdf` (mẫu planogram thật).

---

## 0. AI làm gì, không làm gì

Một dòng: **AI không giúp việc châm hàng. AI thay việc ghi chép.**

Nhân viên vẫn dùng mắt để thấy thiếu, tay để châm. AI không chen vào chỗ đó. AI làm việc khác: **biến tấm ảnh thành dữ liệu đọc được**.

### Một lần chụp, AI trả về cái gì

Ảnh kệ → một bảng như thế này:

| Ô           | SKU kỳ vọng | Kết quả                          |
| ----------- | ----------- | -------------------------------- |
| Hàng 1, ô 1 | Sting 330ml | `stocked`                        |
| Hàng 1, ô 2 | Sting 330ml | `empty`                          |
| Hàng 2, ô 1 | Number 1    | `wrong_product` (đang là Revive) |
| Hàng 3, ô 2 | —           | `not_checked` (bị tay che)       |

Đó là toàn bộ giá trị. Không có AI, thứ có được là **một tấm ảnh trong Zalo** — không đếm được, không so sánh được, không tổng hợp được. Có AI, thứ có được là **một dòng dữ liệu**.

`low_stock` không có trong bảng trên vì **nó không suy ra từ ảnh**: một tấm ảnh mặt trước không thấy chiều sâu. Nó cần dữ liệu bán hàng (`Max_Shelf − Sold_Since_Last_Fill`) — xem ghi chú ở §6. Prototype seed sẵn vài ô để demo đủ 5 trạng thái của register.

### Có AI và không có AI khác nhau ở đâu

| Việc                            | Không có AI (hiện tại)      | Có AI                         |
| ------------------------------- | --------------------------- | ----------------------------- |
| Nhân viên chụp ảnh kệ           | gửi Zalo, không ai tổng hợp | ảnh thành bảng ô              |
| Quản lý biết kệ nào trống       | phải đi xem hoặc hỏi        | mở dashboard thấy ngay        |
| HQ so sánh 3 cửa hàng           | không có số nào để so       | so được, vì cùng một cách đếm |
| Biết SKU nào thiếu nhiều nhất   | không ai đếm                | xếp hạng tự động              |
| Chứng minh nhân viên đã châm    | ảnh rời rạc, phải lục       | ảnh sau chụp → task tự đóng   |
| Biết kệ nào hay hết lúc mấy giờ | không ai nhớ                | heatmap                       |

Điểm cốt lõi: **con người không đếm nổi 40 ô × 3 ca × 7 ngày.** AI đếm được, và đếm giống nhau ở mọi cửa hàng — đó là thứ tạo ra số liệu so sánh được.

### Cái bẫy: chỉ chụp sau khi châm

Nếu nhân viên **chỉ chụp sau khi châm** (đúng như Ministop đang làm), thì ảnh nào cũng đẹp, AI sẽ báo `stocked` hết — và dữ liệu vô nghĩa. Đây là lý do register có **ca kiểm tra định kỳ** và **spot audit**: hai thứ đó chụp **trạng thái thật**, không phải chụp thành quả.

Nói cách khác:

- Ảnh chụp tự do sau khi châm = **bằng chứng đã làm việc**.
- Ảnh chụp theo ca / đột xuất = **mẫu đo trạng thái thật**.

Cả hai đều đưa qua AI, nhưng chỉ loại thứ hai mới làm con số OSA có nghĩa.

### AI nhận sai thì sao

AI trả kèm `confidence`, và **chỉ một nhánh đi qua Manager**:

- **Confidence cao** → alert tự sinh task, **Manager không duyệt**. Đường nhanh: nhân viên thấy task là châm.
- **Confidence thấp** → alert vào hàng đợi Manager: **Confirm** thì sinh task, **Dismiss kèm lý do** thì ô thành `not_checked`.

Nhờ vậy AI sai kiểu gì cũng có lưới:

- Sai mà **không chắc** → người duyệt ngay.
- Sai mà **chắc** → after-photo không đạt (châm rồi mà AI vẫn báo trống thì task không đóng được), và cross-check ngẫu nhiên của HQ (`CM-08`) bắt được.

---

## 1. Entity — hệ thống có những đối tượng gì

| Entity             | Ý nghĩa                                                                                    | Trạng thái                                                | Ai tạo                 | Ai đọc                        |
| ------------------ | ------------------------------------------------------------------------------------------ | --------------------------------------------------------- | ---------------------- | ----------------------------- |
| `Store`            | Cửa hàng trong chuỗi, chứa nhiều kệ                                                        | —                                                         | SA-03                  | tất cả                        |
| `User`             | Nhân viên / quản lý / HQ / admin, gắn với 1 cửa hàng                                       | —                                                         | SA-03                  | —                             |
| `Shelf`            | Kệ vật lý, có nhãn QR + 4 corner marker                                                    | —                                                         | SA-01                  | SS-01, CM-05                  |
| `PlanogramVersion` | Phiên bản sơ đồ kệ, publish 1 lần là bất biến                                              | `draft → published`                                       | SM-08                  | SS-03, SM-05                  |
| `Cell`             | Một ô trên sơ đồ: SKU kỳ vọng + số facing (V×H×D)                                          | —                                                         | SM-08                  | SS-03                         |
| `SKU`              | Mã hàng                                                                                    | —                                                         | SA-02                  | SS-03 (matching)              |
| `ReferencePhoto`   | Ảnh mẫu của SKU, entity con của `SKU`                                                      | —                                                         | SA-02                  | SS-03                         |
| `AuditRound`       | Ca kiểm tra một kệ, có hạn; định kỳ hoặc đột xuất                                          | `scheduled → captured \| missed`                          | SM-09, CM-06           | SS-01, SM-04                  |
| `Capture`          | Ảnh một lần chụp + timestamp máy chủ                                                       | `taken → analyzed`                                        | SS-02                  | SS-03, CM-05, CM-08           |
| `CellObservation`  | Kết quả 1 ô: `stocked / low_stock / empty / wrong_product / not_checked` + confidence      | bất biến                                                  | hệ thống (CV)          | SS-03, SM-05                  |
| `Alert`            | Cảnh báo từ ô lỗi, cần phân xử                                                             | `pending_review / auto_confirmed / confirmed / dismissed` | hệ thống               | SS-04, SM-05                  |
| `Task`             | Việc châm/xếp lại, gắn ô cụ thể. **Là dấu trang theo dõi, không phải giấy phép hành động** | `open → closed`                                           | SS-03 (tự động), SM-06 | SS-06, SM-06                  |
| `PurchaseNeed`     | Nhu cầu nhập hàng khi kho sau hết                                                          | `recorded`                                                | SM-07                  | _(không UC nào đọc — xem §7)_ |
| `CrossCheck`       | Ảnh bị chấm chéo bởi người ngoài cửa hàng                                                  | `pending → scored`                                        | hệ thống               | CM-08                         |
| `AuditLog`         | Vết thao tác: ai làm gì, lúc nào, trên đối tượng nào                                       | bất biến                                                  | hệ thống               | SA-04                         |

### Quan hệ giữa các entity

| Quan hệ                            | Ý nghĩa                                                   |
| ---------------------------------- | --------------------------------------------------------- |
| `Store` 1 — N `Shelf`              | Một cửa hàng có nhiều kệ                                  |
| `Store` 1 — N `User`               | Nhân sự thuộc một cửa hàng                                |
| `Shelf` 1 — N `PlanogramVersion`   | Mỗi kệ có nhiều phiên bản sơ đồ theo thời gian            |
| `PlanogramVersion` 1 — N `Cell`    | Một version chia thành nhiều ô                            |
| `SKU` 1 — N `Cell`                 | Một SKU được gán vào nhiều ô (mỗi ô đúng 1 SKU kỳ vọng)   |
| `SKU` 1 — N `ReferencePhoto`       | Một SKU có nhiều ảnh mẫu                                  |
| `Shelf` 1 — N `AuditRound`         | Mỗi kệ có nhiều ca kiểm tra                               |
| `User` 1 — N `AuditRound`          | Mỗi ca giao cho một nhân viên                             |
| `AuditRound` 1 — N `Capture`       | Một ca có thể chụp nhiều lần (chụp lại khi ảnh không đạt) |
| `Capture` 1 — N `CellObservation`  | Một ảnh sinh ra kết quả cho từng ô                        |
| `Cell` 1 — N `CellObservation`     | Một ô được quan sát nhiều lần qua thời gian               |
| `CellObservation` 0..1 — 1 `Alert` | Chỉ ô lỗi vượt ngưỡng mới sinh cảnh báo                   |
| `Alert` 0..1 — 1 `Task`            | Chỉ cảnh báo đã xác nhận mới sinh tác vụ                  |
| `Task` 0..1 — 1 `Capture`          | Tác vụ có đúng một ảnh nghiệm thu                         |
| `Task` 0..1 — 1 `PurchaseNeed`     | Tác vụ có thể sinh một nhu cầu nhập hàng                  |
| `Capture` 1 — N `CrossCheck`       | Ảnh có thể bị chấm chéo nhiều lần                         |
| `User` 1 — N `CrossCheck`          | Người chấm chéo                                           |
| `User` 1 — N `AuditLog`            | Mỗi hành động của người dùng ghi một dòng log             |

## 2. Nhân viên không chờ AI — nhưng phải nói rõ chỗ lệch register

`dky2.docx` ghi nguyên văn: _"Receive restocking or rearrangement tasks and mark a task done with an after-photo; the task closes only when the after-photo passes analysis."_ Tức là **after-photo gắn với task** (task-bound).

Thực tế khảo sát: nhân viên thấy kệ thiếu → chụp → châm ngay → chụp after-photo. Không ai đợi máy chạy xong.

Hai điều này **không xung đột trên toàn luồng**, chỉ xung đột ở một nhánh:

| Trường hợp        | Có task trước khi nhân viên châm?             | Ai phải chờ?                                                 |
| ----------------- | --------------------------------------------- | ------------------------------------------------------------ |
| Ô confidence cao  | **Có** — task tự sinh ngay khi AI trả kết quả | **Không ai chờ.** Châm ngay, after-photo đóng task           |
| Ô confidence thấp | **Chưa** — alert đang chờ Manager duyệt       | Nhân viên **không chờ quyền hành động**; chỉ **bản ghi** chờ |
| Ô không đọc được  | Không bao giờ có task                         | Không ai chờ                                                 |

**Cái chờ là bản ghi, không phải quyền.** Với ô confidence thấp, nhân viên vẫn châm và vẫn chụp; ảnh đó lưu thành `Capture` + `CellObservation`. Khi Manager Confirm sinh task, hệ thống gắn task vào ảnh đã có sẵn và đóng ngay nếu ảnh sau đạt chuẩn.

**Đây là chỗ lệch register, phải nêu khi bảo vệ:** register mô tả after-photo được nộp _từ bên trong task_; thiết kế này cho phép ảnh được chụp _trước khi task tồn tại_. Kết quả cuối cùng giống nhau (task chỉ đóng khi ảnh đạt), nhưng đường đi khác. Muốn bám register tuyệt đối thì phải buộc nhân viên chờ Manager duyệt — và đó chính là điều thực tế không chấp nhận.

Hệ quả cho thiết kế:

- `Task` là **dấu trang theo dõi**, không phải **giấy phép**. Nó tồn tại để Manager biết ô nào còn dở và đã dở bao lâu.
- Không có màn hình "chờ giao việc". Manager giao việc chỉ dùng khi cần điều phối người, không phải bước bắt buộc.

## 3. Vòng đời Alert → Task

| Từ               | Điều kiện                                  | Đến                      | Ghi chú                                                |
| ---------------- | ------------------------------------------ | ------------------------ | ------------------------------------------------------ |
| _(mới)_          | ô lỗi, confidence ≥ ngưỡng                 | `auto_confirmed`         | Sinh task ngay, song song với việc nhân viên đang châm |
| _(mới)_          | ô lỗi, confidence < ngưỡng                 | `pending_review`         | Manager duyệt song song, không chặn hành động          |
| _(mới)_          | ô không đọc được                           | `not_checked`            | Không sinh task                                        |
| `pending_review` | Manager bấm Confirm                        | `confirmed`              | Sinh task (nếu chưa có)                                |
| `pending_review` | Manager bấm Dismiss + lý do                | `not_checked`            | Không sinh task, lý do được lưu vào `AuditLog`         |
| `auto_confirmed` | —                                          | Task mở                  |                                                        |
| `confirmed`      | —                                          | Task mở                  |                                                        |
| Task mở          | after-photo cho ô đó, AI thấy đã `stocked` | Task đóng                | Không ai duyệt, AI chấm                                |
| Task mở          | after-photo chưa đạt                       | Task mở lại              | Bắt làm lại                                            |
| Task mở          | bấm báo hết kho sau                        | Task mở + `PurchaseNeed` | Chuyển cấp lên Manager                                 |

Ba điểm cần nhớ:

- **`not_checked` là trạng thái cuối, không phải trạng thái lỗi.** Nó có 3 nguồn: ảnh không đọc được, alert bị dismiss, ca bị bỏ lỡ. Cả 3 đều không tạo task và không bao giờ được tính là `stocked`.
- **Task có 2 nguồn**: tự động (alert tin cậy cao) và thủ công (Manager giao khi cần điều phối).
- **Task tự đóng bằng AI**, không ai duyệt. Chữ "nghiệm thu" trong UC list là cách nói, không phải một bước có người.

## 4. Năm luồng nghiệp vụ

**F1 — Thu thập bằng chứng**

1. `SS-01` Nhân viên mở danh sách ca được giao (hoặc bấm chụp tự do khi đi vòng).
2. `SS-02` Quét QR kệ → mở camera live → chụp, ảnh được đóng timestamp máy chủ.
3. `SS-03` Hệ thống trả kết quả từng ô **trong lúc nhân viên đã bắt đầu châm hàng**.

Entity: `AuditRound` → `Capture` → `CellObservation` → `Alert`.

**F2 — Phân xử cảnh báo (song song, không chặn)**

1. Nhân viên châm hàng ngay khi thấy thiếu — không đợi AI, không đợi task.
2. Alert tin cậy cao tự sinh task.
3. Alert tin cậy thấp vào hàng đợi Manager: `SM-05` Confirm hoặc Dismiss.
4. Manager giao việc khi cần điều phối nhân sự: `SM-06`.

Entity: `Alert` → `Task` (hoặc `not_checked` nếu Dismiss).

**F3 — Đóng vòng châm hàng**

1. `SS-06` Nhân viên chụp after-photo cho ô vừa châm; AI chấm và tự đóng task đang mở của ô đó.
2. `SS-07` Nếu kho sau cũng hết, bấm báo để chuyển cấp.
3. `SM-07` Manager ghi nhận nhu cầu nhập hàng.

Entity: `Task` → `Capture` (after-photo) → `PurchaseNeed`.

**F4 — Cấu hình** (thứ tự tạo dữ liệu)

1. `SA-03` Tạo **cửa hàng** và tài khoản người dùng thuộc cửa hàng.
2. `SA-01` Đăng ký kệ thuộc cửa hàng đó + QR + corner marker.
3. `SA-02` Danh mục SKU + ảnh mẫu.
4. `SM-08` Tạo planogram cho kệ (xem ghi chú bên dưới).
5. `SM-09` Lịch kiểm tra và phân công.
6. `SA-04` Ngưỡng phân loại và audit log.

Entity: `Store` → `Shelf` → `SKU` → `PlanogramVersion` → `Cell` → `AuditRound` → `User`.

_Ghi chú về `SM-08`:_ prototype giữ editor đơn giản (chia ô, chọn SKU, nhập số facing). Thực tế cấp trên gửi **file PDF planogram**, không phải để cửa hàng tự vẽ — xem `docs/Circle K Open Case Planogram  PDF  Cuisine  Foods.pdf`. File đó là **một bảng**, và **mỗi dòng chính là một `Cell`**: `Loc` + `Item Code` + `Barcode` + `Product Name` + `Subcategory` + `V. Facing` + `H. Facing` + `D. Facing` + `Total Facing`. Ghi chú trong file định nghĩa: V = số tầng trưng bày, H = số mặt trưng bày, D = số lớp theo chiều sâu, Total = V×H×D.

Hai hệ quả:

- **"Cell-grid" là bảng, không phải lưới vẽ tay.** Một ô = một dòng planogram = một SKU với số facing của nó. Vẽ lưới chỉ là cách hiển thị lại bảng đó, không phải cách nhập liệu.
- **Đó là câu trả lời cho lo ngại đồng bộ planogram.** Hệ thống không tự sinh sơ đồ kệ; nó **nhận bảng từ HQ** rồi dựng `PlanogramVersion` từ bảng đó. Việc đọc PDF thành bảng vẫn chưa giải trong đồ án — ghi rõ là hạn chế, và prototype cho nhập tay đúng theo cấu trúc bảng trên.

**F5 — Giám sát và kiểm toán**

1. `SM-01…04` Manager xem dashboard, heatmap, missed rounds. (Giải thích từng khái niệm ở §6.)
2. `CM-01…04` Chain Manager so sánh chuỗi, xem coverage, đặt chỉ tiêu.
3. `CM-05…08` Drill down, spot audit, dismissal rate, chấm chéo.

Entity: chỉ đọc, trừ `CM-06` (tạo `AuditRound`), `CM-08` (tạo `CrossCheck`).

| Luồng                    | UC tham gia                  | Entity đi qua                                                          |
| ------------------------ | ---------------------------- | ---------------------------------------------------------------------- |
| F1. Thu thập bằng chứng  | SS-01 → SS-02 → SS-03        | `AuditRound` → `Capture` → `CellObservation` → `Alert`                 |
| F2. Phân xử cảnh báo     | SS-03 (auto) / SM-05 → SM-06 | `Alert` → `Task`                                                       |
| F3. Đóng vòng châm hàng  | SS-06 → SS-07 → SM-07        | `Task` → `Capture` → `PurchaseNeed`                                    |
| F4. Cấu hình             | SM-08, SM-09, SA-01…04       | `Store` / `Shelf` / `SKU` / `PlanogramVersion` / `Cell` / `AuditRound` |
| F5. Giám sát & kiểm toán | SM-01…04, CM-01…08           | tất cả (chỉ đọc)                                                       |

## 5. Ma trận UC × Entity

`C` = tạo, `R` = đọc, `U` = cập nhật. Ma trận có 14 cột vì `ReferencePhoto` là entity con của `SKU` (SA-02 quản lý) nên gộp chung.

| UC    | Store | User | Shelf | PlanoVer | Cell | SKU | Round | Capture | Obs | Alert | Task | PurchaseNeed | CrossCheck | Log |
| ----- | ----- | ---- | ----- | -------- | ---- | --- | ----- | ------- | --- | ----- | ---- | ------------ | ---------- | --- |
| SS-01 |       |      |       |          |      |     | R     |         |     |       |      |              |            |     |
| SS-02 |       |      | R     |          |      |     | U     | C       |     |       |      |              |            |     |
| SS-03 |       |      |       | R        | R    | R   |       |         | C   | C     | C    |              |            |     |
| SS-04 |       |      | R     |          |      |     |       |         |     | R     |      |              |            |     |
| SS-05 |       |      | R     |          | R    |     |       | R       | R   | R     |      |              |            |     |
| SS-06 |       |      |       |          | R    |     |       | C       |     | R     | U    |              |            |     |
| SS-07 |       |      |       |          |      | R   |       |         |     |       | U    | C            |            |     |
| SM-01 |       |      | R     |          |      |     | R     |         | R   | R     | R    |              |            |     |
| SM-02 |       |      | R     |          | R    |     |       | R       | R   | R     |      |              |            |     |
| SM-03 |       |      | R     |          |      |     | R     |         | R   | R     | R    |              |            |     |
| SM-04 |       |      |       |          |      |     | R     |         |     |       |      |              |            |     |
| SM-05 |       |      |       | R        | R    |     |       | R       | R   | U     |      |              |            | C   |
| SM-06 |       |      |       |          |      |     |       |         |     | R     | C,U  |              |            | C   |
| SM-07 |       |      |       |          |      | R   |       |         |     |       | R    | C            |            | C   |
| SM-08 | R     |      | R     | C,U      | C,U  | R   |       |         |     |       |      |              |            | C   |
| SM-09 |       | R    | R     |          |      |     | C,U   |         |     |       |      |              |            | C   |
| CM-01 |       |      |       |          |      |     | R     |         | R   |       | R    |              |            |     |
| CM-02 |       |      |       |          |      |     | R     |         | R   | R     |      |              |            |     |
| CM-03 |       |      | R     |          | R    | R   |       |         | R   | R     |      |              |            |     |
| CM-04 |       |      |       |          |      |     |       |         |     |       |      |              |            |     |
| CM-05 | R     |      | R     | R        | R    |     | R     | R       | R   | R     | R    |              |            |     |
| CM-06 |       |      | R     |          |      |     | C     |         |     |       |      |              |            | C   |
| CM-07 |       |      |       |          |      |     |       |         |     | R     |      |              |            |     |
| CM-08 |       |      |       |          |      |     |       | R       | R   |       |      |              | C,U        | C   |
| SA-01 | R     |      | C,U   |          |      |     |       |         |     |       |      |              |            | C   |
| SA-02 |       |      |       |          |      | C,U |       |         |     |       |      |              |            | C   |
| SA-03 | C,U   | C,U  |       |          |      |     |       |         |     |       |      |              |            | C   |
| SA-04 |       |      |       |          |      |     |       |         |     |       |      |              |            | R   |

## 6. Giải thích khái niệm — trên màn hình trông như thế nào

Phần này để đọc trước khi vẽ UI. Mỗi khái niệm: nghĩa là gì → hiện trên màn hình ra sao.

### Nhóm chỉ số đo lường

**OSA rate (On-Shelf Availability)** — tỷ lệ ô kệ có đúng sản phẩm và còn hàng.
Trên UI: một con số phần trăm lớn ở đầu dashboard cửa hàng hoặc chuỗi, ví dụ `OSA 87%`. Bên cạnh luôn có một nhãn nhỏ ghi coverage — vì 87% của 10 ô đọc được khác hoàn toàn 87% của 400 ô.

**Data-coverage (độ phủ dữ liệu)** — trong kỳ, hệ thống thực sự thu được bao nhiêu dữ liệu so với đáng lẽ phải có.
Trên UI: 3 thanh tiến trình nhỏ ngay dưới OSA: `Ca đã chụp 12/15`, `Ô đọc được 380/420`, `Cảnh báo bị bác 6`. Không bao giờ gộp thành một điểm — đó là quy tắc của register.

**Missed round** — ca được giao nhưng không có ảnh nào.
Trên UI: một dòng trong bảng ca, chữ xám/đỏ, trạng thái `Không chụp`. Không tính là `stocked`; tính vào coverage.

**Task response time** — thời gian từ lúc cảnh báo sinh ra đến lúc task đóng.
Trên UI: một cột trong danh sách task, dạng `2g 15p`; và một số trung bình ở dashboard.

**Store Trust Score** — điểm tin cậy của cửa hàng, ghép từ tỷ lệ chấm chéo khớp, tỷ lệ bác cảnh báo, tỷ lệ ca bỏ lỡ.
Trên UI: một con số `0–100` cạnh tên cửa hàng trong dashboard chuỗi, bấm vào xem 3 thành phần.

### Nhóm màn hình vận hành

**Shelf-map overlay** — ảnh kệ đã nắn phẳng, phủ lưới ô màu lên trên.
Trên UI: ảnh kệ là nền, mỗi ô một khung màu: xanh `stocked`, vàng `low_stock`, đỏ `empty`, cyan `wrong_product`, xám `not_checked`. Bấm một ô để xem SKU kỳ vọng và ảnh gốc.

**Stock-out heatmap** — bảng hai chiều: trục dọc là vùng kệ, trục ngang là khung giờ trong ngày; ô càng đậm = càng nhiều lần hết hàng.
Trên UI: một lưới màu 6 dòng × 8 cột. Dùng để trả lời "kệ nào hay hết vào lúc nào" → đổi giờ đi châm.

**Low-confidence review** — hàng đợi cảnh báo mà AI không chắc.
Trên UI: danh sách bên trái, chọn một dòng thì bên phải hiện ảnh + overlay; dưới ảnh có 2 nút `Xác nhận` / `Bác bỏ (kèm lý do)`. Đây chính là màn "chi tiết cảnh báo" — danh sách và chi tiết nằm cùng một màn.

**Drill down** — đi từ tổng quan xuống chi tiết theo đường: chuỗi → cửa hàng → kệ → ảnh.
Trên UI: bấm vào một dòng trong bảng là mở trang con; đầu trang có breadcrumb `Chuỗi › Store A › Kệ 3`.

**Spot audit** — lệnh chụp đột xuất do HQ gửi: chọn vài kệ, ấn định khung giờ, nhân viên phải chụp trong khung đó.
Trên UI: form chọn cửa hàng + tick các kệ + chọn khung giờ, bấm `Gửi`. Phía cửa hàng nó hiện thành một ca có countdown.

**Alert-dismissal rate** — tỷ lệ cảnh báo bị Manager bác bỏ trên tổng cảnh báo.
Trên UI: một cột trong bảng so sánh chuỗi, bấm vào xem danh sách cảnh báo đã bác kèm ảnh và lý do.

**Manual cross-check** — người ngoài cửa hàng (nhân viên cửa hàng khác hoặc người HQ) mở một ảnh ngẫu nhiên và chấm lại từng ô.
Trên UI: ảnh + overlay, mỗi ô có 2 nút nhỏ `Đúng / Sai`; chấm xong hệ thống so với kết quả AI.

### Nhóm cấu hình

**Cell-grid editor** — công cụ chia ô kệ và gán SKU.
Trên UI: bảng `hàng × cột`, bấm một ô thì chọn SKU từ dropdown và nhập số facing; nút `Publish`.

**Planogram version** — một bản sơ đồ đã publish; cảnh báo luôn ghi lại nó được kiểm theo version nào.
Trên UI: dropdown `v3 (12/03)` ở đầu màn cảnh báo.

**Purchase need** — phiếu nhu cầu nhập hàng khi kho sau hết.
Trên UI: danh sách đơn giản: SKU, số lượng đề nghị, cửa hàng, trạng thái `Đã ghi nhận`.

**Audit log** — vết thao tác.
Trên UI: bảng `thời gian / người / hành động / đối tượng`, có filter.

**Target (CM-04)** — chỉ tiêu do HQ đặt cho toàn chuỗi, ví dụ `OSA ≥ 95%`, `phản hồi ≤ 2 giờ`.
Trên UI: một form cấu hình ở màn Chain Manager; sau khi lưu, mỗi dashboard cửa hàng hiện thêm dòng `Chỉ tiêu: 95% — hiện tại 87%` kèm thanh tiến trình. Đây là **dữ liệu cấu hình**, không phải entity nghiệp vụ; nếu làm thật thì cần bảng `Target(store, metric, value, period)`.

## 7. Bốn chỗ cần biết trước khi vẽ

**a) `SS-04` và `SS-05` là hai UC nhưng một màn hình.**

Nguyên văn register tách làm hai (xem danh sách cảnh báo / mở overlay). Khi vẽ UI thì gộp: **một màn "Cảnh báo"**, cột trái là danh sách, cột phải là chi tiết (ảnh + overlay + nút Confirm/Dismiss). `SS-04` = phần danh sách, `SS-05` = phần chi tiết.

**b) `SM-02` và `SM-05` cũng vậy.**

Một màn "Cảnh báo" của Manager: danh sách bên trái, chi tiết + 2 nút duyệt bên phải. `SM-02` = xem, `SM-05` = duyệt. Không dựng hai màn riêng.

**c) `PurchaseNeed` là ngõ cụt có chủ đích.**

`SM-07` tạo ra, không UC nào đọc lại. Register ghi `out of scope: automatic purchase orders`, nên nó dừng ở "ghi nhận". Vẫn nên có một dòng trạng thái trong màn hình để demo không bị hỏi "rồi sao nữa".

**d) `CM-04` là cấu hình, không phải nghiệp vụ.**

Đặt chỉ tiêu không đụng tới 14 entity còn lại — xem mục `Target` ở §6. Nếu chưa muốn thêm entity, có thể hard-code chỉ tiêu trong màn hình so sánh chuỗi cho prototype.

## 8. Đối chiếu với danh sách phẳng

`docs/UseCase-List.md` giữ nguyên 28 UC theo đúng thứ tự và phân nhóm của nhóm biên soạn. File này không thay thế nó, chỉ xếp lại theo chiều dọc (entity) và chiều ngang (flow). Khi hai bên lệch, danh sách phẳng là bản gốc.
