# UX Audit — RetailEye Staff Mobile (`apps/mobile` & `apps/web/staff`)

Đánh giá hiện trạng UX cho Store Staff trên `apps/mobile` (React Native / Expo) và bản prototype mobile-web (`apps/web/src/features/staff`), kèm đề xuất tái cấu trúc luồng thao tác theo tiêu chí **nhanh gọn, ít chạm, dễ dùng trên điện thoại**.

---

## 1. Scope & evidence base

- **Audited:**
  - `apps/mobile/src/` — toàn bộ màn hình và auth flow hiện có (`(app)/index.tsx`, `(app)/_layout.tsx`, `(auth)/login.tsx`, `features/auth/components/login-form.tsx`, `lib/api.ts`).
  - `apps/web/src/features/staff/` và `apps/web/src/routes/staff/` — toàn bộ 5 màn hình Staff (`S1` Shifts, `S2` Capture/QR, `S3` Analysis, `S4` Alerts, `S5` Tasks/After-photo), `StaffShell`, `ShelfGrid`, `BackroomSheet`, `CameraPreview`, và `mock-data/staff/ui.ts`.
- **Platform:** Native Mobile (`apps/mobile` — React Native / Expo SDK 58) là đích chính; Mobile Web (`apps/web/src/features/staff`) đóng vai trò bản tham chiếu luồng hiện tại.
- **Audience:** **Expert / Frequent** (`STORE_STAFF`) — nhân viên cửa hàng thao tác lặp lại nhiều lần mỗi ca, thường đứng/đi lại giữa các kệ hàng, cầm điện thoại một tay. Ưu tiên tốc độ hoàn thành tác vụ và vùng chạm ngón cái hơn là trang trí.
- **Evidence:** Source code tại workspace (`2026-12-11`). Không chạy live app trên thiết bị thật hay simulator, không có số liệu analytics/drop-off thực tế. Các đánh giá về hiển thị trực quan được gắn nhãn `Observed (code); rendering Inferred`.
- **Onchain:** Không áp dụng (sản phẩm bán lẻ nội bộ, không có thành phần Web3/onchain).

**Not audited, and why:**

- **Manager / Chain / Admin flows** (`apps/web/src/routes/manager/`, `chain/`, `admin/`) — ngoài phạm vi Staff Mobile.
- **Live camera & native gesture behavior trên iOS/Android thật** — `apps/mobile` chưa có màn hình Staff và chưa chạy trên thiết bị thật.
- **Backend API latency & lỗi mạng thực tế** — `apps/web/src/features/staff` đang dùng mock `staffStore` đồng bộ.

No conformance claim is made for accessibility; this is a sampled code review.

---

## 2. Executive summary

`apps/mobile` hiện mới dừng ở khung Expo starter với màn hình đăng nhập và một trang chủ mẫu hiển thị doanh thu, hoàn toàn chưa có luồng nghiệp vụ cho Staff. Trong khi đó, bản prototype trên `apps/web/src/features/staff` đã xây dựng được nền tảng nghiệp vụ rất tốt — đặc biệt là bản đồ kệ trực quan 3×4 (`ShelfGrid`), hàng đợi `"Châm tất cả"` theo từng ô, và nút `"Báo hết kho"` 1 chạm. Tuy nhiên, khi chuyển sang React Native để tối ưu **"nhanh gọn, dễ dùng"**, luồng hiện tại đang dư thừa bước trung gian: người dùng bị ép qua màn hình quét QR trước khi chụp (`S2`), bị tách rời màn hình kết quả (`S3`) với màn hình hướng dẫn chụp after-photo (`S5`), và có hai tab bottom bar (`Cảnh báo` và `Việc`) chồng chéo nội dung. Đề xuất giữ nguyên mô hình dữ liệu và các thành phần trực quan cốt lõi (`ShelfGrid`, queue châm hàng, `BackroomSheet`), nhưng gộp luồng `Quét QR + Chụp` thành 1 màn hình camera thông minh, mở thẳng camera khi vào tác vụ `"Châm"`, và rút bottom bar từ 4 tab xuống 3 tab rõ nghĩa.

