# UX — Store Staff Mobile (`apps/mobile` · React Native / Expo)

Tài liệu thiết kế UX chi tiết cho ứng dụng **Store Staff** trên **React Native (`apps/mobile`)**, tối ưu theo tiêu chí: **nhanh gọn, ít chạm, thao tác một tay, dễ dùng ngoài cửa hàng** (không thêm trang trí hay biểu đồ phức tạp).

> Tài liệu này kế thừa nghiệp vụ từ [UX-Store-Staff.md](./UX-Store-Staff.md) và áp dụng toàn bộ các cải tiến từ [ux-audit-staff-mobile-2026-12-11.md](../../ux-audit-staff-mobile-2026-12-11.md).

---

## 1. Thông số nền tảng & Nguyên tắc thao tác

| Thuộc tính          | Quy chuẩn                                                                                                                                                                                                                                                                                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nền tảng đích       | Native Mobile — `apps/mobile` (React Native `0.88`, Expo SDK `58`, Expo Router)                                                                                                                                                                                                                                                                               |
| UI Kit & Styling    | **`gluestack-ui v5`** (copy-paste vào `src/components/ui/`) + **NativeWind v5 (Tailwind CSS v4)** cho các UI chuẩn mở rộng lâu dài (`Button`, `Input`, `Badge`, `Toast`, `Card`, `Actionsheet`...). Giữ component chuyên dụng cho Camera (`expo-camera`) & `ShelfGrid` 3×4                                                                                    |
| Đối tượng dùng      | Nhân viên cửa hàng (`STORE_STAFF`), đứng/đi lại giữa các kệ, cầm điện thoại **một tay**, thao tác lặp lại nhiều lần mỗi ca (< 15 giây/tác vụ)                                                                                                                                                                                                                 |
| Vùng chạm tối thiểu | Mọi nút bấm, stepper, icon đóng phải đạt tối thiểu **44×44pt** (iOS) / **48×48dp** (Android); nút phụ dùng thêm `hitSlop={10}`                                                                                                                                                                                                                                |
| Điều hướng          | **Bottom Tab 2 mục**: **Ca** · **Cần xử lý**, camera mở dạng **full-screen modal** (`/(app)/capture`) + **Expo Router Stack** chuẩn trong từng tab (hỗ trợ swipe-back iOS & nút Back cứng Android)                                                                                                                                                            |
| Camera & Ảnh        | Dùng `expo-camera` chụp trực tiếp (bắt buộc ảnh live có timestamp máy chủ, **không** chọn ảnh từ thư viện). Hỗ trợ `expo-haptics` khi quét QR / chụp. **Tối ưu ảnh an toàn cho Computer Vision:** chỉ resize cạnh dài tối đa `1920–2048px` (giữ nguyên nếu nhỏ hơn) và nén JPEG `0.85–0.90` để giảm dung lượng upload mà **không làm vỡ nét hay mờ nhãn SKU** |
| Nguyên tắc Clean UI | **Bớt chữ tối đa (kiểu YouTube / Google):** Các nút to, nút nổi (FAB), nút chụp và thao tác phụ ưu tiên **icon rõ nghĩa** (không nhồi chữ mô tả dài); bỏ các câu hướng dẫn thừa trên viewfinder. Mọi nút icon-only bắt buộc có `accessibilityLabel` + `accessibilityRole="button"`                                                                            |
| Safe Area & A11y    | Bọc header/bottom bar bằng `useSafeAreaInsets()` ở mọi màn hình (đặc biệt M2, M5 full-screen) để tránh tai thỏ/Dynamic Island (iOS) và thanh cử chỉ (Android). Kiểm soát `maxFontSizeMultiplier` trên ô lưới 3×4 để không vỡ layout                                                                                                                           |
| Theme (`DESIGN.md`) | Dark Dashboard: nền `#202634`, surface/card `#293042`, elevated `#343A4B`, primary `#3F80EA`, font `Poppins` (`400` body, `500` tiêu đề/nút/badge, `700` chỉ dùng cho header bảng nếu có). Icon `lucide-react-native` kích thước `20–22dp`, `strokeWidth={2}`                                                                                                 |
| Ngôn ngữ            | Tiếng Việt ngắn gọn, sát ngôn ngữ vận hành cửa hàng (`Ca`, `Chụp`, `Châm ngay`, `Hết kho`, `Đạt chuẩn`)                                                                                                                                                                                                                                                       |
| Hướng màn hình      | Khóa dọc (`portrait`)                                                                                                                                                                                                                                                                                                                                         |

---

