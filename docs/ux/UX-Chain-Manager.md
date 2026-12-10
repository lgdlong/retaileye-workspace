# UX — Chain Manager (quản lý chuỗi)

Vai trò: ngồi HQ, nhìn nhiều cửa hàng cùng lúc, đặt chỉ tiêu, gửi kiểm tra đột xuất, chấm chéo chất lượng dữ liệu.

| Thuộc tính      | Giá trị                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------- |
| Nền tảng        | Desktop web, tối thiểu 1440px (bảng nhiều cột)                                                    |
| Khung ứng dụng  | Sidebar `260px` + Topbar `65.45px`, giống Store Manager                                           |
| Điều hướng      | Sidebar: **So sánh chuỗi** · **Phân tích thiếu hàng** · **Kiểm soát chất lượng** · **Spot audit** |
| Phạm vi dữ liệu | Tất cả cửa hàng trong chuỗi; luôn có `StoreFilter` đa chọn                                        |

Mọi bảng đều: dòng hover `#343A4B`, sắp xếp được theo cột số, phân trang 25 dòng.

---

## C1 — So sánh chuỗi (`CM-01`, `CM-02`, `CM-04`)

**Mục đích:** biết cửa hàng nào đang yếu và yếu ở đâu — kèm cảnh báo khi con số không đáng tin.

### Bố cục

```
┌──────────────────────────────────────────────────────────────────┐
│ So sánh chuỗi        [Tuần này ▾] [3 cửa hàng ▾]  [Đặt chỉ tiêu] │
├──────────────────────────────────────────────────────────────────┤
│ ┌─────────┐┌─────────┐┌─────────┐┌─────────┐                    │
│ │ OSA TB  ││ Độ phủ  ││ Bỏ ca   ││ Bác bỏ  │                    │
│ │ 89%     ││ 76%     ││ 5%      ││ 9%      │                    │
│ └─────────┘└─────────┘└─────────┘└─────────┘                    │
├──────────────────────────────────────────────────────────────────┤
│ Cửa hàng │ OSA ▲ │ Độ phủ │ Việc mở │ Phản hồi │ Bác bỏ │ Tin cậy│
│ Store A  │ 94%   │ 88%    │ 4       │ 1g40p    │ 6%     │ 82     │
│ Store B  │ 89%   │ 74% ⚠  │ 11      │ 2g55p    │ 9%     │ 71     │
│ Store C  │ 84% ⚠ │ 41% ⚠  │ 18      │ 4g10p ⚠  │ 14% ⚠  │ 52 ⚠   │
├──────────────────────────────────────────────────────────────────┤
│ Chỉ tiêu: OSA ≥ 95% · phản hồi ≤ 2g        [Sửa chỉ tiêu]        │
└──────────────────────────────────────────────────────────────────┘
```

### Component

| Component           | Loại         | Nội dung                                                           | Hành vi                                                             |
| ------------------- | ------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------- |
| `DateRangePicker`   | select ngày  | Tuần này mặc định                                                  | Tải lại toàn bộ                                                     |
| `StoreMultiSelect`  | select nhiều | Tất cả / từng cửa hàng, có search                                  | Lọc bảng + KPI                                                      |
| `TargetButton`      | nút outline  | `Đặt chỉ tiêu`                                                     | Mở `TargetDialog`                                                   |
| `KpiCard` × 4       | card         | OSA TB, Độ phủ TB, Bỏ ca, Bác bỏ                                   | Bấm OSA TB → sắp xếp bảng theo OSA                                  |
| `StoreCompareTable` | bảng         | Cột như hình; `▲` cho biết đang sắp xếp                            | Bấm dòng → **C3**. Bấm ô Trust Score → drawer 3 thành phần          |
| `CoverageWarning`   | icon ⚠       | Xuất hiện khi coverage < 50%                                       | Hover → "Coverage 41%: OSA 84% chưa đại diện"                       |
| `TrustScoreCell`    | số + màu     | 0–100; <60 đỏ, 60–80 vàng, >80 xanh                                | Mở `TrustBreakdownDrawer`: chấm chéo khớp / tỷ lệ bác / tỷ lệ bỏ ca |
| `TargetSummaryBar`  | thanh        | Hiện chỉ tiêu đang áp dụng                                         | `Sửa chỉ tiêu` mở dialog                                            |
| `TargetDialog`      | modal        | 2 input số: OSA tối thiểu (%), phản hồi tối đa (giờ); ngày áp dụng | `Lưu` → mọi dashboard cửa hàng hiện thanh chỉ tiêu                  |

