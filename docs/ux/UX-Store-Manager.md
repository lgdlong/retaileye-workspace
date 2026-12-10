# UX — Store Manager (quản lý cửa hàng)

Vai trò: ngồi máy tính ở cửa hàng, duyệt cảnh báo, điều phối nhân viên, giữ planogram và lịch kiểm tra đúng.

| Thuộc tính      | Giá trị                                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Nền tảng        | Desktop web, tối thiểu 1280px                                                                                                               |
| Khung ứng dụng  | Sidebar `260px` (`#293042`) + Topbar `65.45px` + vùng nội dung `#202634`                                                                    |
| Theme           | Poppins, body `13.2px/400`, `th` `13.2px/700`, `h1` `26.4px/500/#FFFFFF`                                                                    |
| Màu             | primary `#3F80EA`, success `#4BBF73`, warning `#CC8B37`, danger `#D9534F`, info `#1F9BCF`, border `#545968`, muted `#7F838E`                |
| Điều hướng      | Sidebar: **Tổng quan** · **Cảnh báo** · **Phân tích kệ** · **Ca & tuân thủ** · **Nhu cầu nhập hàng** · **Planogram** · **Cài đặt kiểm tra** |
| Phạm vi dữ liệu | Chỉ cửa hàng mình. Không có bộ chọn cửa hàng ở bất kỳ màn nào                                                                               |

Bảng màu trạng thái ô giống `UX-Store-Staff.md` (xanh `#4BBF73`, vàng `#CC8B37`, đỏ `#D9534F`, cyan `#1F9BCF`, xám `#7F838E`).

---

## M1 — Tổng quan (`SM-01`)

**Mục đích:** 30 giây đầu ca biết cửa hàng đang ở đâu so với chỉ tiêu.

### Bố cục

```
┌──────────────────────────────────────────────────────────┐
│ Tổng quan                    [ 01/12 – 07/12 ▾ ] [⟳]     │
├──────────────────────────────────────────────────────────┤
│ ┌──────────┐┌──────────┐┌──────────┐┌──────────┐        │
│ │ OSA      ││ Độ phủ   ││ Việc mở  ││ Phản hồi │        │
│ │ 87%      ││ 3 thanh  ││ 12       ││ 2g 15p   │        │
│ │ ▼ 3%     ││          ││ ▲ 4      ││ ▼ 20p    │        │
│ └──────────┘└──────────┘└──────────┘└──────────┘        │
├──────────────────────────────────────────────────────────┤
│ Chỉ tiêu: OSA 95% — hiện tại 87%  [███████░░░]           │
├────────────────────────────┬─────────────────────────────┤
│ Cảnh báo gần đây           │ Ca hôm nay                  │
│ ┌────────────────────────┐ │ ┌─────────────────────────┐ │
│ │ Kệ 3 H2·C2  Trống  09:12│ │ │ 08:00–10:00 Kệ 1,2,3   │ │
│ │ Kệ 1 H3·C1  Sai    08:55│ │ │ Nguyễn A     2/3        │ │
│ │ ...                     │ │ │ ⚠ Không chụp Kệ 4      │ │
│ └────────────────────────┘ │ └─────────────────────────┘ │
│ Xem tất cả →               │ Xem ca →                    │
└────────────────────────────┴─────────────────────────────┘
```

### Component