## 2. Bảng màu & Ký hiệu trạng thái ô (dùng chung)

Để nhân viên nhận diện nhanh dưới ánh đèn cửa hàng chói và tránh phụ thuộc hoàn toàn vào màu sắc, mỗi ô trên `ShelfGrid` luôn đi kèm **màu + ký hiệu góc ô**:

| Trạng thái      | Nhãn UI       | Màu       | Hex       | Ký hiệu góc ô |
| --------------- | ------------- | --------- | --------- | ------------- |
| `stocked`       | Đủ hàng       | Xanh lá   | `#4BBF73` | `✓`           |
| `low_stock`     | Sắp hết       | Vàng      | `#CC8B37` | `!`           |
| `empty`         | Trống         | Đỏ        | `#D9534F` | `×`           |
| `wrong_product` | Sai SKU       | Xanh cyan | `#1F9BCF` | `?`           |
| `not_checked`   | Chưa đọc được | Xám       | `#7F838E` | `—`           |

---

## 3. Cấu trúc điều hướng (Expo Router)

```text
apps/mobile/src/app/
├── (auth)/
│   └── login.tsx                 # M0: Đăng nhập
└── (app)/
    ├── _layout.tsx               # Auth guard (expo-secure-store) + Stack gốc
    ├── (tabs)/
    │   ├── _layout.tsx           # Bottom Tab Bar 2 mục: Ca | Cần xử lý
    │   ├── index.tsx             # M1: Ca kiểm tra (màn hình mặc định khi mở app)
    │   └── tasks/
    │       ├── index.tsx         # M4: Danh sách Cần xử lý / Đã xong
    │       └── [taskId].tsx      # M4-Detail: Chi tiết ô lỗi + Lịch sử
    ├── capture.tsx               # M2: Camera hợp nhất QR + Chụp kệ (full-screen modal)
    ├── analysis/
    │   └── [captureId].tsx       # M3: Kết quả phân tích + ShelfGrid 3×4
    └── restock.tsx               # M5: Camera xác nhận Châm hàng (mở trực tiếp, full-screen modal)
```

### Quy tắc điều hướng

- **Mở app đã đăng nhập:** Vào thẳng **M1 (`Ca`)**.
- **Không tự viết `handleBack()`:** Mọi màn hình con dùng `router.back()` / Expo Router Stack chuẩn để cử chỉ vuốt quay lại hoạt động tự nhiên.
- **Bỏ tab `Việc` riêng biệt:** Gộp `Cảnh báo` và `Việc` thành một tab duy nhất **`Cần xử lý`** để không trùng dữ liệu.

### Quản lý vòng đời màn hình, Refresh & Clear State khi chuyển screen

Vì React Native / Expo Router giữ các màn hình trong Stack và Bottom Tab ở trạng thái mounted (không tự hủy như tải lại trang web), bắt buộc phải xử lý dọn state và đóng overlay khi chuyển màn hình để **tránh lỗi component cũ đè lên màn hình mới hoặc hiển thị dữ liệu cũ**:

- **Đóng toàn bộ sheet, modal & bàn phím khi rời màn hình:**
  - Mọi `BottomSheet` (`BackroomSheet`, `CellDetailSheet`, `ManualCodeInput`, menu avatar), `Modal`, và bàn phím (`Keyboard.dismiss()`) phải tự đóng lại trong cleanup của `useFocusEffect` (hoặc sự kiện `blur`) khi người dùng chuyển tab hoặc push/pop màn hình.
  - Khi bấm CTA chuyển màn hình từ bên trong một sheet (ví dụ: bấm `Châm ô này` trong `CellDetailSheet` để sang **M5**), phải đóng sheet trước rồi mới gọi `router.push(...)` để tránh sheet kẹt đè lên camera.
- **Bật/tắt Camera & Flash theo trạng thái Focus (`useIsFocused`):**
  - Ở **M2 (`Chụp`)** và **M5 (`Camera xác nhận`)**, chỉ kích hoạt `CameraView` và `barcodeScannerSettings` khi `isFocused === true`. Rời màn hình là giải phóng camera và tắt đèn flash (`torch = false`) ngay để tránh quét nhầm QR ở nền hoặc xung đột camera giữa M2 và M5.
- **Clear transient state đúng ngữ cảnh:**
  - **M2 (`Chụp`):** Reset `capturedPhoto` và badge `"Đã khớp QR"` sau khi gửi thành công sang **M3**; chỉ giữ lại `photoUri` cục bộ khi đang ở trạng thái lỗi mạng chờ bấm `Gửi lại`. Nếu mở camera trực tiếp sau khi từng đi từ `RoundCard`, không giữ dính ngữ cảnh ca cũ nếu ca đó đã chụp xong.
  - **M5 (`Camera xác nhận`):** Reset overlay kết quả (`Đạt` / `Chưa đạt`), ảnh tạm và form `BackroomSheet` mỗi khi bấm `Ô tiếp theo` trong queue hoặc khi đóng M5.
