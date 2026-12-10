# UX — Store Staff (nhân viên cửa hàng)

Vai trò: nhân viên ca, đứng kệ, tay bẩn, một tay cầm điện thoại. Toàn bộ tương tác phải làm được **bằng một ngón tay, dưới 15 giây**.

| Thuộc tính         | Giá trị                                                                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Nền tảng prototype | Mobile web responsive, khung 360–430px (register ghi "Mobile Web"). `apps/mobile` (Expo) là phương án khác — chọn web vì mentor mở link là xem được, không cần cài build |
| Yêu cầu kỹ thuật   | Camera live bắt buộc HTTPS (`getUserMedia`). Không dùng thư viện ảnh — register yêu cầu ảnh chụp trực tiếp                                                               |
| Ngôn ngữ           | Tiếng Việt, nhãn ngắn. Không dùng từ kỹ thuật trên UI                                                                                                                    |
| Theme              | Dashboard dark: nền `#202634`, surface `#293042`, primary `#3F80EA`, Poppins 13.2px/400, nút 500                                                                         |
| Điều hướng         | Bottom tab 4 mục: **Ca** · **Chụp** · **Cảnh báo** · **Việc**                                                                                                            |

## Bảng màu trạng thái ô (dùng chung toàn bộ màn hình)

| Trạng thái                     | Màu       | Hex       |
| ------------------------------ | --------- | --------- |
| `stocked` — có hàng            | xanh lá   | `#4BBF73` |
| `low_stock` — sắp hết          | vàng      | `#CC8B37` |
| `empty` — trống                | đỏ        | `#D9534F` |
| `wrong_product` — sai SKU      | xanh cyan | `#1F9BCF` |
| `not_checked` — không đọc được | xám       | `#7F838E` |

> Cyan thay cho "tím" trong `UseCase-Flow-Entity.md` §6 vì DESIGN.md không có tím.

---

## S1 — Ca kiểm tra (`SS-01`)

**Mục đích:** nhân viên biết hôm nay phải chụp kệ nào, trong khung giờ nào.

### Bố cục

```
┌─────────────────────────────┐
│ ☰  Ca kiểm tra        🔔  👤 │  AppBar
├─────────────────────────────┤
│  [ Hôm nay ] [ Tuần này ]    │  Segment
├─────────────────────────────┤
│ ┌─────────────────────────┐ │
│ │ Ca định kỳ · 08:00–10:00│ │
│ │ Kệ 1, 2, 3      ● Chưa  │ │
│ │ 0/3 kệ chụp             │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ ⚡ Đột xuất · còn 2g15p  │ │
│ │ Kệ 4            ● Chưa  │ │
│ └─────────────────────────┘ │
│                             │
│                    ( + Chụp)│  FAB
└─────────────────────────────┘
```

### Component

| Component        | Loại          | Nội dung                                                          | Hành vi khi bấm                                                          |
| ---------------- | ------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `AppBar`         | thanh trên    | Tiêu đề "Ca kiểm tra", chuông thông báo, avatar                   | Chuông → sheet thông báo (task mới, ca bị nhắc). Avatar → menu Đăng xuất |
| `SegmentControl` | 2 tab         | Hôm nay / Tuần này                                                | Đổi bộ dữ liệu, giữ nguyên vị trí cuộn                                   |
| `RoundCard`      | card bấm được | Tên ca, khung giờ, danh sách kệ, trạng thái, tiến độ `0/3`        | Bấm → **S2** với ngữ cảnh ca. Card đột xuất có viền primary + countdown  |
| `StatusPill`     | badge nhỏ     | `Chưa chụp` xám, `Đang làm` vàng, `Đã xong` xanh, `Không chụp` đỏ | —                                                                        |
| `CountdownBadge` | text đếm      | `còn 2g15p`, dưới 30 phút chuyển đỏ nhấp nháy                     | Hết giờ → pill tự đổi `Không chụp` khi refresh                           |
| `FAB "Chụp"`     | nút tròn nổi  | Icon camera                                                       | → **S2** không kèm ca (chụp tự do)                                       |
| `EmptyState`     | khối rỗng     | "Hôm nay chưa có ca nào được giao" + nút `Chụp tự do`             | → S2                                                                     |
| `PullToRefresh`  | cử chỉ        | —                                                                 | Tải lại danh sách ca                                                     |