| Component           | Loại               | Nội dung                                                      | Hành vi                                 |
| ------------------- | ------------------ | ------------------------------------------------------------- | --------------------------------------- |
| `DateRangePicker`   | select ngày        | Mặc định 7 ngày gần nhất; preset Hôm nay / Tuần / Tháng       | Đổi → toàn bộ card tải lại, có skeleton |
| `RefreshButton`     | icon               | `⟳`                                                           | Tải lại, hiện "Cập nhật lúc HH:mm"      |
| `KpiCard` × 4       | card               | OSA %, Độ phủ, Việc mở, Phản hồi TB; kèm delta so kỳ trước    | Bấm OSA → M3. Bấm Việc mở → M2 (lọc mở) |
| `CoverageBars`      | 3 thanh tiến trình | `Ca đã chụp 12/15`, `Ô đọc được 380/420`, `Cảnh báo bị bác 6` | Không gộp thành một điểm                |
| `TargetBar`         | thanh tiến trình   | Chỉ tiêu từ CM-04 + giá trị hiện tại                          | Nếu chưa đặt chỉ tiêu: ẩn cả khối       |
| `RecentAlertsTable` | bảng 5 dòng        | Thời gian, kệ, ô, SKU, trạng thái                             | Dòng → M2 mở đúng cảnh báo              |
| `TodayRoundsList`   | danh sách          | Ca, khung giờ, nhân viên, tiến độ, cảnh báo `Không chụp`      | Dòng → M4 lọc theo ca                   |
| `LinkButton`        | link               | `Xem tất cả →`                                                | Điều hướng                              |

### Trạng thái

- **Loading:** skeleton 4 KPI + 2 bảng.
- **Chưa có dữ liệu:** "Chưa có lần chụp nào trong kỳ" + nút `Xem lịch kiểm tra`.
- **OSA có nhưng coverage thấp:** KPI OSA hiện kèm chip cảnh báo `Dữ liệu mỏng` (khi coverage < 50%).

---

## M2 — Cảnh báo (`SM-02` + `SM-05`)

**Mục đích:** duyệt cảnh báo AI không chắc, xem lại cảnh báo đã xác nhận. Hai UC, một màn (danh sách + chi tiết).

### Bố cục

```
┌────────────────────────────────────────────────────────────────┐
│ Cảnh báo        [Chờ duyệt 8] [Tất cả]        v3 (12/03) ▾    │
├───────────────────┬────────────────────────────────────────────┤
│ 🔍 Tìm kệ, SKU    │  ┌──────────────────────────────────────┐  │
│ [Trạng thái ▾]    │  │         ảnh kệ + overlay             │  │
│ [Độ tin cậy ▾]    │  │    ô lỗi được khoanh đậm             │  │
│ ┌───────────────┐ │  └──────────────────────────────────────┘  │
│ │ Kệ 3 · H2·C2  │ │  Sting 330ml · số lượng 0/4                 │
│ │ Trống · 72%   │ │  Kệ 3 · H2·C2 · 09:12 · v3                │
│ ├───────────────┤ │  Độ tin cậy: 72%  [███████░░░]            │
│ │ Kệ 1 · H3·C1  │ │                                           │
│ │ Sai SKU · 61% │ │  [ Xác nhận ]   [ Bác bỏ ]                │
│ └───────────────┘ │                                           │
│  ← 1 2 3 →        │                                           │
└───────────────────┴────────────────────────────────────────────┘
```

### Component