- **Tự động Refresh dữ liệu sau thao tác (`invalidateQueries`):**
  - Sau khi chụp kệ (**M2**), xác nhận châm hàng (**M5**), hoặc báo hết kho (`BackroomSheet`), bắt buộc `invalidateQueries` cho danh sách ca (**M1**), chi tiết phân tích (**M3**), và danh sách **Cần xử lý (M4)** để khi nhân viên quay lại bằng `router.back()` hoặc chuyển tab, tiến độ (`1/3` → `2/3`) và trạng thái ô cập nhật tức thì.
- **Android Hardware Back khi đang mở Sheet (`BackHandler`):**
  - Khi `BackroomSheet`, `CellDetailSheet` hoặc `ManualCodeInput` đang mở, nút Back cứng trên Android phải **đóng sheet trước**, không pop màn hình bên dưới.
- **Chống bấm đúp & xử lý `AppState` (`background` / `active`):**
  - Khóa `CaptureButton` ngay khi vừa chạm cho tới khi upload xong hoặc chuyển sang trạng thái lỗi để tránh gửi trùng `Capture`.
  - Lắng nghe `AppState` để tạm dừng camera khi app xuống nền và giữ nguyên `photoUri` đang chờ gửi nếu OS thu hồi bộ nhớ.

---

## 4. M0 — Đăng nhập (`/(auth)/login`)

**Mục đích:** Đăng nhập nhanh 1 lần, giữ phiên đăng nhập bền vững giữa các lần mở app.

### Bố cục & Hành vi

- Bọc toàn bộ form trong `KeyboardAvoidingView` + `ScrollView` (`keyboardShouldPersistTaps="handled"`) để bàn phím không che nút `Đăng nhập`.
- Ô **Email**: `textContentType="emailAddress"`, `keyboardType="email-address"`, `autoCapitalize="none"`, `returnKeyType="next"` — bấm Next tự focus sang ô Mật khẩu.
- Ô **Mật khẩu**: `textContentType="password"`, `secureTextEntry` (có nút ẩn/hiện ≥ 44×44dp), `returnKeyType="done"` — bấm Done kích hoạt `handleSubmit`.
- **Lưu token:** Dùng `expo-secure-store` thay cho biến RAM; hết hạn token tự refresh hoặc chuyển về `/(auth)/login` kèm thông báo `"Phiên đăng nhập đã hết hạn"`.

---

## 5. M1 — Ca kiểm tra (`SS-01`)

**Mục đích:** Nhân viên mở app lên là thấy ngay hôm nay phải chụp kệ nào, còn bao lâu hết hạn.

### Bố cục

```text
┌─────────────────────────────┐
│ Ca kiểm tra              👤 │  AppBar gọn (bỏ chuông thừa)
├─────────────────────────────┤
│  [ Hôm nay ] [ Tuần này ]    │  SegmentControl
├─────────────────────────────┤
│ ┌─────────────────────────┐ │
│ │ Ca định kỳ · 08:00–10:00│ │
│ │ Kệ 1, 2, 3      ● Chưa  │ │  RoundCard
│ │ 1/3 kệ chụp             │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │  Viền primary/đỏ nếu gấp
│ │ ⚡ Đột xuất · còn 2g15p  │ │
│ │ Kệ 4            ● Chưa  │ │
│ └─────────────────────────┘ │
│                             │
│                    ( 📷 )   │  FAB icon-only 56×56dp
└─────────────────────────────┘
```

### Component & Hành vi

| Component        | Nội dung                                                             | Hành vi                                                                           |
| ---------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `AppBar`         | Tiêu đề `"Ca kiểm tra"`, nút avatar                                  | Chạm avatar → Action sheet thông tin tài khoản + `Đăng xuất`                      |
| `SegmentControl` | `Hôm nay` / `Tuần này`                                               | Chuyển bộ lọc ca, giữ vị trí cuộn                                                 |
| `RoundCard`      | Tên ca, khung giờ, danh sách kệ, `StatusPill`, tiến độ `1/3 kệ chụp` | Chạm card → mở **M2 (`Chụp`)** với ngữ cảnh ca và chọn sẵn kệ chưa chụp tiếp theo |
| `CountdownBadge` | `còn 2g15p`                                                          | Dưới 30 phút đổi sang màu đỏ `#D9534F`; quá giờ tự chuyển pill `Không chụp`       |
| `FAB`            | Nút tròn nổi 56×56dp chỉ có icon camera/chụp (clean, không chữ)      | Mở **M2 (`Chụp`)** ở chế độ chụp tự do (không gắn ca)                             |
| `PullToRefresh`  | Kéo xuống để tải lại                                                 | Refresh danh sách ca từ `apiClient`                                               |