### Trạng thái

- **Loading:** 3 skeleton card.
- **Lỗi mạng:** banner đỏ trên cùng, "Không tải được ca. Kéo để thử lại", dữ liệu cũ giữ nguyên.
- **Ngoại tuyến:** banner xám "Đang ngoại tuyến — ảnh chụp sẽ phải gửi lại". Camera vẫn chạy (`getUserMedia` là cục bộ), chỉ bước gửi thất bại.

---

## S2 — Quét QR & Chụp (`SS-02`)

**Mục đích:** xác định đúng kệ rồi chụp. Hai bước, không có bước thứ ba.

### Bố cục — bước 1: quét

```
┌─────────────────────────────┐
│ ✕   Quét mã QR trên kệ   🔆 │
│                             │
│      ┌───────────────┐      │
│      │               │      │  khung quét
│      │   [ QR ]      │      │
│      └───────────────┘      │
│                             │
│  Đưa mã QR vào giữa khung   │
│                             │
│      [ Nhập mã kệ ]         │
└─────────────────────────────┘
```

### Bố cục — bước 2: chụp

```
┌─────────────────────────────┐
│ ✕   Kệ 3 · Tầng 2      🔆   │
├─────────────────────────────┤
│  ┌───────────────────────┐  │
│  │  ∟                  ∟ │  │  4 góc hướng dẫn
│  │      [ ảnh live ]     │  │
│  │  ∟                  ∟ │  │
│  └───────────────────────┘  │
│  Đưa toàn bộ kệ vào khung   │
│  Kệ 2/3 trong ca            │
├─────────────────────────────┤
│  [Chọn kệ khác]      ( ◉ )  │
└─────────────────────────────┘
```

### Component

| Component         | Loại             | Nội dung                             | Hành vi                                                            |
| ----------------- | ---------------- | ------------------------------------ | ------------------------------------------------------------------ |
| `Scanner`         | vùng camera full | Khung ngắm, đèn pin                  | Quét được QR → rung 1 nhịp + tiếng bíp → chuyển bước 2             |
| `TorchToggle`     | icon             | Bật/tắt đèn                          | —                                                                  |
| `ManualCodeInput` | link mở sheet    | "Nhập mã kệ"                         | Sheet: ô text + `Xác nhận`. Dùng khi QR hỏng (bắt buộc, xem §Biên) |
| `CameraPreview`   | camera live      | Tên kệ, số thứ tự trong ca           | —                                                                  |
| `CornerGuide`     | overlay 4 góc    | Khung hướng dẫn khớp 4 corner marker | —                                                                  |
| `CaptureButton`   | nút tròn lớn     | Icon chụp                            | Chụp → preview 0.8s → màn "Đang gửi…" → **S3**                     |
| `ShelfPicker`     | sheet danh sách  | Các kệ trong ca + trạng thái         | Chọn kệ → quay lại bước 2                                          |
| `Counter`         | text             | `Kệ 2/3 trong ca`                    | Ẩn khi chụp tự do                                                  |

### Ràng buộc (quan trọng)