| Component                | Loại                 | Nội dung                                                                                                   | Hành vi                                                                          |
| ------------------------ | -------------------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `TabBar`                 | 2 tab                | `Chờ duyệt (8)` / `Tất cả`                                                                                 | Đổi nguồn danh sách                                                              |
| `PlanogramVersionSelect` | select               | Các version của kệ; mặc định version mới nhất                                                              | Đổi → ảnh overlay vẽ theo version đó, ghi rõ version trên cảnh báo               |
| `SearchInput`            | ô tìm                | Tìm theo tên kệ, vị trí ô, tên SKU                                                                         | Gõ 300ms debounce                                                                |
| `StatusFilter`           | select               | Trống / Sắp hết / Sai SKU / Đã bác                                                                         | —                                                                                |
| `ConfidenceFilter`       | select               | `< 50%`, `50–70%`, `70–90%`, `> 90%`                                                                       | —                                                                                |
| `AlertList`              | danh sách phân trang | Thumbnail, kệ, ô, trạng thái, confidence, thời gian                                                        | Bấm → nạp chi tiết bên phải, không đổi trang                                     |
| `PhotoViewer`            | ảnh                  | Ảnh gốc + overlay; zoom bằng cuộn                                                                          | Bấm ô khác trên lưới → xem ô đó                                                  |
| `ConfidenceBar`          | thanh                | Giá trị % + ngưỡng                                                                                         | Màu theo mức: <50 đỏ, 50–70 vàng, >70 xanh                                       |
| `ConfirmButton`          | nút primary          | `Xác nhận`                                                                                                 | Sinh task nếu chưa có; cảnh báo biến mất khỏi tab Chờ duyệt; toast `Đã xác nhận` |
| `DismissButton`          | nút outline đỏ       | `Bác bỏ`                                                                                                   | Mở `DismissDialog`                                                               |
| `DismissDialog`          | modal                | Radio lý do: `AI nhận sai` / `Hàng đã có sẵn` / `Ảnh mờ` / `Khác`; textarea ghi chú bắt buộc khi chọn Khác | `Xác nhận bác bỏ` → ô thành `not_checked`, ghi `AuditLog`, toast                 |
| `Pagination`             | phân trang           | 20 dòng/trang                                                                                              | —                                                                                |

### Quy tắc

- Chỉ cảnh báo `pending_review` mới có 2 nút duyệt. Cảnh báo `auto_confirmed` chỉ đọc.
- Bác bỏ **không xoá ảnh**; ảnh vẫn nằm trong lịch sử ô và trong báo cáo dismissal rate của Chain Manager.
- Danh sách và chi tiết luôn cùng màn — không mở trang mới.

### Trạng thái

- **Rỗng:** "Không có cảnh báo nào cần duyệt".
- **Chưa chọn dòng:** khung phải hiện hướng dẫn "Chọn một cảnh báo để xem chi tiết".

---

## M3 — Phân tích kệ (`SM-03`)

**Mục đích:** trả lời "kệ nào hay hết, vào lúc nào".

### Bố cục

```
┌──────────────────────────────────────────────────────────────┐
│ Phân tích kệ            [ 01/12 – 07/12 ▾ ] [Kệ: Tất cả ▾]  │
├──────────────────────────────────────────────────────────────┤
│ Số lần trống theo kệ × khung giờ                             │
│       06–08 08–10 10–12 12–14 14–16 16–18 18–20 20–22        │
│ Kệ 1  ░░░   ███   ░░░   ░░░   ██░   ░░░   ░░░   ░░░         │
│ Kệ 2  ░░░   ░░░   ░░░   ░░░   ░░░   ░░░   ░░░   ░░░         │
│ Kệ 3  ██░   ███   ██░   ░░░   ░░░   ███   ░░░   ░░░         │
│ ...                                                          │
│ ■ 0   ■ 1–2   ■ 3–5   ■ >5                                  │
├──────────────────────────────────────────────────────────────┤
│ Ô lỗi lặp lại                                                │
│ Kệ │ Ô    │ SKU        │ Số lần │ Khung giờ hay lỗi          │
│ 3  │ H2C2 │ Sting 330  │ 9      │ 08–10, 14–16               │
└──────────────────────────────────────────────────────────────┘
```

### Component

| Component          | Loại         | Nội dung                                       | Hành vi                                                                              |
| ------------------ | ------------ | ---------------------------------------------- | ------------------------------------------------------------------------------------ |
| `DateRangePicker`  | select ngày  | Mặc định 7 ngày                                | Tải lại                                                                              |
| `ShelfFilter`      | select nhiều | Tất cả / từng kệ                               | Lọc cả heatmap và bảng                                                               |
| `HeatmapGrid`      | lưới màu     | Dòng = kệ, cột = khung 2 giờ, ô = số lần trống | Hover → tooltip `Kệ 3 · 08–10 · 7 lần`. Bấm ô → danh sách cảnh báo của ô đó (drawer) |
| `HeatLegend`       | chú giải     | 4 mức màu                                      | —                                                                                    |
| `RepeatIssueTable` | bảng sắp xếp | Kệ, ô, SKU, số lần, khung giờ hay lỗi          | Bấm dòng → M2 lọc theo ô                                                             |
| `EmptyState`       | khối         | "Chưa đủ dữ liệu để phân tích"                 | —                                                                                    |