### Trạng thái

- **Loading:** 3 skeleton card mô phỏng `RoundCard`.
- **Lỗi mạng:** Banner đỏ trên cùng `"Không tải được ca · Thử lại"` + giữ lại dữ liệu cache nếu có.
- **Rỗng:** `"Hôm nay chưa có ca nào được giao"` + nút `Chụp tự do`.

---

## 6. M2 — Camera hợp nhất QR + Chụp kệ (`SS-02`)

**Mục đích:** Loại bỏ hoàn toàn màn hình trung gian quét QR. Nhân viên bấm FAB/thẻ ca (hoặc `Chụp lại` ở M3) là thấy **camera toàn màn hình ngay lập tức**, chọn kệ bằng 1 chạm hoặc quét QR tự động ở nền.

### Bố cục

```text
┌─────────────────────────────┐
│ ✕ (48dp)   Chụp kệ      🔆  │  Overlay trên cùng
│                             │
│  ┌───────────────────────┐  │
│  │  ∟                  ∟ │  │  Viewfinder live +
│  │   [ Camera + Auto QR ]│  │  tự bắt QR ở chế độ nền
│  │  ∟                  ∟ │  │
│  └───────────────────────┘  │
│                             │
│  Kệ đang chọn: Kệ 3 · Tầng 2│  (hoặc "Quét QR hoặc chọn kệ")
│  Kệ 2/3 trong ca            │  (ẩn nếu chụp tự do)
├─────────────────────────────┤
│ (Kệ 1) (Kệ 2) [Kệ 3 ✓] [⌨]  │  Chip chọn nhanh + Nhập mã
│                             │
│           ( ◉ 72dp )        │  Nút chụp lớn (vùng ngón cái)
└─────────────────────────────┘
```

### Component & Hành vi

