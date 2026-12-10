# UX — System Admin (quản trị hệ thống)

Vai trò: người dựng dữ liệu nền — cửa hàng, người dùng, kệ, QR, danh mục SKU, ngưỡng AI. Không tham gia vận hành hằng ngày.

| Thuộc tính    | Giá trị                                                                                                           |
| ------------- | ----------------------------------------------------------------------------------------------------------------- |
| Nền tảng      | Desktop web, tối thiểu 1280px                                                                                     |
| Điều hướng    | Sidebar: **Cửa hàng & người dùng** · **Kệ & QR** · **Danh mục SKU** · **Ngưỡng phân loại** · **Nhật ký thao tác** |
| Phạm vi       | Toàn hệ thống, mọi cửa hàng                                                                                       |
| Quy tắc chung | Mọi thao tác ghi đều vào `AuditLog`. Không có thao tác xoá cứng — chỉ `Ngừng hoạt động`                           |

Năm màn này là **thứ tự dựng dữ liệu**: A1 → A2 → A3 → (Planogram của Store Manager) → A4 → A5.

---

## A1 — Cửa hàng & người dùng (`SA-03`)

**Mục đích:** tạo cửa hàng trước, rồi tạo tài khoản gắn vào cửa hàng đó. Không có kệ nào tồn tại ngoài một cửa hàng.

### Bố cục

```
┌──────────────────────────────────────────────────────────────────┐
│ Cửa hàng & người dùng          [ + Thêm cửa hàng ]               │
├──────────────────────────────────────────────────────────────────┤
│ [ Cửa hàng ] [ Người dùng ]                                      │
├──────────────────────────────────────────────────────────────────┤
│ Mã     │ Tên            │ Địa chỉ        │ Kệ │ Trạng thái      │
│ ST-A   │ Circle K Q1    │ 12 Lê Lợi      │ 6  │ ● Hoạt động     │
│ ST-B   │ Circle K Q3    │ 90 Võ Văn Tần  │ 4  │ ● Hoạt động     │
│ ST-C   │ Circle K Q7    │ 5 Nguyễn Thị   │ 0  │ ● Ngừng         │
└──────────────────────────────────────────────────────────────────┘
```

### Tab Cửa hàng

| Component        | Loại        | Nội dung                                                | Hành vi                           |
| ---------------- | ----------- | ------------------------------------------------------- | --------------------------------- |
| `TabBar`         | 2 tab       | Cửa hàng / Người dùng                                   | Đổi bảng                          |
| `SearchInput`    | ô tìm       | Mã, tên, địa chỉ                                        | Debounce 300ms                    |
| `AddStoreButton` | primary     | `+ Thêm cửa hàng`                                       | Mở `StoreDialog`                  |
| `StoreTable`     | bảng        | Mã, tên, địa chỉ, số kệ, giờ mở cửa, trạng thái         | Bấm dòng → `StoreDetail`          |
| `StoreDialog`    | modal       | Mã (unique), tên, địa chỉ, giờ mở–đóng cửa, múi giờ     | `Lưu` → tạo; trùng mã → lỗi tại ô |
| `StoreDetail`    | panel phải  | Thông tin + danh sách người dùng thuộc cửa hàng + số kệ | `Sửa` mở lại dialog               |
| `DisableButton`  | nút đỏ nhạt | `Ngừng hoạt động`                                       | Xác nhận; chặn nếu còn ca đang mở |

### Tab Người dùng

| Component             | Loại        | Nội dung                                                                                                                                                        | Hành vi                                         |
| --------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `UserTable`           | bảng        | Email, tên, vai trò, cửa hàng, trạng thái, đăng nhập cuối                                                                                                       | Bấm dòng → panel sửa                            |
| `AddUserButton`       | primary     | `+ Thêm người dùng`                                                                                                                                             | `UserDialog`                                    |
| `UserDialog`          | modal       | Email, tên, vai trò (select: Store Staff / Store Manager / Chain Manager / System Admin), cửa hàng (select, ẩn với Chain Manager và System Admin), mật khẩu tạm | `Lưu`                                           |
| `RoleSelect`          | select      | 4 vai trò                                                                                                                                                       | Đổi vai trò → ẩn/hiện ô cửa hàng                |
| `ResetPasswordButton` | nút         | `Đặt lại mật khẩu`                                                                                                                                              | Sinh mật khẩu tạm, hiện một lần                 |
| `DeactivateButton`    | nút đỏ nhạt | `Ngừng hoạt động`                                                                                                                                               | Không xoá tài khoản; dữ liệu lịch sử giữ nguyên |

### Ràng buộc

- Store Staff và Store Manager **bắt buộc** có cửa hàng. Chain Manager và System Admin không gắn cửa hàng.
- Không cho ngừng hoạt động cửa hàng khi còn kệ đang hoạt động — phải xử lý kệ trước.
- Mọi thay đổi vai trò/cửa hàng ghi `AuditLog` với giá trị trước và sau.

---

## A2 — Kệ & QR (`SA-01`)

**Mục đích:** khai báo kệ vật lý, in QR dán lên kệ, xác nhận đã dán 4 corner marker.