### Quy tắc

- **OSA luôn đi cặp với coverage.** Không có ô nào chỉ hiện OSA đơn lẻ. Bảng sắp xếp theo OSA nhưng cột coverage đứng ngay cạnh.
- Coverage của chuỗi tính bằng tổng ô đọc được / tổng ô phải đọc, **không** trung bình cộng các cửa hàng.
- `CM-04` chỉ là cấu hình: không tạo dữ liệu nghiệp vụ, không ghi vào `AuditLog` nghiệp vụ (chỉ log cấu hình).

### Trạng thái

- **Cửa hàng mới chưa có dữ liệu:** dòng hiện `—` và chip `Chưa có dữ liệu`, không hiện 0%.
- **Dữ liệu mỏng:** Trust Score hiện `—` khi chưa đủ số mẫu chấm chéo (xem C5).

---

## C2 — Phân tích thiếu hàng (`CM-03`)

**Mục đích:** biết SKU nào thiếu nhiều, thiếu ở kệ nào, để xử lý nguồn hàng chứ không chỉ nhắc nhân viên.

### Bố cục

```
┌──────────────────────────────────────────────────────────────────┐
│ Phân tích thiếu hàng      [Tuần này ▾] [Tất cả cửa hàng ▾]       │
├──────────────────────────────────────────────────────────────────┤
│ SKU          │ Tên              │ Số lần trống │ Cửa hàng │ Kệ    │
│ 89385290170  │ Sting 330ml      │ 34 ████████  │ 3/3      │ 3, 5  │
│ 89385438173  │ Number 1         │ 21 █████     │ 2/3      │ 1     │
│ 89352971029  │ Revive           │ 14 ███       │ 1/3      │ 3     │
├──────────────────────────────────────────────────────────────────┤
│ 14 SKU chiếm 71% tổng số lần trống                               │
└──────────────────────────────────────────────────────────────────┘
```

### Component

| Component          | Loại          | Nội dung                                                               | Hành vi                                                                 |
| ------------------ | ------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `DateRangePicker`  | select ngày   | Tuần này                                                               | Tải lại                                                                 |
| `StoreMultiSelect` | select nhiều  | Tất cả mặc định                                                        | Lọc                                                                     |
| `TopSkuTable`      | bảng          | SKU, tên, số lần trống + thanh tỷ lệ, số cửa hàng bị, các kệ hay trống | Bấm dòng → drawer: biểu đồ cột theo ngày + danh sách cảnh báo liên quan |
| `InlineBar`        | thanh trong ô | Độ dài theo giá trị lớn nhất                                           | —                                                                       |
| `SummaryLine`      | dòng tổng     | "14 SKU chiếm 71% tổng số lần trống"                                   | —                                                                       |
| `SkuDetailDrawer`  | panel phải    | Tên, barcode, ảnh mẫu, số lần trống theo ngày, danh sách ca liên quan  | Link tới cảnh báo (mở C3 với filter SKU)                                |

### Quy tắc

"Kệ" trong bảng là các vị trí kệ mà SKU đó thường trống — tính theo số lần, không theo lần đầu tiên.

---

## C3 — Chi tiết cửa hàng (`CM-05`, drill down)

**Mục đích:** từ con số đi xuống ảnh thật trong tối đa 3 lần bấm: chuỗi → cửa hàng → kệ → ảnh.

### Bố cục