- **Không có nút "Chọn ảnh từ thư viện".** Register yêu cầu ảnh chụp trực tiếp, có timestamp máy chủ.
- Ảnh chỉ được gửi khi: đã quét QR **hoặc** đã nhập mã kệ. Không cho chụp vô danh.
- **Biên:** QR hỏng/không có → `Nhập mã kệ` (gõ tay, autocomplete theo kệ của cửa hàng). Thiếu đường này thì nhân viên bị tính "không chụp" oan.
- **Biên:** từ chối quyền camera → màn hướng dẫn "Cấp quyền camera trong Cài đặt trình duyệt" + nút `Thử lại`.
- **Biên:** mất mạng khi gửi → giữ ảnh trong bộ nhớ trang, hiện nút `Gửi lại`. Đóng ứng dụng thì mất ảnh. Hàng đợi ngoại tuyến **ngoài phạm vi prototype** — không UC nào yêu cầu.

---

## S3 — Kết quả phân tích (`SS-03`)

**Mục đích:** nhân viên thấy máy đọc được gì, nhưng **không bị chặn** — vẫn châm được ngay trong lúc chờ.

### Bố cục

```
┌─────────────────────────────┐
│ ←  Kệ 3 · v3        [Đang châm]│
├─────────────────────────────┤
│ ┌─────────────────────────┐ │
│ │   ảnh kệ + lưới màu     │ │
│ │   ██ ██ ░░ ██           │ │
│ │   ██ ░░ ██ ░░           │ │
│ └─────────────────────────┘ │
│ ● xanh 12  ● đỏ 3  ● cyan 1 │  legend
├─────────────────────────────┤
│ 3 ô cần xử lý               │
│ ┌─────────────────────────┐ │
│ │ H2·C2  Sting 330ml  Trống│ │
│ │           [Châm] [Hết kho]│ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ H3·C1  Number 1  Sai SKU│ │
│ └─────────────────────────┘ │
├─────────────────────────────┤
│    [ Châm tất cả ]          │
└─────────────────────────────┘
```

### Component

| Component         | Loại          | Nội dung                                                                                 | Hành vi                                 |
| ----------------- | ------------- | ---------------------------------------------------------------------------------------- | --------------------------------------- |
| `Header`          | thanh trên    | Nút quay lại, tên kệ, version planogram (`v3`)                                           | —                                       |
| `ShelfPhoto`      | ảnh + overlay | Ảnh kệ, mỗi ô một khung màu theo bảng trạng thái                                         | Chạm vào ô → `CellDetailSheet`          |
| `CellDetailSheet` | bottom sheet  | Vị trí `H2·C2`, SKU kỳ vọng, ảnh mẫu SKU, trạng thái, độ tin cậy `82%`, ảnh gốc phóng to | Nút `Châm ô này` → **S5** với ô đó      |
| `Legend`          | hàng chip màu | 5 trạng thái + số lượng                                                                  | —                                       |
| `IssueList`       | danh sách     | Mỗi dòng: vị trí, tên SKU, trạng thái, 2 nút nhỏ                                         | `Châm` → S5 · `Hết kho` → modal báo hết |
| `PrimaryCTA`      | nút lớn       | `Châm tất cả`                                                                            | → **S5** với toàn bộ ô lỗi đang chọn    |
| `PendingBadge`    | chip vàng     | `Chờ quản lý duyệt` (chỉ ô confidence thấp)                                              | Không chặn nút nào                      |
| `TaskBadge`       | chip xanh     | `Đã tạo việc` khi alert confidence cao                                                   | —                                       |

### Quy tắc hiển thị

- **Nút `Châm` luôn bấm được**, kể cả khi đang phân tích hoặc đang chờ duyệt. Đây là điểm khác biệt cốt lõi so với quy trình "nhận task rồi mới làm".
- Ô `not_checked` hiện xám, không có nút hành động, có ghi chú "chụp lại nếu cần".
- Khi phân tích xong: cập nhật ảnh + danh sách tại chỗ, không điều hướng lại.
- **`low_stock` không suy ra từ ảnh.** Nó cần dữ liệu bán hàng (`Max_Shelf − Sold_Since_Last_Fill`), mà prototype không có POS. Vẫn giữ đủ 5 trạng thái theo register bằng cách seed sẵn 1–2 ô `low_stock` trong dữ liệu mẫu.