---

## 3. Quick wins

Các cải tiến có thể áp dụng ngay khi dựng `apps/mobile` (chi phí thấp, tác động cao):

| ID      | Finding                                                                               | Dimension       | Severity | Effort |
| ------- | ------------------------------------------------------------------------------------- | --------------- | -------- | ------ |
| PLAT-01 | Nút đóng camera (`32px`) và stepper `−/+` (`28px`) dưới chuẩn vùng chạm 44–48dp       | Platform / A11y | High     | S      |
| PLAT-02 | Tìm kiếm cảnh báo giấu ở góc trên phải AppBar, xa tầm ngón cái                        | Platform / Nav  | High     | S      |
| FORM-01 | `MobileLoginForm` thiếu `returnKeyType`, chuyển focus tự động và `textContentType`    | Forms & Input   | Medium   | S      |
| FORM-02 | `BackroomSheet` chỉ có nút `−/+` 1 đơn vị, thiếu preset nhanh (`6`, `12`, `24`)       | Forms & Input   | Medium   | S      |
| VIS-01  | `ShelfGrid` dựa chủ yếu vào màu sắc để phân biệt 5 trạng thái, thiếu ký hiệu chữ/icon | Visual / A11y   | Medium   | S      |

---

## 4. Findings

### 4.1 First-run, Auth & Onboarding — 1 finding

#### ONB-01 · `apps/mobile` chưa có luồng Staff, token chỉ lưu trong RAM và landing vào màn hình doanh thu mẫu

|                |                                                                                                                             |
| -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | First-run & onboarding (D1)                                                                                                 |
| **Severity**   | Blocker                                                                                                                     |
| **Confidence** | Observed (code)                                                                                                             |
| **Effort**     | L                                                                                                                           |
| **Location**   | `apps/mobile/src/app/(app)/index.tsx:5-15`, `apps/mobile/src/app/(app)/_layout.tsx:4-10`, `apps/mobile/src/lib/api.ts:3-11` |

**Evidence.** `MobileHomeScreen` chỉ render chữ `"RetailEye Mobile"`, `"Doanh thu mẫu: 18.450.000 ₫"` và link `"Đi tới màn hình đăng nhập"`. Ở `_layout.tsx:8`, guard chỉ redirect về `/(auth)/login` khi `EXPO_PUBLIC_REQUIRE_AUTH === "true"`. Trong `api.ts:3`, `inMemoryToken` lưu token bằng biến JS thông thường.

**Why it matters.** Nhân viên mở app không làm được bất kỳ tác vụ ca trực nào, và mỗi lần OS đóng app chạy nền họ phải đăng nhập lại từ đầu — không thể dùng thực tế tại cửa hàng.

**Recommendation.** Thay `apps/mobile/src/app/(app)/index.tsx` bằng tab navigator của Staff (vào thẳng màn hình `Ca`), lưu access/refresh token bằng `expo-secure-store`, và bật auth guard mặc định.

---

### 4.2 Core task flows — 2 findings

#### FLOW-01 · Ép qua bước QR (`S2 mode="qr"`) làm chậm thao tác chụp kệ quen thuộc

|                |                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Core task flows (D3)                                                                                                                  |
| **Severity**   | High                                                                                                                                  |
| **Confidence** | Observed (code)                                                                                                                       |
| **Effort**     | M                                                                                                                                     |
| **Location**   | `apps/web/src/features/staff/components/capture-page.tsx:173,233-289`, `apps/web/src/features/staff/components/shifts-page.tsx:71-74` |

**Evidence.** Mọi điều hướng tới `/staff/capture` từ tab `Chụp`, nút FAB `Chụp nhanh`, và cả khi bấm vào thẻ ca (`shifts-page.tsx:73`) đều đặt `mode: "qr"`. Người dùng phải thấy khung QR giả lập trước, rồi mới chọn từ `<select id="s2ShelfSelect">`, mở sheet `"Nhập mã kệ"`, hoặc bấm `"Giả lập quét được"` để chuyển sang `step === "camera"`.