### Bố cục

```
┌──────────────────────────────────────────────────────────────────┐
│ Kệ & QR        [Cửa hàng: Store A ▾]        [ + Thêm kệ ]        │
├──────────────────────────────────────────────────────────────────┤
│ Mã kệ │ Tên        │ Số ô │ QR            │ Góc │ Trạng thái     │
│ SH-01 │ Kệ mát 1   │ 12   │ [Xem] [In]    │ ✓4  │ ● Hoạt động    │
│ SH-02 │ Kệ khô 1   │ 24   │ [Xem] [In]    │ ✓4  │ ● Hoạt động    │
│ SH-03 │ Kệ mát 2   │ 0    │ [Xem] [In]    │ ✗0  │ ● Nháp         │
└──────────────────────────────────────────────────────────────────┘
```

### Component

| Component           | Loại         | Nội dung                                          | Hành vi                                                     |
| ------------------- | ------------ | ------------------------------------------------- | ----------------------------------------------------------- |
| `StoreSelect`       | select       | Bắt buộc chọn cửa hàng                            | Đổi → nạp kệ của cửa hàng                                   |
| `AddShelfButton`    | primary      | `+ Thêm kệ`                                       | `ShelfDialog`                                               |
| `ShelfTable`        | bảng         | Mã, tên, số ô, QR, số góc đã dán, trạng thái      | Dòng → panel phải                                           |
| `ShelfDialog`       | modal        | Mã kệ (unique trong cửa hàng), tên, mô tả vị trí  | `Lưu` → sinh QR code (nội dung = `shelf_id`)                |
| `QrViewButton`      | nút          | `Xem`                                             | Modal QR lớn, kèm mã kệ dạng chữ (phòng QR hỏng)            |
| `QrPrintButton`     | nút          | `In`                                              | Mở trang in A6: QR + mã kệ + tên cửa hàng. Một trang mỗi kệ |
| `CornerMarkerCheck` | checkbox 4 ô | Góc trên-trái / trên-phải / dưới-trái / dưới-phải | Tick đủ 4 → kệ chuyển `Hoạt động`                           |
| `CornerGuideImage`  | hình         | Hướng dẫn dán marker đúng vị trí                  | —                                                           |
| `StatusBadge`       | pill         | `Nháp` (chưa đủ 4 góc) / `Hoạt động` / `Ngừng`    | —                                                           |

### Quy tắc

- Kệ chưa tick đủ 4 corner marker → trạng thái `Nháp`, **không xuất hiện** trong danh sách ca của nhân viên.
- In lại QR dùng cùng mã; không sinh mã mới (tránh nhãn cũ mất hiệu lực).
- Số ô của kệ do planogram quyết định, không nhập tay ở đây.

---

## A3 — Danh mục SKU (`SA-02`)

**Mục đích:** mỗi SKU phải có ít nhất một ảnh mẫu, nếu không AI không so được `wrong_product`.

### Bố cục

```
┌──────────────────────────────────────────────────────────────────┐
│ Danh mục SKU   🔍 [tên, mã, barcode]   [ Import CSV ] [ + Thêm ]  │
├──────────────────────────────────────────────────────────────────┤
│ Mã      │ Barcode        │ Tên              │ Nhóm  │ Ảnh │ TT   │
│ 303552  │ 8938529017082  │ Sting 330ml      │ Nước  │ 3   │ ●    │
│ 304336  │ 8938543817323  │ Number 1         │ Nước  │ 0 ⚠ │ ●    │
└──────────────────────────────────────────────────────────────────┘
```

### Component

| Component                | Loại         | Nội dung                                       | Hành vi                                                                                                               |
| ------------------------ | ------------ | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `SearchInput`            | ô tìm        | Tên, mã, barcode                               | Debounce 300ms                                                                                                        |
| `AddSkuButton`           | primary      | `+ Thêm SKU`                                   | `SkuDialog`                                                                                                           |
| `SkuTable`               | bảng         | Mã, barcode, tên, nhóm, số ảnh mẫu, trạng thái | Dòng → `SkuDetail`                                                                                                    |
| `SkuDialog`              | modal        | Barcode (quét), tên, nhóm, đơn vị              | Barcode không gõ tay; `Lưu` bị chặn khi chưa quét                                                                     |
| `ReferencePhotoUploader` | vùng kéo thả | Nhiều ảnh; ảnh đầu tiên là ảnh chính           | Kéo hoặc bấm chọn; mỗi ảnh có nút xoá                                                                                 |
| `PhotoThumbGrid`         | lưới ảnh     | Ảnh mẫu, bấm để xem lớn                        | —                                                                                                                     |
| `MissingPhotoBadge`      | chip vàng    | `Thiếu ảnh`                                    | Hiện khi số ảnh = 0                                                                                                   |
| `ImportCsvButton`        | nút outline  | `Import CSV`                                   | Nhận `code,barcode,name,group,volume`; dòng sai checksum, trùng barcode hoặc trùng mã bị bỏ qua, toast báo số thêm/bỏ |
| `ScanButton`             | nút outline  | `Quét` cạnh ô barcode                          | Mở khung quét; nhận mã rồi tự điền, không cho nhập tay                                                                |