```
┌──────────────────────────────────────────────────────────────────┐
│ Chuỗi › Store C                                 [Tuần này ▾]     │
├──────────────────────────────────────────────────────────────────┤
│ OSA 84% · Độ phủ 41% ⚠ · Việc mở 18 · Phản hồi 4g10p            │
├──────────────────────────────────────────────────────────────────┤
│ Kệ   │ OSA  │ Ô lỗi │ Ca bỏ │ Ảnh gần nhất │                      │
│ Kệ 1 │ 92%  │ 3     │ 0     │ 07/12 09:12  │                      │
│ Kệ 3 │ 71%  │ 12    │ 2     │ 07/12 08:40  │                      │
├──────────────────────────────────────────────────────────────────┤
│ Ảnh gần nhất của Kệ 3                                            │
│ ┌────────┐┌────────┐┌────────┐┌────────┐                        │
│ │ ảnh+ov ││ ảnh+ov ││ ảnh+ov ││ ảnh+ov │                        │
│ └────────┘└────────┘└────────┘└────────┘                        │
└──────────────────────────────────────────────────────────────────┘
```

### Component

| Component       | Loại           | Nội dung                                                                 | Hành vi                                |
| --------------- | -------------- | ------------------------------------------------------------------------ | -------------------------------------- |
| `Breadcrumb`    | điều hướng     | `Chuỗi › Store X › [Kệ n]`                                               | Bấm cấp trước để lùi                   |
| `StoreKpiStrip` | hàng số        | OSA, coverage, việc mở, phản hồi, Trust Score                            | —                                      |
| `ShelfTable`    | bảng           | Kệ, OSA, số ô lỗi, ca bỏ, ảnh gần nhất                                   | Bấm dòng → lọc gallery theo kệ         |
| `PhotoGallery`  | lưới ảnh       | Ảnh + overlay, mờ dần theo thời gian                                     | Bấm → `PhotoLightbox`                  |
| `PhotoLightbox` | modal toàn màn | Ảnh lớn + overlay, chuyển ảnh bằng phím ←/→, hiện kệ/ô/thời gian/version | Bấm ô → panel SKU kỳ vọng + trạng thái |
| `EmptyState`    | khối           | "Cửa hàng chưa có ảnh nào trong kỳ"                                      | —                                      |

### Quy tắc

Chỉ đọc. Chain Manager không duyệt cảnh báo, không sửa dữ liệu — duyệt là việc của Store Manager.

---

## C4 — Spot audit (`CM-06`)

**Mục đích:** lấy mẫu trạng thái thật, không báo trước. Register (CM-06) yêu cầu **hai** thứ: gửi yêu cầu và **cấu hình khung thời gian cho yêu cầu chụp ngẫu nhiên**. Màn chia 2 tab: `Gửi yêu cầu` (dưới đây) và `Cấu hình ngẫu nhiên` (cuối mục).

### Bố cục

```
┌──────────────────────────────────────────────────────────────────┐
│ Spot audit                                                        │
├──────────────────────────────┬───────────────────────────────────┤
│ Cửa hàng  [Store C ▾]        │ Lịch sử gửi                       │
│ Kệ        [x] Kệ 1 [ ] Kệ 2  │ Store │ Kệ  │ Khung giờ │ Kết quả │
│           [x] Kệ 3           │ C     │ 1,3  │ 14–16     │ 2/2 ✓   │
│ Khung giờ [14:00]–[16:00]    │ B     │ 2    │ 10–12     │ 0/1 ✗   │
│ Ghi chú   [................] │ ...                               │
│                              │                                   │
│ [ Gửi ]                      │                                   │
└──────────────────────────────┴───────────────────────────────────┘
```

### Component