### Ghi chú

Heatmap đếm **số lần chuyển sang `empty`** trong kỳ, không đếm số ảnh. Một ô trống 3 ca liên tiếp tính 3 lần nếu mỗi ca đều đọc được là trống.

---

## M4 — Ca & tuân thủ (`SM-04`)

**Mục đích:** biết ca nào bị bỏ, ai bỏ, bỏ kệ nào.

### Bố cục

```
┌──────────────────────────────────────────────────────────────┐
│ Ca & tuân thủ   [NV: Tất cả ▾] [Trạng thái ▾] [Tuần này ▾]   │
├──────────────────────────────────────────────────────────────┤
│ Ngày       │ Ca        │ Nhân viên │ Kệ      │ Trạng thái     │
│ 07/12 08:00│ Định kỳ   │ Nguyễn A  │ 1,2,3   │ ● Đã xong      │
│ 07/12 08:00│ Định kỳ   │ Nguyễn A  │ 4       │ ● Không chụp   │
│ 07/12 14:00│ Đột xuất  │ Trần B    │ 2       │ ● Đang làm 1/1 │
├──────────────────────────────────────────────────────────────┤
│ Tổng: 42 ca · 3 không chụp (7%)                              │
└──────────────────────────────────────────────────────────────┘
```

### Component

| Component         | Loại        | Nội dung                                                   | Hành vi                                                      |
| ----------------- | ----------- | ---------------------------------------------------------- | ------------------------------------------------------------ |
| `EmployeeFilter`  | select      | Tất cả / từng nhân viên                                    | Lọc                                                          |
| `StatusFilter`    | select      | Đã xong / Đang làm / Không chụp / Chờ                      | Lọc                                                          |
| `DateRangePicker` | select ngày | Tuần này mặc định                                          | Tải lại                                                      |
| `RoundTable`      | bảng        | Ngày, ca, nhân viên, kệ, trạng thái, số ảnh, giờ chụp cuối | Dòng `Không chụp` → nút `Nhắc` (gửi thông báo cho nhân viên) |
| `StatusBadge`     | pill        | Màu theo trạng thái                                        | —                                                            |
| `SummaryBar`      | thanh tổng  | Tổng ca, số không chụp, tỷ lệ                              | —                                                            |
| `RemindButton`    | nút nhỏ     | `Nhắc`                                                     | Toast `Đã gửi nhắc`; ghi `AuditLog`                          |

### Quy tắc

- `Không chụp` **không** được tính là `stocked`; nó tính vào coverage (SM-01) và là một thành phần của Trust Score.
- Không có nút sửa trạng thái ca. Không ai được đánh dấu "đã chụp" thay nhân viên.

---

## M5 — Giao việc (`SM-06`, dialog)

**Mục đích:** điều phối người khi cần. Không phải bước bắt buộc để châm hàng.

Mở từ: nút `Giao việc` ở M2 (cảnh báo đang chọn), M3 (ô đang xem), M4 (ca đang xem).

### Component

| Component        | Loại        | Nội dung                                               | Hành vi                                               |
| ---------------- | ----------- | ------------------------------------------------------ | ----------------------------------------------------- |
| `Dialog`         | modal 520px | Tiêu đề `Giao việc`                                    | Esc / bấm nền → đóng                                  |
| `TargetSummary`  | khối đọc    | Kệ + ô + SKU lấy từ ngữ cảnh mở dialog                 | Không sửa được                                        |
| `AssigneeSelect` | select      | Nhân viên đang trong ca; hiện số việc đang mở cạnh tên | Bắt buộc                                              |
| `DeadlinePicker` | datetime    | Mặc định cuối ca hiện tại                              | Bắt buộc                                              |
| `PrioritySelect` | select      | Bình thường / Gấp                                      | Gấp → task xếp đầu danh sách                          |
| `NoteInput`      | textarea    | Ghi chú cho nhân viên                                  | Không bắt buộc, tối đa 200 ký tự                      |
| `SubmitButton`   | primary     | `Giao việc`                                            | Tạo task → toast `Đã giao cho Nguyễn A` → đóng dialog |