### Trạng thái

- **Đang phân tích:** ảnh mờ 40% + skeleton cho legend và danh sách + dòng "Đang phân tích…". Nút `Châm tất cả` vẫn hiện.
- **Phân tích lỗi:** banner "Không phân tích được ảnh này" + `Chụp lại`. Ảnh vẫn được lưu, ô chuyển `not_checked`.
- **Không có ô lỗi:** màn xanh "Kệ đạt chuẩn" + nút `Chụp kệ tiếp`.

---

## S4 — Cảnh báo (`SS-04` + `SS-05`)

**Mục đích:** xem lại toàn bộ việc còn dở. Danh sách và chi tiết nằm cùng một màn (theo §7a của `UseCase-Flow-Entity.md`).

### Bố cục

```
┌─────────────────────────────┐
│ ☰  Cảnh báo            🔍   │
├─────────────────────────────┤
│ [Cần xử lý] [Đã xong]       │
│ (Tất cả)(Trống)(Sai SKU)(Chờ)│  filter chips
├─────────────────────────────┤
│ ┌────┬────────────────────┐ │
│ │ ảnh│ Kệ 3 · H2·C2        │ │
│ │    │ Sting 330ml         │ │
│ │    │ ● Trống · 09:12     │ │
│ └────┴────────────────────┘ │
│ ┌────┬────────────────────┐ │
│ │ ảnh│ Kệ 1 · H3·C1        │ │
│ │    │ Number 1            │ │
│ │    │ ● Sai SKU · [Chờ]   │ │
│ └────┴────────────────────┘ │
└─────────────────────────────┘
```

Bấm một dòng → màn chi tiết cùng cấp:

```
┌─────────────────────────────┐
│ ←  Cảnh báo · Kệ 3 H2·C2    │
├─────────────────────────────┤
│ ┌─────────────────────────┐ │
│ │  ảnh + overlay, ô lỗi   │ │
│ │  được khoanh đậm        │ │
│ └─────────────────────────┘ │
│ Sting 330ml · số lượng 0/4    │
│ Mất hàng từ: 09:12 · 2 giờ  │
├─────────────────────────────┤
│ Lịch sử ô này               │
│ 09:12 Trống  08:40 Đủ       │
├─────────────────────────────┤
│ [ Châm ngay ] [ Báo hết kho ]│
└─────────────────────────────┘
```

### Component

| Component      | Loại            | Nội dung                                                       | Hành vi                 |
| -------------- | --------------- | -------------------------------------------------------------- | ----------------------- |
| `TabBar`       | 2 tab           | Cần xử lý / Đã xong                                            | Lọc danh sách           |
| `FilterChips`  | chip cuộn ngang | Tất cả, Trống, Sai SKU, Chờ duyệt                              | Chọn 1, đổi màu primary |
| `AlertRow`     | dòng danh sách  | Thumbnail crop ô lỗi, vị trí, SKU, trạng thái, giờ             | Bấm → chi tiết          |
| `AlertDetail`  | màn con         | Ảnh + overlay, SKU, số lượng hiện tại/kỳ vọng, thời gian trống | —                       |
| `HistoryList`  | danh sách nhỏ   | Các lần đọc gần nhất của ô, dạng timeline                      | —                       |
| `ActionBar`    | 2 nút dính đáy  | `Châm ngay` (primary), `Báo hết kho` (outline)                 | → S5 / modal báo hết    |
| `PendingBadge` | chip            | `Chờ duyệt`                                                    | Chỉ hiển thị, không bấm |

### Trạng thái

- **Rỗng:** "Không còn cảnh báo nào" + icon check xanh.
- **Rỗng tab Đã xong:** "Chưa có việc nào hoàn thành hôm nay".

---

## S5 — Châm hàng & After-photo (`SS-06` + `SS-07`)