| Component           | Loại         | Nội dung                                                  | Hành vi                                                     |
| ------------------- | ------------ | --------------------------------------------------------- | ----------------------------------------------------------- |
| `StoreSelect`       | select       | Một cửa hàng mỗi lần                                      | Đổi → nạp danh sách kệ                                      |
| `ShelfCheckboxGrid` | checkbox     | Từng kệ                                                   | Chọn nhiều                                                  |
| `TimeRangePicker`   | 2 select giờ | Bắt đầu–kết thúc, mặc định 2 giờ                          | Bắt buộc ≥ 60 phút (chặn nếu ngắn hơn)                      |
| `PeakWarning`       | banner vàng  | "14–16 nằm trong khung cao điểm của Store C"              | Không chặn, nhưng phải tick `Vẫn gửi`                       |
| `NoteInput`         | textarea     | Lý do kiểm tra                                            | Không bắt buộc                                              |
| `SendButton`        | primary      | `Gửi`                                                     | Tạo `AuditRound` loại đột xuất → toast `Đã gửi tới Store C` |
| `HistoryTable`      | bảng         | Store, kệ, khung giờ, kết quả `2/2 ✓`, `0/1 ✗`, người gửi | Bấm dòng → mở ca tương ứng ở C3                             |
| `ResultBadge`       | pill         | Đủ / Thiếu / Quá hạn                                      | —                                                           |

### Quy tắc

- Spot audit sinh ra một ca có countdown ở `S1` của nhân viên.
- Hết khung giờ mà không có ảnh → ca thành `Không chụp`, tính vào coverage và Trust Score.
- Không cho gửi spot audit cho khung giờ đã qua.

---

### Tab 2 — Cấu hình chụp ngẫu nhiên

**Mục đích:** quy định hệ thống được tự sinh yêu cầu chụp ngẫu nhiên vào lúc nào, bao lâu, bao nhiêu lần.

```
┌──────────────────────────────────────────────────────────────────┐
│ Khung giờ được phép chụp   [06:00] – [22:00]                     │
│ Tránh khung cao điểm       [● Bật]                               │
│ Khung cao điểm             [11–13 ×] [17–19 ×] [+ Thêm]          │
│ Thời lượng tối thiểu       [60 phút ▾]                           │
│ Số yêu cầu tối đa/ngày     [2] mỗi cửa hàng                      │
│ Tần suất                   [Mỗi ngày ▾]                          │
│ Thời gian ân hạn           [30 phút]                             │
│ [ Lưu cấu hình ]                                                 │
└──────────────────────────────────────────────────────────────────┘
```

| Component           | Loại            | Nội dung                                            | Hành vi                                              |
| ------------------- | --------------- | --------------------------------------------------- | ---------------------------------------------------- |
| `AllowedHoursRange` | 2 select giờ    | Mặc định 06:00–22:00, lấy theo giờ mở cửa của chuỗi | —                                                    |
| `AvoidPeakToggle`   | switch          | Bật mặc định                                        | Tắt → cảnh báo "yêu cầu có thể rơi vào giờ cao điểm" |
| `PeakHourList`      | chip có nút xoá | Các khung cao điểm, mặc định 11–13 và 17–19         | `+ Thêm` mở ô chọn khung 1 giờ                       |
| `MinDurationSelect` | select số       | 30 / 60 / 90 / 120 phút                             | Chặn nếu yêu cầu gửi tay ngắn hơn giá trị này        |
| `MaxPerDayInput`    | input số        | 1–10, mặc định 2                                    | Vượt → chặn gửi tự động                              |
| `FrequencySelect`   | select          | Mỗi ngày / Cách ngày / Tắt                          | `Tắt` → không sinh yêu cầu tự động, chỉ còn gửi tay  |
| `GracePeriodInput`  | input số phút   | Mặc định 30                                         | Hết khung giờ + ân hạn mới tính `Không chụp`         |
| `SaveConfigButton`  | primary         | `Lưu cấu hình`                                      | Ghi `AuditLog`; toast                                |

**Quy tắc:**

- Cấu hình là mức chuỗi, áp dụng cho mọi cửa hàng. Override theo từng cửa hàng nằm ngoài phạm vi prototype.
- Yêu cầu gửi tay ở tab 1 cũng bị kiểm theo `MinDurationSelect` và `MaxPerDayInput`.
- `GracePeriod` là chỗ tránh phạt oan: hết giờ nhưng người gửi không có mặt vẫn có 30 phút trước khi ca thành `Không chụp`.

## C5 — Kiểm soát chất lượng (`CM-07`, `CM-08`)

**Mục đích:** kiểm tra chính AI và chính cửa hàng. Hai nửa của màn này.