**Why it matters.** Nhân viên đã chọn đúng ca/kệ từ màn hình `Ca`, hoặc đứng trước kệ quen thuộc, vẫn phải qua 1 màn hình chặn và 1–3 lần chạm phụ trước khi thấy nút chụp.

**Recommendation.** Trên React Native (`expo-camera`), **gộp QR và Camera thành 1 màn hình duy nhất**:

- Mở app vào tab `Chụp` là bật camera ngay: camera tự bắt mã QR liên tục ở chế độ nền (nhận diện xong tự cập nhật chip kệ đang chọn ở đầu màn hình kèm rung nhẹ `Haptics`), đồng thời đặt sẵn hàng chip chọn nhanh (`Kệ 1`, `Kệ 2`, `Kệ 3`...) ngay phía trên nút chụp để bấm 1 chạm là chụp được luôn.
- Nếu đi từ thẻ Ca (`shelf` đã biết), hiển thị sẵn chip `"Kệ 3 · Đổi"` và cho phép bấm nút chụp ngay lập tức.

---

#### FLOW-02 · Luồng xử lý sau khi chụp (`S2` → `S3` → `S5` → Camera overlay) thừa 1 bước trung gian

|                |                                                                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Core task flows (D3)                                                                                                                        |
| **Severity**   | High                                                                                                                                        |
| **Confidence** | Observed (code)                                                                                                                             |
| **Effort**     | M                                                                                                                                           |
| **Location**   | `apps/web/src/features/staff/components/analysis-page.tsx:150-189`, `apps/web/src/features/staff/components/tasks-page.tsx:173-206,348-390` |

**Evidence.** Từ `S3` (`analysis-page.tsx`), bấm `"Châm"` hoặc `"Châm tất cả"` chuyển sang `/staff/tasks` (`S5`). Màn hình `S5` hiển thị card SKU, hình hướng dẫn SVG tĩnh (`S5GuideSvg`), và nút `"Chụp after-photo"` (`tasks-page.tsx:200-206`). Bấm nút này mới mở full-screen dialog camera (`afterCameraOpen`). Xong lại quay về `S5` để bấm `"Ô tiếp theo"` hoặc `"Về kệ"`.

**Why it matters.** Nhân viên vừa châm hàng xong một tay đang bận phải bấm thêm 1 nút trung gian để mở camera cho từng ô. Với kệ có 4 ô cần châm, tổng số chạm thừa tích lũy rất rõ.

**Recommendation.** Giữ màn hình `S3` (`ShelfGrid` + danh sách ô cần xử lý + nút `"Châm tất cả"`), nhưng khi bấm `"Châm"` hoặc `"Châm tất cả"`, **mở thẳng màn hình Camera xác nhận** với thanh thông tin nhỏ gọn ghim ở trên (`"Ô A2 (1/3) · Coca 330ml · Cần 4"`), khung hướng dẫn đè lên viewfinder, và nút `[Chụp xác nhận]` + `[Hết kho]` ở dưới cùng. Chụp xong phân tích pass → tự động hoặc 1 chạm chuyển sang ô tiếp theo ngay trên màn hình đó.

---

### 4.3 Information architecture & navigation — 1 finding

#### NAV-01 · Tab `"Việc"` và `"Cảnh báo"` trùng lặp chức năng; nút Back tự viết phá vỡ hành vi native

|                |                                                                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Information architecture & navigation (D2), Platform mobile (D13)                                                                      |
| **Severity**   | High                                                                                                                                   |
| **Confidence** | Observed (code)                                                                                                                        |
| **Effort**     | M                                                                                                                                      |
| **Location**   | `apps/web/src/features/staff/components/staff-shell.tsx:39-44,119-149`, `apps/web/src/features/staff/components/tasks-page.tsx:95-139` |