| Component                    | Nội dung                                                              | Hành vi                                                                                                                                                          |
| ---------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CameraView` (`expo-camera`) | Live preview toàn màn hình + `barcodeScannerSettings`                 | Tự động quét QR liên tục ở nền. Nhận diện được QR kệ → `Haptics.notificationAsync(Success)` + tự chọn chip kệ tương ứng + hiện badge xanh `"Đã khớp QR"`         |
| `ShelfQuickChips`            | Hàng chip cuộn ngang: `Kệ 1`, `Kệ 2`, `Kệ 3`...                       | Nếu đi từ `RoundCard`, tự chọn sẵn kệ chưa chụp đầu tiên. Chạm chip khác → đổi kệ ngay trong 1 chạm (không mở modal)                                             |
| `ManualCodeButton` (`⌨`)     | Nút icon nhỏ cuối hàng (không chữ dài, có `accessibilityLabel`)       | Mở bottom sheet nhập tay mã kệ (autocomplete theo danh sách kệ cửa hàng) dùng khi QR hỏng hoặc kệ nhiều quá                                                      |
| `CaptureButton`              | Nút tròn 72×72dp chỉ có vòng chụp (không chữ), đặt giữa vùng ngón cái | Khóa ngay khi bấm để chống bấm đúp. Chỉ kích hoạt khi đã xác định được kệ (qua QR, chip chọn nhanh, hoặc nhập mã). Chưa chọn kệ → rung nhẹ + highlight hàng chip |
| `TorchToggle` (`🔆`)         | Nút 48×48dp góc trên phải                                             | Bật/tắt đèn flash                                                                                                                                                |
| `CloseButton` (`✕`)          | Nút 48×48dp góc trên trái                                             | Đóng camera, quay lại màn hình trước                                                                                                                             |

### Ràng buộc & Xử lý lỗi mạng

- **Không có nút chọn ảnh từ thư viện.**
- **Chuẩn ảnh cho Computer Vision:** Khi chụp xong, chỉ resize nếu cạnh dài > `2048px` (giữ ở mức `1920–2048px`) và nén JPEG `0.85–0.90` để giữ sắc nét nhãn sản phẩm/chữ trên kệ cho backend nhận diện object.
- **Đang gửi ảnh:** Hiện overlay gọn `"Đang phân tích…"` (1–2s) rồi chuyển sang **M3**.
- **Rớt mạng khi gửi:** Lưu `photoUri` + `shelfId` + `shiftId` vào state cục bộ (và `FileSystem.cacheDirectory`), hiện banner ngay trên màn hình: `"Mất kết nối — ảnh đã được giữ tạm"` + nút lớn **`[ Gửi lại ]`** và **`[ Chụp lại ]`**. Nhân viên không phải đi bộ quay lại kệ để chụp lại.
- **Từ chối quyền Camera:** Hiện màn hướng dẫn `"Cần quyền Camera để chụp kệ"` + nút `Mở Cài đặt` (`Linking.openSettings()`).

---

## 7. M3 — Kết quả phân tích & Bản đồ kệ (`SS-03`)

**Mục đích:** Hiển thị trực quan bản đồ kệ 3×4 để nhân viên định vị ô lỗi trong 1 giây, và **châm ngay không bị chặn** dù AI đang phân tích hay đang chờ duyệt.

### Bố cục

```text
┌─────────────────────────────┐
│ ←  Kệ 3 · v3       [Chụp lại]│
├─────────────────────────────┤
│ ┌─────────────────────────┐ │
│ │   ShelfGrid (3×4)       │ │
│ │  [A1✓] [A2×] [A3✓] [A4✓]│ │
│ │  [B1!] [B2✓] [B3?] [B4✓]│ │
│ │  [C1✓] [C2✓] [C3✓] [C4—]│ │
│ └─────────────────────────┘ │
│ ✓12  ×1  !1  ?1  —1         │  Legend gọn 1 dòng
├─────────────────────────────┤
│ 3 ô cần xử lý               │
│ ┌─────────────────────────┐ │
│ │ A2 · Sting 330ml · Trống│ │
│ │       [Châm]  [Hết kho] │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ B3 · Number 1 · Sai SKU │ │
│ │       [Châm]  [Hết kho] │ │
│ └─────────────────────────┘ │
├─────────────────────────────┤
│    [ Châm tất cả (3 ô) ]    │  Nút chính dính đáy
└─────────────────────────────┘
```

### Component & Quy tắc hiển thị

- **`ShelfGrid` (3×4):** Mỗi ô hiển thị mã vị trí (`A2`, cỡ chữ ≥ 11–12px), màu viền/nền theo bảng §2, và ký hiệu góc ô (`✓`, `!`, `×`, `?`, `—`). Chạm vào bất kỳ ô nào → mở `CellDetailSheet` (ảnh phóng to ô đó, SKU kỳ vọng, độ tin cậy AI, nút `Châm ô này`).
- **`IssueList`:** Liệt kê các ô cần xử lý (`empty`, `wrong_product`, `low_stock`). Mỗi dòng có nút **`Châm`** (primary) và **`Hết kho`** (outline), chiều cao nút ≥ 40–44dp.
- **`PrimaryCTA ("Châm tất cả")`**: Ghim cố định ở đáy màn hình, mở thẳng **M5 (`Camera xác nhận`)** với hàng đợi toàn bộ các ô lỗi.
- **Không chặn thao tác:** Kể cả khi ảnh đang ở trạng thái `Đang phân tích…` (hiện skeleton ở list + thanh tiến trình mảnh) hoặc ô có badge `Chờ duyệt`, nhân viên vẫn bấm `Châm` được ngay.
- **Kệ đạt chuẩn:** Nếu 0 ô lỗi → thẻ xanh `"Kệ đạt chuẩn ✓"` + nút `[ Chụp kệ tiếp ]`.

---

## 8. M4 — Cần xử lý (`SS-04` + `SS-05`, gộp `Cảnh báo` & `Việc`)

**Mục đích:** Một nơi duy nhất để xem toàn bộ các ô đang lỗi hoặc việc châm hàng còn dở trong ca, tìm kiếm dễ bằng một tay.

### Bố cục danh sách (`/(app)/(tabs)/tasks`)

```text
┌─────────────────────────────┐
│ Cần xử lý                   │  AppBar sạch (không icon ở góc)
├─────────────────────────────┤
│ [ Cần xử lý (5) ] [ Đã xong ]│  TabBar
│ 🔍 Tìm SKU hoặc tên kệ...    │  Ô tìm kiếm inline (trong tầm tay)
│ (Tất cả)(Trống)(Sai SKU)(Chờ)│  FilterChips cuộn ngang
├─────────────────────────────┤
│ ┌────┬────────────────────┐ │
│ │ ảnh│ Kệ 3 · Ô A2         │ │
│ │    │ Sting 330ml         │ │
│ │    │ × Trống · 09:12     │ │
│ └────┴────────────────────┘ │
│ ┌────┬────────────────────┐ │
│ │ ảnh│ Kệ 1 · Ô B3         │ │
│ │    │ Number 1            │ │
│ │    │ ? Sai SKU · [Chờ]   │ │
│ └────┴────────────────────┘ │
└─────────────────────────────┘
```

### Bố cục chi tiết (`/(app)/(tabs)/tasks/[taskId]`)

- Chạm một dòng → push màn chi tiết trong Stack của tab `Cần xử lý` (vuốt cạnh trái hoặc bấm `←` để quay lại danh sách).
- Hiển thị: Ảnh kệ khoanh đậm ô lỗi, tên SKU + số lượng hiện tại/kỳ vọng (`0/4`), thời điểm phát hiện (`Mất hàng từ 09:12`), và timeline lịch sử đọc gần nhất của ô.
- **ActionBar dính đáy:** Hai nút lớn ngang hàng (chiều cao ≥ 48dp):
  - **`[ Châm ngay ]`** (primary `#3F80EA`) → mở thẳng **M5 (`Camera xác nhận`)**.
  - **`[ Báo hết kho ]`** (outline) → mở `BackroomSheet`.