### Ràng buộc

- Trùng task đang mở cho cùng ô → cảnh báo "Ô này đã có việc đang mở" và chặn gửi.
- Giao việc không làm cảnh báo biến mất; cảnh báo chỉ đóng khi ảnh after-photo đạt.

---

## M6 — Nhu cầu nhập hàng (`SM-07`)

**Mục đích:** ghi nhận SKU hết ở cả kho sau. Đây là **ngõ cụt có chủ đích** — hệ thống không tạo đơn nhập hàng.

### Component

| Component           | Loại   | Nội dung                                                                   | Hành vi              |
| ------------------- | ------ | -------------------------------------------------------------------------- | -------------------- |
| `FilterBar`         | select | Trạng thái, SKU, khoảng ngày                                               | Lọc                  |
| `PurchaseNeedTable` | bảng   | SKU, tên, số lượng đề nghị, người báo, thời gian, trạng thái `Đã ghi nhận` | —                    |
| `StatusBadge`       | pill   | `Đã ghi nhận` (info)                                                       | Chỉ đọc              |
| `SourceLink`        | link   | Từ cảnh báo nào / ô nào                                                    | → M2 mở cảnh báo gốc |
| `EmptyState`        | khối   | "Chưa có nhu cầu nhập hàng nào"                                            | —                    |

Ghi chú trên đầu màn: _"Phiếu này chỉ để ghi nhận. Việc đặt hàng thực hiện ngoài hệ thống."_

---

## M7 — Planogram (`SM-08`)

**Mục đích:** nhập bảng ô của kệ từ planogram cấp trên gửi xuống, publish thành version.

### Bố cục

```
┌────────────────────────────────────────────────────────────────┐
│ Planogram   [Kệ 3 ▾]  [v2 ▾]        [Import CSV] [Publish]     │
├──────────────────────────────┬─────────────────────────────────┤
│ Hàng│Cột│ SKU          │V│H│D│Total│Min│                       │
│ 1   │ 1 │ Sting 330 ▾  │1│1│4│  4  │ 3 │ [x]                   │
│ 1   │ 2 │ Sting 330 ▾  │1│1│4│  4  │ 3 │ [x]                   │
│ 2   │ 1 │ Number 1  ▾  │1│2│3│  6  │ 4 │ [x]                   │
│ ...                          │  ┌───────────────────────────┐  │
│ [+ Thêm dòng]                │  │   xem trước lưới (đọc)    │  │
│                              │  │   ██ ██                   │  │
│                              │  │   ██ ██ ██                │  │
│                              │  └───────────────────────────┘  │
└──────────────────────────────┴─────────────────────────────────┘
```

### Component

| Component         | Loại          | Nội dung                                                                               | Hành vi                                                                                  |
| ----------------- | ------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `ShelfSelect`     | select        | Kệ trong cửa hàng                                                                      | Đổi → tải bảng ô của kệ                                                                  |
| `VersionSelect`   | select        | Danh sách version, mặc định bản nháp hiện tại                                          | Chọn version cũ → chế độ chỉ đọc                                                         |
| `CellTable`       | bảng sửa được | Hàng, Cột, SKU (select), V, H, D, Total (tự tính), **Min** — ngưỡng số lượng tối thiểu | Sửa trực tiếp trong ô; `Total = V×H×D`; `Min` ≤ `Total`, dùng để phân loại `low_stock`   |
| `AddRowButton`    | nút           | `+ Thêm dòng`                                                                          | Thêm dòng trống cuối bảng                                                                |
| `DeleteRowButton` | icon `x`      | Xoá dòng                                                                               | Có xác nhận nếu đã publish                                                               |
| `ImportCsvButton` | nút           | `Import CSV`                                                                           | Chọn file → preview 10 dòng → `Xác nhận` ghi đè bảng nháp                                |
| `GridPreview`     | lưới đọc      | Vẽ lại bảng theo hàng × cột, mỗi ô một khối màu nhạt                                   | Chỉ hiển thị, không sửa                                                                  |
| `PublishButton`   | primary       | `Publish`                                                                              | Dialog: "Publish v4 cho Kệ 3? Ảnh cũ vẫn giữ version cũ" → xác nhận → version mới, toast |
| `DraftBadge`      | chip          | `Bản nháp` / `Đã publish`                                                              | —                                                                                        |