### Nửa trên — tỷ lệ bác bỏ (`CM-07`)

```
┌──────────────────────────────────────────────────────────────────┐
│ Tỷ lệ bác bỏ cảnh báo                                            │
│ Cửa hàng │ Bác / Tổng │ Tỷ lệ │ Lý do phổ biến                   │
│ Store C  │ 14 / 100   │ 14%   │ AI nhận sai (9)                  │
│ Store A  │ 6 / 100    │ 6%    │ Hàng đã có sẵn (4)               │
└──────────────────────────────────────────────────────────────────┘
```

| Component            | Loại   | Nội dung                                      | Hành vi                                     |
| -------------------- | ------ | --------------------------------------------- | ------------------------------------------- |
| `DismissRateTable`   | bảng   | Cửa hàng, số bác, tổng, tỷ lệ, lý do phổ biến | Bấm dòng → drawer danh sách cảnh báo đã bác |
| `DismissedAlertList` | drawer | Ảnh + lý do + người bác + thời gian           | Bấm ảnh → lightbox                          |
| `ActionBar`          | nút    | `Chấm chéo cảnh báo này`                      | Chuyển sang nửa dưới                        |

### Nửa dưới — chấm chéo (`CM-08`)

```
┌──────────────────────────────────────────────────────────────────┐
│ Chấm chéo · ảnh ngẫu nhiên                       7/40 ô           │
├──────────────────────────────┬───────────────────────────────────┤
│ ┌──────────────────────────┐ │ H2·C2  Sting 330ml                │
│ │   ảnh kệ + overlay       │ │ AI: Trống   [✓ Đúng] [✗ Sai]      │
│ │   chọn ô bằng cách bấm   │ │ H2·C3  Sting 330ml                │
│ └──────────────────────────┘ │ AI: Đủ      [✓ Đúng] [✗ Sai]      │
├──────────────────────────────┴───────────────────────────────────┤
│ [ Gửi kết quả chấm ]                                             │
└──────────────────────────────────────────────────────────────────┘
```

| Component           | Loại          | Nội dung                                         | Hành vi                                                 |
| ------------------- | ------------- | ------------------------------------------------ | ------------------------------------------------------- |
| `RandomPhotoPicker` | nút           | `Lấy ảnh ngẫu nhiên`                             | Hệ thống chọn ảnh chưa từng chấm, ưu tiên ảnh đã bị bác |
| `CrossCheckCanvas`  | ảnh + overlay | Bấm ô để chọn ô cần chấm                         | Ô đã chấm có viền đậm                                   |
| `CellVerdictRow`    | danh sách     | Với mỗi ô: SKU, kết quả AI, 2 nút `Đúng` / `Sai` | Chọn 1; bắt buộc trước khi gửi                          |
| `ProgressCounter`   | text          | `7/40 ô`                                         | —                                                       |
| `SubmitButton`      | primary       | `Gửi kết quả chấm`                               | Tạo `CrossCheck`; toast `Đã ghi nhận 40 ô`              |
| `MinSampleNote`     | text nhỏ      | "Cần ≥ 30 ô chấm mới tính Trust Score"           | Hiện khi chưa đủ mẫu                                    |

### Quy tắc

- Mỗi ảnh chỉ chấm một lần cho mỗi người; không hiện lại ảnh đã chấm.
- Kết quả chấm chéo là **thành phần lớn nhất** của Trust Score; hai thành phần còn lại là tỷ lệ bác và tỷ lệ bỏ ca.
- Chưa đủ 30 ô → Trust Score hiện `—`, không hiện số gây hiểu nhầm.

---

## Bảng UC ↔ màn hình

| UC    | Màn                            |
| ----- | ------------------------------ |
| CM-01 | C1                             |
| CM-02 | C1 (cột coverage + cảnh báo ⚠) |
| CM-03 | C2                             |
| CM-04 | C1 (`TargetDialog`)            |
| CM-05 | C3                             |
| CM-06 | C4                             |
| CM-07 | C5 (nửa trên)                  |
| CM-08 | C5 (nửa dưới)                  |