**Mục đích:** chụp lại ô vừa châm để task tự đóng. Không có bước nghiệm thu của người.

### Bố cục

```
┌─────────────────────────────┐
│ ←  Kệ 3 · H2·C2             │
├─────────────────────────────┤
│ Sting 330ml                 │
│ Số lượng 0/4 · cần châm       │
├─────────────────────────────┤
│  ┌───────────────────────┐  │
│  │      [ camera ]        │  │
│  └───────────────────────┘  │
│                             │
│   Chụp lại ô này khi đã đủ  │
├─────────────────────────────┤
│  [ Chụp after-photo ]       │
│  [ Báo hết kho sau ]        │
└─────────────────────────────┘
```

Sau khi chụp:

| Kết quả         | Màn hình                                 | Nút                    |
| --------------- | ---------------------------------------- | ---------------------- |
| Đạt (`stocked`) | Nền xanh, "Đã hoàn thành", task đóng     | `Ô tiếp theo` / `Xong` |
| Chưa đạt        | Nền vàng, lý do "Còn 2 ô trống ở hàng 2" | `Chụp lại`             |
| Không đọc được  | Nền xám, "Ảnh chưa rõ, chụp lại giúp"    | `Chụp lại`             |

### Component

| Component       | Loại         | Nội dung                                            | Hành vi                                  |
| --------------- | ------------ | --------------------------------------------------- | ---------------------------------------- |
| `CellContext`   | khối đầu     | SKU, số lượng hiện tại/kỳ vọng, trạng thái trước đó | —                                        |
| `CameraInline`  | camera live  | Khung hướng dẫn cho đúng ô (không phải cả kệ)       | —                                        |
| `CaptureButton` | nút lớn      | `Chụp after-photo`                                  | Gửi → chờ chấm (2–5s) → hiện kết quả     |
| `ResultPanel`   | khối kết quả | Icon + câu kết luận + lý do nếu chưa đạt            | `Chụp lại`                               |
| `BackroomSheet` | bottom sheet | SKU, số lượng đề nghị (stepper), ghi chú            | `Gửi` → toast "Đã ghi nhận, chờ quản lý" |
| `NextButton`    | nút          | `Ô tiếp theo (2/3)`                                 | Sang ô lỗi kế tiếp, không về danh sách   |

### Ràng buộc

- Không có task vẫn chụp được: hệ thống ghi `Capture` mới, nối vào ô; task mở (nếu có) tự đóng.
- Task **chỉ đóng khi ảnh đạt**. Ảnh chưa đạt thì task mở lại, không có nút "bỏ qua".
- Báo hết kho **không** đóng task — nó tạo `PurchaseNeed` và giữ task mở.

---

## Biên & trạng thái lỗi toàn cục

| Tình huống               | Hành vi                                                                                      |
| ------------------------ | -------------------------------------------------------------------------------------------- |
| Mất mạng khi chụp        | Giữ ảnh trong bộ nhớ trang + nút `Gửi lại`; đóng app thì mất. Không làm hàng đợi ngoại tuyến |
| Mất mạng khi xem kết quả | Hiện dữ liệu cache + banner "Số liệu có thể cũ"                                              |
| Camera bị từ chối        | Màn hướng dẫn cấp quyền + nút thử lại                                                        |
| Điện thoại xoay ngang    | Khoá dọc                                                                                     |
| Chữ trên kệ quá nhỏ      | Không xử lý ở UI — là ngưỡng của AI, xem `SA-04`                                             |

## Bảng UC ↔ màn hình

| UC    | Màn                     |
| ----- | ----------------------- |
| SS-01 | S1                      |
| SS-02 | S2                      |
| SS-03 | S3                      |
| SS-04 | S4 (danh sách)          |
| SS-05 | S4 (chi tiết + overlay) |
| SS-06 | S5                      |
| SS-07 | S5 (modal báo hết kho)  |