### Quy tắc

- Sửa bảng sau khi publish → tạo **bản nháp mới**, không sửa version đã publish. Ảnh cũ luôn gắn version cũ.
- Import CSV nhận đúng cột: `hang,cot,sku_code,v_facing,h_facing,d_facing,min_facings`.
- Bảng rỗng → không cho Publish (`Publish` disable + tooltip lý do).

### Biên

- SKU không tồn tại trong danh mục → dòng tô đỏ, Publish bị chặn.
- Hai dòng cùng hàng + cột → tô đỏ, chặn Publish.
- `Min` trống, `Min = 0`, hoặc `Min > Total` → dòng tô đỏ, chặn Publish (không có ngưỡng thì không phân loại được `low_stock`).
- Import sai cột → banner lỗi kèm số dòng sai.

---

## M8 — Lịch kiểm tra (`SM-09`)

**Mục đích:** định nghĩa ca định kỳ và phân công. Đây là thứ sinh ra danh sách ở `S1` của nhân viên.

### Component

| Component          | Loại         | Nội dung                                                                                                           | Hành vi                                                                  |
| ------------------ | ------------ | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| `RoundTable`       | bảng         | Tên ca, kệ, giờ bắt đầu–kết thúc, nhân viên, lặp lại, trạng thái                                                   | Dòng → mở form sửa                                                       |
| `AddRoundButton`   | primary      | `+ Thêm ca`                                                                                                        | Mở panel phải                                                            |
| `RoundForm`        | panel phải   | Tên, chọn kệ (multi), giờ bắt đầu, giờ kết thúc, người phụ trách (multi), lặp lại (Hằng ngày / Theo thứ / Một lần) | `Lưu`                                                                    |
| `RepeatSelect`     | select       | Hằng ngày / Theo thứ / Một lần                                                                                     | Theo thứ → hiện 7 checkbox T2–CN                                         |
| `ShelfMultiSelect` | select nhiều | Kệ trong cửa hàng, có search                                                                                       | —                                                                        |
| `DeleteButton`     | nút đỏ nhạt  | `Xoá ca`                                                                                                           | Xác nhận; ca đã có ảnh → chỉ ngừng áp dụng từ hôm sau, không xoá lịch sử |
| `ValidationNote`   | text         | Cảnh báo khi khung giờ < 30 phút hoặc trùng ca khác của cùng nhân viên                                             | Chặn lưu khi trùng                                                       |

### Quy tắc

- Ca đã chạy qua thì không sửa được; chỉ sửa từ lần lặp tiếp theo.
- Không cho đặt ca ngoài giờ mở cửa của cửa hàng (lấy từ `SA-03`).

---

## Bảng UC ↔ màn hình

| UC    | Màn                       |
| ----- | ------------------------- |
| SM-01 | M1                        |
| SM-02 | M2 (danh sách + chi tiết) |
| SM-03 | M3                        |
| SM-04 | M4                        |
| SM-05 | M2 (2 nút duyệt)          |
| SM-06 | M5 (dialog)               |
| SM-07 | M6                        |
| SM-08 | M7                        |
| SM-09 | M8                        |