---

## 9. M5 — Camera xác nhận Châm hàng (`SS-06` + `SS-07`)

**Mục đích:** Bỏ màn hình hướng dẫn trung gian (`S5` cũ). Khi bấm `Châm`, `Châm tất cả`, hoặc `Châm ngay`, app **mở thẳng Camera live** để nhân viên đặt hàng lên kệ xong là chụp xác nhận được luôn trong 1 chạm.

### Bố cục khi đang chờ chụp

```text
┌─────────────────────────────┐
│ ✕ (48dp)  Ô A2 (1/3) · Kệ 3 │  Header tối giản
├─────────────────────────────┤
│ ┌─────────────────────────┐ │
│ │ Sting 330ml · Cần 4     │ │  Thanh ngữ cảnh ghim trên
│ └─────────────────────────┘ │  viewfinder (bán trong suốt)
│                             │
│      ┌───────────────┐      │
│      │   [ ô A2 ]    │      │  Khung hướng dẫn đúng ô
│      └───────────────┘      │
│                             │
├─────────────────────────────┤
│  [ Hết kho ]     ( ◉ )      │  Dưới cùng: Hết kho | Nút chụp (icon)
└─────────────────────────────┘
```

### Kết quả ngay trên màn hình (Overlay sau khi chấm 2–5s)

| Kết quả              | Hiển thị Overlay                                                        | Hành động tiếp theo                                                                                                                                             |
| -------------------- | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Đạt (`stocked`)**  | Nền xanh `#4BBF73`, `"Ô A2 đã đạt chuẩn ✓"`, task tự đóng               | Nếu còn ô trong queue: nút chính **`[ Ô tiếp theo (2/3) ]`** (chạm là reset camera cho ô kế tiếp ngay tại chỗ). Nếu hết queue: **`[ Về kệ ]`** / **`[ Xong ]`** |
| **Chưa đạt**         | Nền vàng `#CC8B37`, lý do cụ thể (vd `"Còn thiếu 2 chai ở hàng trước"`) | **`[ Chụp lại ]`** + `[ Hết kho ]`                                                                                                                              |
| **Không đọc được**   | Nền xám `#7F838E`, `"Ảnh chưa rõ, vui lòng chụp lại"`                   | **`[ Chụp lại ]`**                                                                                                                                              |
| **Rớt mạng khi gửi** | Giữ `photoUri` cục bộ, `"Mất mạng — ảnh chưa gửi"`                      | **`[ Gửi lại ]`** + `[ Chụp lại ]`                                                                                                                              |

### Ràng buộc

- Task **chỉ tự đóng khi ảnh đạt**.
- Bấm **`Hết kho`** sẽ mở `BackroomSheet` ngay trên màn hình camera; gửi báo hết kho xong sẽ tạo `PurchaseNeed` (giữ task mở) và chuyển sang ô tiếp theo trong queue nếu đang ở chế độ `Châm tất cả`.

---

## 10. Component dùng chung: `BackroomSheet` (Báo hết kho)

Dùng **`gluestack-ui v5` `Actionsheet`** (hoặc **Expo Router `presentation: "formSheet"`** / `@expo/ui`) kết hợp `KeyboardAvoidingView` — **tránh** dùng `@gorhom/bottom-sheet` v5 vì đang có xung đột worklet với `react-native-reanimated` v4 (`4.7.1`) trên Expo SDK 58.