**Evidence.** Bottom bar có 4 tab: `Ca`, `Chụp`, `Cảnh báo`, `Việc`. Khi mở tab `Việc` trực tiếp (không có `queue`), `tasks-page.tsx:95-139` hiển thị danh sách `"Việc đang mở"` từ `openTasks()` — trùng tập dữ liệu với tab `Cần xử lý` của `Cảnh báo` nhưng thiếu bộ lọc và tìm kiếm. Ngoài ra, `staff-shell.tsx:119-149` viết tay `handleBack()` dựa trên URL search params thay vì stack history.

**Why it matters.** Nhân viên mới dễ phân vân không biết nên vào `Cảnh báo` hay `Việc` để tìm ô cần châm. Trên React Native, `handleBack()` tự chế sẽ xung đột với cử chỉ vuốt quay lại (iOS) và nút Back cứng (Android).

**Recommendation.**

1. **Rút bottom bar còn 3 tab rõ nghĩa:**
   - **Tab 1 — `Ca`:** Danh sách ca hôm nay/tuần + tiến độ + lối tắt bắt đầu ca.
   - **Tab 2 — `Chụp`:** Camera hợp nhất QR + Chụp kệ.
   - **Tab 3 — `Cần xử lý` (gộp `Cảnh báo` + `Việc`):** Hàng đợi thống nhất các ô trống/sai SKU/chờ duyệt, giữ tab `Cần xử lý` / `Đã xong` và chip lọc, bấm vào ô nào có nút `"Châm ngay"` / `"Báo hết kho"`.
2. Dùng **Expo Router Stack** chuẩn trong từng tab để iOS swipe-back và Android hardware back hoạt động tự nhiên, không giữ state điều hướng bằng query string `back="s3"|"s4"`.

---

### 4.4 Input, forms & mobile ergonomics — 4 findings

#### PLAT-01 · Vùng chạm nút đóng camera (`32px`) và stepper `−/+` (`28px`) quá nhỏ cho thao tác một tay

|                |                                                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Dimension**  | Platform conventions — mobile (D13), Accessibility (D12)                                                                       |
| **Severity**   | High                                                                                                                           |
| **Confidence** | Observed (code)                                                                                                                |
| **Effort**     | S                                                                                                                              |
| **Location**   | `apps/web/src/features/staff/components/tasks-page.tsx:360`, `apps/web/src/features/staff/components/backroom-sheet.tsx:66,77` |

**Evidence.** Nút đóng `X` trên overlay camera after-photo có class `h-8 w-8` (32×32px). Hai nút `−` và `+` trong `BackroomSheet` có class `h-7 w-7` (28×28px).

**Why it matters.** Chuẩn tối thiểu trên di động là 44×44pt (iOS) / 48×48dp (Android). Nút 28px khiến nhân viên bấm hụt liên tục khi đang đứng cạnh kệ hàng.

**Recommendation.** Trên React Native, đặt tối thiểu `44×44` (tốt nhất `48×48`) cho mọi nút icon/stepper, và thêm `hitSlop={10}` cho các nút phụ trên thanh camera.

---

#### PLAT-02 · Ô tìm kiếm `Cảnh báo` đặt ở góc trên phải AppBar, ngoài vùng với ngón cái

|                |                                                                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Platform conventions — mobile (D13)                                                                                                |
| **Severity**   | High                                                                                                                               |
| **Confidence** | Observed (code)                                                                                                                    |
| **Effort**     | S                                                                                                                                  |
| **Location**   | `apps/web/src/features/staff/components/staff-shell.tsx:188-199`, `apps/web/src/features/staff/components/alerts-page.tsx:205-228` |

**Evidence.** Icon kính lúp nằm ở góc trên phải AppBar (`staff-shell.tsx:189`), phát `CustomEvent("staff:toggle-alert-search")` để hiện `<input>` ở đầu trang `alerts-page.tsx`.

**Why it matters.** Nhân viên cầm điện thoại một tay phải với ngón cái lên góc trên cùng rồi mới gõ tìm SKU/kệ.