### Quy tắc

- SKU chưa có ảnh mẫu bị **cảnh báo**, không bị chặn — nhưng planogram chứa SKU đó sẽ hiện cảnh báo "AI không kiểm được sai SKU".
- Xoá SKU đang được dùng trong planogram → chặn, gợi ý `Ngừng hoạt động`.
- Barcode trùng → chặn lưu.
- Barcode là **định danh**, không gõ tay và không sửa sau khi tạo: quét bằng camera, kiểm check digit chuẩn GS1 (GTIN-8/12/13/14).

---

## A4 — Ngưỡng phân loại (`SA-04`)

**Mục đích:** chỉnh ngưỡng phân loại của AI.

Sidebar nhóm **CẤU HÌNH**. Nhật ký là màn riêng **A5**: A4 là config (có ghi, ảnh hưởng hành vi hệ thống), A5 là log (chỉ đọc, chỉ tra cứu).

### Màn hình

```
┌──────────────────────────────────────────────────────────────────┐
│ Ngưỡng phân loại AI                                              │
│ Độ tin cậy tối thiểu để tự sinh task   [0.75] ──●────  60–95%   │
│ Diện tích ô tối thiểu để phân tích     [2.0 %] ──●───            │
│ Số ô tối đa mỗi ảnh                    [80]                      │
│ [ Lưu ngưỡng ]                                                   │
└──────────────────────────────────────────────────────────────────┘
```

| Component         | Loại              | Nội dung                                                              | Hành vi                                        |
| ----------------- | ----------------- | --------------------------------------------------------------------- | ---------------------------------------------- |
| `ThresholdSlider` | slider + input số | 0.60–0.95                                                             | Kéo hoặc gõ; hai bên đồng bộ                   |
| `MinAreaInput`    | input số          | % diện tích khung ảnh                                                 | —                                              |
| `MaxCellsInput`   | input số          | Giới hạn số ô xử lý mỗi ảnh                                           | —                                              |
| `SaveButton`      | primary           | `Lưu ngưỡng`                                                          | Lưu + ghi `AuditLog` kèm giá trị cũ/mới; toast |
| `ImpactNote`      | text nhỏ          | "Hạ ngưỡng → nhiều cảnh báo tự sinh hơn, nhiều việc hơn cho cửa hàng" | —                                              |

### Quy tắc

- Sửa ngưỡng ảnh hưởng **cảnh báo mới**, không hồi tố cảnh báo cũ.

---

## A5 — Nhật ký thao tác (`SA-04`)

**Mục đích:** tra vết thao tác trên hệ thống.

Sidebar nhóm **GIÁM SÁT**. Chỉ đọc.

### Màn hình

```
┌──────────────────────────────────────────────────────────────────┐
│ Nhật ký thao tác   [Người ▾] [Hành động ▾] [01/12–07/12 ▾] [CSV] │
├──────────────────────────────────────────────────────────────────┤
│ Thời gian        │ Người        │ Hành động       │ Đối tượng    │
│ 07/12 09:12:04   │ Nguyen A     │ Bác cảnh báo    │ Alert #2291  │
│ 07/12 08:40:11   │ Tran B       │ Publish planogram│ Shelf SH-01 │
└──────────────────────────────────────────────────────────────────┘
```

| Component         | Loại        | Nội dung                                                       | Hành vi                                   |
| ----------------- | ----------- | -------------------------------------------------------------- | ----------------------------------------- |
| `ActorFilter`     | select      | Tất cả / từng người                                            | Lọc                                       |
| `ActionFilter`    | select      | Bác cảnh báo / Xác nhận / Publish / Giao việc / Sửa ngưỡng / … | Lọc                                       |
| `DateRangePicker` | select ngày | 7 ngày mặc định                                                | Lọc                                       |
| `LogTable`        | bảng        | Thời gian, người, hành động, đối tượng                         | Bấm dòng → drawer chi tiết JSON trước/sau |
| `ExportCsvButton` | nút outline | `CSV`                                                          | Tải file theo bộ lọc hiện tại             |
| `Pagination`      | phân trang  | 50 dòng/trang                                                  | —                                         |

### Quy tắc

- Nhật ký chỉ đọc, không sửa, không xoá; màn A5 không có nút ghi.

---

## Bảng UC ↔ màn hình

| UC    | Màn                        |
| ----- | -------------------------- |
| SA-01 | A2                         |
| SA-02 | A3                         |
| SA-03 | A1                         |
| SA-04 | A4 (ngưỡng) · A5 (nhật ký) |

## Thứ tự dựng dữ liệu để demo

1. A1: tạo 3 cửa hàng + tài khoản.
2. A2: tạo kệ, tick 4 góc, in QR.
3. A3: nhập SKU + ảnh mẫu (hoặc import CSV).
4. Store Manager M7: import/tạo planogram, publish.
5. Store Manager M8: tạo ca.
6. A4 và A5: để mặc định, chỉ mở khi được hỏi.