### Bố cục & Tối ưu nhập liệu

- **Thông tin ô:** `Kệ 3 · Ô A2 · Sting 330ml`.
- **Số lượng đề nghị nhập thêm:**
  - Hàng **chip chọn nhanh**: **`6`** · **`12`** · **`24`** · **`48`** (1 chạm đổi số ngay, mặc định `12`).
  - Stepper **`−`** `[ số ]` **`+`**: nút `−` / `+` kích thước tối thiểu **44×44dp**; chạm trực tiếp vào con số ở giữa cho phép nhập bằng `keyboardType="number-pad"`.
- **Ghi chú (tùy chọn):** Bọc trong `KeyboardAvoidingView` + `ScrollView` để không bị bàn phím che khuất.
- **Nút gửi:** **`[ Xác nhận hết kho ]`** (full-width, cao 48dp) → đóng sheet + toast `"Đã báo hết kho, chờ quản lý duyệt"`.

---

## 11. Đối chiếu thay đổi so với bản Web Prototype (`UX-Store-Staff.md`)

| Hạng mục                      | Bản Web Prototype (`UX-Store-Staff.md`)     | Bản Mobile Native (`apps/mobile` — tài liệu này)                                               | Lý do tối ưu                                                                      |
| ----------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Bottom Tab Bar                | 4 tab (`Ca`, `Chụp`, `Cảnh báo`, `Việc`)    | **2 tab** (`Ca`, `Cần xử lý`) + camera full-screen modal                                       | Xóa trùng lặp giữa `Cảnh báo` và `Việc`; camera là hành động, không phải đích đến |
| Điều hướng Back               | `handleBack()` viết tay bằng query param    | **Expo Router Stack** chuẩn                                                                    | Tương thích swipe-back iOS & nút Back Android                                     |
| Quét QR + Chụp (`S2`)         | 2 bước tách rời (QR → Camera)               | **1 màn hình Camera hợp nhất** (auto QR nền + chip chọn nhanh kệ)                              | Giảm 1–3 lần chạm mỗi lượt chụp kệ                                                |
| Châm hàng (`S5`)              | Màn hình hướng dẫn tĩnh → bấm mới mở camera | **Mở thẳng Camera xác nhận** có thanh thông tin ghim trên                                      | Tiết kiệm 1 bước trung gian cho mỗi ô cần châm                                    |
| Tìm kiếm cảnh báo             | Icon kính lúp ở góc trên phải AppBar        | **Ô tìm kiếm inline** ngay đầu danh sách `Cần xử lý`                                           | Dễ bấm bằng một tay                                                               |
| Báo hết kho (`BackroomSheet`) | Stepper 28px bấm từng đơn vị                | **Chip nhanh (`6, 12, 24, 48`)** + stepper ≥ 44dp + `gluestack-ui` `Actionsheet` / `formSheet` | Nhập số lượng nhanh, tương thích Reanimated 4                                     |
| Ảnh chụp khi rớt mạng         | Giữ trong RAM trang web, dễ mất khi reload  | **Giữ `photoUri` cục bộ + nút `Gửi lại`**                                                      | Không phải đi bộ lại kệ chụp lại                                                  |
| Phân biệt ô trên `ShelfGrid`  | Chỉ dùng màu sắc                            | **Màu + ký hiệu góc ô** (`✓`, `!`, `×`, `?`, `—`)                                              | Đọc rõ dưới ánh đèn chói                                                          |

---

## 12. Bảng UC ↔ Màn hình Mobile

| UC      | Mô tả                                             | Màn hình trong `apps/mobile`                       |
| ------- | ------------------------------------------------- | -------------------------------------------------- |
| `SS-01` | Xem danh sách ca kiểm tra & tiến độ               | **M1** — `/(app)/(tabs)/index.tsx`                 |
| `SS-02` | Xác định kệ (QR/chọn nhanh) & chụp ảnh kệ         | **M2** — `/(app)/capture.tsx` (full-screen modal)  |
| `SS-03` | Xem kết quả AI trên `ShelfGrid` & danh sách ô lỗi | **M3** — `/(app)/analysis/[captureId].tsx`         |
| `SS-04` | Xem danh sách cảnh báo / việc cần xử lý           | **M4** — `/(app)/(tabs)/tasks/index.tsx`           |
| `SS-05` | Xem chi tiết ô lỗi & lịch sử                      | **M4-Detail** — `/(app)/(tabs)/tasks/[taskId].tsx` |
| `SS-06` | Châm hàng & chụp after-photo xác nhận             | **M5** — `/(app)/restock.tsx`                      |
| `SS-07` | Báo hết hàng trong kho                            | **`BackroomSheet`** (mở từ M3, M4-Detail, hoặc M5) |