**Recommendation.** Đặt thanh tìm kiếm gọn trực tiếp dưới tab `Cần xử lý / Đã xong` (hoặc ngay trên chip lọc) trong màn hình danh sách cảnh báo, bỏ icon kính lúp trên AppBar.

---

#### FORM-01 · `MobileLoginForm` thiếu hỗ trợ bàn phím di động và keyboard avoidance

|                |                                                                 |
| -------------- | --------------------------------------------------------------- |
| **Dimension**  | Input & forms (D4), Platform mobile (D13)                       |
| **Severity**   | Medium                                                          |
| **Confidence** | Observed (code)                                                 |
| **Effort**     | S                                                               |
| **Location**   | `apps/mobile/src/features/auth/components/login-form.tsx:27-56` |

**Evidence.** Hai `TextInput` (`Email`, `Mật khẩu`) không có `returnKeyType`, `onSubmitEditing`, `autoComplete`/`textContentType`, và không nằm trong `KeyboardAvoidingView` hoặc `ScrollView`.

**Why it matters.** Trên màn hình nhỏ, bàn phím ảo có thể che nút `"Đăng nhập"`, và nhân viên phải tự chạm chuyển từ ô Email sang Mật khẩu.

**Recommendation.** Thêm `returnKeyType="next"` + `onSubmitEditing` focus sang ô password, `returnKeyType="done"` + `onSubmitEditing={handleSubmit}` ở ô password, `textContentType="emailAddress"` / `"password"`, và bọc trong `KeyboardAvoidingView` (hoặc `react-native-keyboard-controller`).

---

#### FORM-02 · `BackroomSheet` bắt bấm `+` từng đơn vị và chưa có xử lý bàn phím cho sheet

|                |                                                                   |
| -------------- | ----------------------------------------------------------------- |
| **Dimension**  | Input & forms (D4), Platform mobile (D13)                         |
| **Severity**   | Medium                                                            |
| **Confidence** | Observed (code)                                                   |
| **Effort**     | S                                                                 |
| **Location**   | `apps/web/src/features/staff/components/backroom-sheet.tsx:59-90` |

**Evidence.** `BackroomSheet` mặc định `qty = 12` với nút `−`/`+` tăng giảm 1 đơn vị mỗi lần bấm và `<textarea>` ghi chú.

**Why it matters.** Khi cần báo thiếu 24 hoặc 36 sản phẩm, nhân viên phải bấm `+` 12–24 lần. Trên React Native, `TextInput` thường bên trong bottom sheet sẽ bị bàn phím che nếu không dùng `BottomSheetTextInput`.

**Recommendation.** Thêm hàng chip chọn nhanh (`6`, `12`, `24`, `48`) + cho phép chạm vào số lượng để nhập trực tiếp bằng `keyboardType="number-pad"`. Trên React Native, dùng `@gorhom/bottom-sheet` với `BottomSheetTextInput` (`keyboardBehavior="interactive"`).

---

### 4.5 System status, error recovery & state coverage — 1 finding

#### STATE-01 · Thiếu hoàn toàn trạng thái Loading, Error/Retry và Offline cho luồng chụp & tải dữ liệu

|                |                                                                                                                                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Dimension**  | State coverage (D7), System status & feedback (D5), Error recovery (D6)                                                                                                                          |
| **Severity**   | High                                                                                                                                                                                             |
| **Confidence** | Observed (code)                                                                                                                                                                                  |
| **Effort**     | M                                                                                                                                                                                                |
| **Location**   | `apps/web/src/features/staff/api/use-staff-queries.ts:42-80`, `apps/web/src/features/staff/components/capture-page.tsx:215-228`, `apps/web/src/features/staff/components/tasks-page.tsx:152-167` |

**Evidence.** Tất cả 5 query hooks đều dùng `initialData` từ `staffStore` đồng bộ; không trang nào xử lý `isLoading`, `isError`, hay nút `refetch`. Các mutation chụp ảnh dùng `onSettled` để chuyển màn hình bất kể thành công hay thất bại.

**Why it matters.** Kho và góc kệ hàng siêu thị thường có sóng Wi-Fi yếu. Khi `apps/mobile` gọi API thật qua `apiClient`, nếu upload ảnh thất bại mà không giữ ảnh tạm để bấm `"Thử lại"`, nhân viên phải đi bộ quay lại kệ để chụp lại.

**Recommendation.** Bổ sung skeleton cho danh sách `Ca` và `Cảnh báo`, banner lỗi kèm nút `"Thử lại"`, và giữ `photoUri` cục bộ khi gửi ảnh thất bại để nhân viên bấm `"Gửi lại"` trong 1 chạm.

---

### 4.6 Visual hierarchy & accessibility — 1 finding

#### VIS-01 · Icon nét mảnh (`weight="thin"` 16px) và `ShelfGrid` chỉ phân biệt trạng thái bằng màu

|                |                                                                                                                             |
| -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Visual hierarchy (D9), Accessibility (D12)                                                                                  |
| **Severity**   | Medium                                                                                                                      |
| **Confidence** | Observed (code); rendering Inferred                                                                                         |
| **Effort**     | S                                                                                                                           |
| **Location**   | `apps/web/src/features/staff/components/staff-shell.tsx:152`, `apps/web/src/features/staff/components/shelf-grid.tsx:26-59` |

**Evidence.** `IconContext.Provider` đặt `weight="thin"` và `size: 16` toàn cục. Trong `ShelfGrid`, các ô hiển thị `pos` (`10px`) và hình chai; ngoài dấu `—` ở ô `unchecked`, 4 trạng thái còn lại (`ok`, `low`, `empty`, `wrong`) chỉ phân biệt bằng màu viền/nền.

**Why it matters.** Dưới ánh đèn cửa hàng chói hoặc nhìn nhanh khi đang đi bộ, icon nét mảnh 16px và ô màu không có ký hiệu phụ rất dễ nhìn nhầm.

**Recommendation.** Trên React Native (`lucide-react-native`), dùng kích thước `20–22dp` với `strokeWidth={2}`. Trong `ShelfGrid`, thêm ký hiệu trạng thái nhỏ ở góc ô (`✓`, `!`, `×`, `?`) song song với màu, và nâng cỡ chữ nhãn ô lên tối thiểu `11–12px`.

---

## 5. Prioritized backlog

Xếp theo thứ tự triển khai khi xây `apps/mobile`:

| #   | ID       | What to do                                                                                | Severity | Effort | Why it's here                                             |
| --- | -------- | ----------------------------------------------------------------------------------------- | -------- | ------ | --------------------------------------------------------- |
| 1   | ONB-01   | Dựng Staff Tab shell trong `apps/mobile` + lưu token `expo-secure-store`                  | Blocker  | L      | Nền tảng bắt buộc để app chạy được nghiệp vụ Staff        |
| 2   | NAV-01   | Chốt IA 3 tab (`Ca`, `Chụp`, `Cần xử lý`) + Expo Router Stack chuẩn                       | High     | M      | Quyết định cấu trúc thư mục route trước khi code màn hình |
| 3   | FLOW-01  | Gộp màn hình QR + Camera chụp kệ thành 1 màn hình duy nhất                                | High     | M      | Giảm thao tác lặp lại nhiều nhất mỗi ca                   |
| 4   | FLOW-02  | Bấm `"Châm"` mở thẳng Camera xác nhận có overlay thông tin ô                              | High     | M      | Loại bỏ bước trung gian thừa khi châm nhiều ô liên tiếp   |
| 5   | STATE-01 | Thêm Loading skeleton, Error + Retry, giữ ảnh cục bộ khi rớt mạng                         | High     | M      | Tránh mất ảnh / treo màn hình khi Wi-Fi cửa hàng yếu      |
| 6   | PLAT-01  | Đảm bảo vùng chạm ≥ 44–48dp cho nút camera và stepper                                     | High     | S      | Sửa ngay trong component primitive dùng chung             |
| 7   | PLAT-02  | Đặt ô tìm kiếm inline trong tab `Cần xử lý`                                               | High     | S      | Dễ dùng một tay hơn icon góc trên phải                    |
| 8   | FORM-01  | Hoàn thiện keyboard flow (`next`/`done` + `KeyboardAvoidingView`) ở Login                 | Medium   | S      | Tránh che nút đăng nhập                                   |
| 9   | FORM-02  | Thêm preset số lượng (`6`, `12`, `24`, `48`) + `BottomSheetTextInput` cho `BackroomSheet` | Medium   | S      | Tăng tốc báo hết kho                                      |
| 10  | VIS-01   | Tăng nét icon (`strokeWidth={2}`) và thêm ký hiệu trạng thái trong `ShelfGrid`            | Medium   | S      | Dễ nhìn dưới ánh đèn cửa hàng                             |