---

## 13. Tài liệu chuẩn & Lưu ý cấu hình thư viện (`apps/mobile`)

Do `apps/mobile` đang dùng bộ thư viện rất mới (**Expo SDK 58**, **React `19.3.0`**, **React Native `0.88.2`**, **Reanimated `4.7.1`**, **`reactCompiler: true`**) trong kiến trúc monorepo, cần bám sát tài liệu chính thức và checklist cấu hình dưới đây để tránh lỗi build/runtime.

### Tài liệu tham khảo chính thức

- **gluestack-ui v5 (Quick Start & CLI):** https://gluestack.io/ui/docs/home/overview/quick-start
- **NativeWind v5 (Tailwind CSS v4):** https://www.nativewind.dev/
- **Expo SDK (Router, Camera, SecureStore, ImageManipulator, Haptics):** https://docs.expo.dev/

### Checklist cấu hình bắt buộc khi cài `gluestack-ui v5`

1. **Khởi tạo qua CLI (chọn NativeWind v5 / Tailwind CSS v4):**
   - Chạy `npx gluestack-ui@latest init` trong `apps/mobile`, trỏ đường dẫn vào `src/global.css` và `src/components/ui/`.
   - Thêm từng component theo nhu cầu: `npx gluestack-ui@latest add button input badge toast actionsheet ...`
2. **Bảo toàn cấu hình Monorepo trong `apps/mobile/metro.config.js`:**
   - NativeWind v5 dùng `withNativewind(config)` từ `nativewind/metro`.
   - **Bắt buộc giữ nguyên** `config.watchFolders` và `config.resolver.nodeModulesPaths` trỏ lên monorepo root để không gãy import `@retaileye/shared` và `@retaileye/api-client`:
   ```js
   const { getDefaultConfig } = require("expo/metro-config")
   const { withNativewind } = require("nativewind/metro")
   const path = require("node:path")

   const projectRoot = __dirname
   const monorepoRoot = path.resolve(projectRoot, "../..")

   const config = getDefaultConfig(projectRoot)
   config.watchFolders = [monorepoRoot]
   config.resolver.nodeModulesPaths = [
     path.resolve(projectRoot, "node_modules"),
     path.resolve(monorepoRoot, "node_modules"),
   ]

   module.exports = withNativewind(config)
   ```
3. **`babel.config.js` (không dùng preset cũ):**
   - NativeWind v5 / Tailwind CSS v4 **không** dùng preset `nativewind/babel` hay `jsxImportSource` cũ trong Babel; chỉ giữ `babel-preset-expo`.
4. **`postcss.config.js` & `src/global.css` (CSS-first Tailwind v4):**
   - Tạo `postcss.config.js` với plugin `"@tailwindcss/postcss": {}`.
   - Trong `src/global.css`, import đủ các layer chuẩn của Tailwind v4 & NativeWind v5 (`@import "tailwindcss/theme.css" layer(theme);`, `@import "tailwindcss/preflight.css" layer(base);`, `@import "tailwindcss/utilities.css";`, `@import "nativewind/theme";`) kèm biến CSS màu từ `DESIGN.md`.
5. **TypeScript (`react-native-css-env.d.ts`):**
   - Thêm `/// <reference types="react-native-css/types" />` để prop `className` trên component React Native không bị báo lỗi type khi chạy `bun run check`.
6. **Ghim phiên bản `lightningcss` (nếu gặp lỗi build CSS):**
   - Tài liệu NativeWind v5 / gluestack-ui v5 khuyến nghị ghim `"lightningcss": "1.30.1"` trong `overrides`/`resolutions` của `package.json` để tránh crash bundler.
7. **Tương thích Bottom Sheet với Reanimated 4 (`4.7.1`):**
   - **Không dùng `@gorhom/bottom-sheet` v5** nếu chưa có bản hỗ trợ chính thức Reanimated 4 (dễ gặp lỗi không mở được sheet, đơ gesture hoặc xung đột `react-native-worklets`). Dùng **`gluestack-ui` `Actionsheet`**, **`@expo/ui`**, hoặc **Expo Router `presentation: "formSheet"`**.
8. **Kiểm chứng ngay sau khi cài:**
   - Sau khi `init` + `add button`, chạy `bun run check`, `bun run lint`, và mở thử trên thiết bị thật / emulator (`bun run start`) trước khi code các màn hình `M1`–`M5`.