---

## 6. What's working, and what I left alone

**Nên giữ lại (What's working):**

- **Bản đồ kệ 3×4 `ShelfGrid` (`shelf-grid.tsx`):** Cách trực quan hóa vị trí từng ô theo đúng mặt kệ vật lý giúp nhân viên định vị ô `"B2"` hay `"C1"` trong 1 giây, tốt hơn hẳn dạng bảng chữ.
- **Hàng đợi `"Châm tất cả"` (`analysis-page.tsx` → `tasks-page.tsx`):** Gom các ô lỗi thành queue `Ô 1/3` → `Ô tiếp theo` giúp nhân viên dọn dứt điểm một kệ trong một lượt đứng tại chỗ.
- **Thao tác `"Báo hết kho"` 1 chạm (`BackroomSheet`):** Cho phép báo thiếu hàng ngay tại ngữ cảnh ô/cảnh báo mà không phải thoát ra menu khác.
- **Thẻ Ca trực quan (`shifts-page.tsx`):** Hiển thị tiến độ `"1/3 kệ chụp"`, viền nhấn khi gấp và đếm ngược ngay màn hình đầu tiên rất gọn và rõ ưu tiên.
- **Ngôn ngữ microcopy tiếng Việt ngắn gọn:** Các nhãn `"Ca"`, `"Chụp"`, `"Châm ngay"`, `"Hết kho"`, `"Đạt chuẩn"` rất sát ngôn ngữ vận hành cửa hàng.

**Giữ nguyên không cần phức tạp hóa (What I left alone, and why):**

- **Bảng màu tối (`#202634` / `#293042`) của `DESIGN.md`:** Nền tối rất hợp với app dùng camera nhiều trong cửa hàng (giảm chói và tiết kiệm pin). Không cần thêm chế độ sáng/tối cho Staff mobile.
- **Không cần biểu đồ, animation phức tạp hay dashboard KPI trên Staff:** Nhân viên chỉ cần biết _chụp kệ nào, châm ô nào, báo hết kho khi thiếu_. Việc không đưa chart/thống kê nặng vào Staff là quyết định đúng, nên giữ nguyên khi làm React Native.

---

## 7. Open questions

- **Tần suất quét QR thực tế:** Nhân viên có bắt buộc phải quét QR vật lý trên kệ để chống chụp nhầm kệ không, hay chỉ cần chọn nhanh `"Kệ 3"`? _(Nếu bắt buộc quét QR theo quy định vận hành, vẫn dùng chung 1 màn hình camera auto-detect QR trước khi mở nút chụp thay vì tách 2 màn hình như web)._
- **Làm việc offline:** Cửa hàng có khu vực mất sóng hoàn toàn (như kho sau) cần lưu hàng đợi chụp ảnh offline để tự đồng bộ sau không, hay chỉ cần nút `"Gửi lại"` tại chỗ là đủ?
- **Thông báo chuông (Bell sheet):** Danh sách thông báo ở icon chuông trên AppBar có thực sự cần thiết nếu mọi việc cần làm đã nằm trong tab `Ca` và `Cần xử lý`? _(Nếu không có thông báo hệ thống riêng, có thể bỏ luôn icon chuông để AppBar sạch hơn nữa)._
