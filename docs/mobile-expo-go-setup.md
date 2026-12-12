# Chạy app mobile RetailEye bằng Expo Go (dành cho người mới)

Mục tiêu: từ máy chưa cài gì → mở app Store Staff trên điện thoại thật trong ~15 phút.
Bạn **không** cần biết React Native, không cần Android Studio/Xcode, không cần backend (app đang chạy dữ liệu mock).

---

## 0. Bạn cần chuẩn bị

| Thứ         | Yêu cầu                                               |
| ----------- | ----------------------------------------------------- |
| Máy tính    | Windows / macOS, có mạng Wi-Fi                        |
| Điện thoại  | Android hoặc iPhone, **cùng mạng Wi-Fi với máy tính** |
| App Expo Go | Cài từ CH Play / App Store                            |
| Bun         | Phiên bản ≥ 1.4.5 (repo pin `bun@1.4.5`)              |
| Node.js     | ≥ 20 (Expo yêu cầu) — chỉ cần cho các tool của Expo   |

> **Không dùng `npm install` / `yarn`.** Workspace này dùng protocol `workspace:*` trong `package.json`, npm/yarn sẽ báo lỗi `EUNSUPPORTEDPROTOCOL`. Chỉ dùng **Bun**.

---

## 1. Cài Bun

PowerShell:

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

Đóng terminal, mở lại, kiểm tra:

```powershell
bun --version
```

Thấy `1.4.x` là được.

---

## 2. Lấy code và cài dependency

Chạy **ở thư mục gốc repo** (`retaileye-workspace`), không phải trong `apps/mobile`:

```powershell
bun install
```

Lần đầu mất 1–3 phút. Chạy lại không sao (Bun có cache).

Không tự nâng version thư viện (`expo install --fix`, `bun update`) trong lúc học: các gói native đã được pin đúng bộ version mà Expo Go của SDK 58 chứa sẵn. Lệch version native là nguyên nhân phổ biến nhất khiến app crash ngay khi mở.

Kiểm tra nhanh dependency mobile đã có:

```powershell
Test-Path apps/mobile/node_modules
```

Kết quả `True` là đúng.

---

## 3. Biến môi trường: **không cần làm gì**

App chạy hoàn toàn bằng dữ liệu mock, không gọi backend. Đừng tạo file `.env` — mọi thứ vẫn chạy.

> **Đừng copy `.env.example` ở root.** File đó dành cho web. Nếu bạn tự tạo `apps/mobile/.env` và đặt `EXPO_PUBLIC_API_BASE_URL`, đăng nhập sẽ gọi backend thật và treo vì backend không chạy.
>
> Chỉ khi nào thật sự nối backend: tạo `apps/mobile/.env` với `EXPO_PUBLIC_API_BASE_URL=http://<IP-LAN-máy-tính>:8080/api/v1` (xem `ipconfig`, mục IPv4 — **không** dùng `localhost`, vì trên điện thoại `localhost` là chính điện thoại), rồi restart Metro. Biến `EXPO_PUBLIC_*` được nhúng lúc build nên sửa `.env` phải restart.

---

## 4. Bật Metro (server phát triển)

Ở **thư mục gốc repo** (nơi có `package.json` gốc):

```powershell
bun run mobile
```

Lệnh này tương đương `bun run --cwd apps/mobile start` — không cần `cd apps/mobile`.

Cần thêm cờ của Expo thì nối sau `--`, ví dụ `bun run mobile -- --clear` (xoá cache) hoặc `bun run mobile -- --tunnel` (khi QR không kết nối được).

Đợi đến khi terminal hiện **QR code** và dòng kiểu:

```text
› Metro waiting on exp://192.168.x.x:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)
```

Giữ terminal này mở trong suốt thời gian dùng app. Đây là nơi hiện log và lỗi.

> `bun run dev` ở root chỉ chạy **web** (Turbo); `apps/mobile` không có script `dev`. Muốn lên điện thoại thì dùng `bun run mobile` như trên. Lần đầu nên chạy đúng một app cho dễ hiểu lỗi.

---

## 5. Mở app trên điện thoại

1. Điện thoại **kết nối cùng Wi-Fi** với máy tính.
2. Mở **Expo Go**.
3. **Android:** bấm _Scan QR code_ → quét QR trên terminal.
   **iPhone:** mở app **Camera** mặc định → quét QR → bấm thông báo mở bằng Expo Go.
   (iPhone dùng Camera, **không** dùng nút trong Expo Go.)
4. Lần đầu iOS sẽ hỏi _"Expo Go muốn tìm thiết bị trong mạng cục bộ"_ → chọn **Allow**.
5. Chờ vài chục giây (bundle lần đầu chậm). App mở vào màn hình có 2 tab **Ca** và **Cần xử lý**.

Nếu thấy 2 tab trên và không có màn hình đỏ → **thành công**.

---

## 6. Thao tác hằng ngày

Chỉ cần biết các phím trong terminal Metro:

| Phím       | Tác dụng                          |
| ---------- | --------------------------------- |
| `r`        | Reload app                        |
| `c`        | Xoá cache Metro rồi khởi động lại |
| `j`        | Mở debugger                       |
| `m`        | Mở menu dev trên điện thoại       |
| `Ctrl + C` | Tắt Metro                         |

Sửa file trong `src/` → điện thoại tự cập nhật (~1 giây) nhờ Fast Refresh. Không cần quét QR lại.

Cấu trúc tối thiểu cần biết:

```text
apps/mobile/src/app/       # mỗi file = 1 màn hình (Expo Router)
apps/mobile/src/features/  # logic + UI theo tính năng
```

---

## 7. Lỗi thường gặp

| Hiện tượng                                             | Nguyên nhân                                                    | Cách sửa                                                                                                                                                                                 |
| ------------------------------------------------------ | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Project is incompatible with this version of Expo Go` | Bản Expo Go trên store không khớp SDK 58                       | **Android:** tải đúng APK SDK 58 tại https://expo.dev/go (chọn SDK 58) rồi cài đè. **iOS:** không hạ được Expo Go → dùng Android, hoặc chạy thử bản web: `bun run --cwd apps/mobile web` |
| Quét mãi không kết nối, không báo gì                   | Khác mạng / firewall Windows chặn                              | Cho phép "Node.js JavaScript Runtime" trong Windows Firewall (Private). Tắt VPN. Hoặc dùng tunnel: `bun run mobile -- --tunnel` (lần đầu hỏi cài `@expo/ngrok` → `y`)                    |
| `Unable to resolve module ...`                         | Chưa `bun install` ở root, hoặc cache cũ                       | `bun install` ở root, sau đó `bun run mobile -- --clear`                                                                                                                                 |
| `Port 8081 is running this app in another window`      | Còn một Metro cũ đang chạy                                     | Chọn `Y` để dùng port khác, hoặc tắt terminal cũ / `taskkill /F /IM node.exe`                                                                                                            |
| Màn hình đỏ `Metro has encountered an error`           | Lỗi code, không phải lỗi cài đặt                               | Đọc log trong terminal; sửa xong bấm `r`                                                                                                                                                 |
| Trắng màn hình, không lỗi                              | Bundle lỗi im lặng / cache                                     | Bấm `c` trong terminal, hoặc tắt Metro rồi `bun run mobile -- --clear`                                                                                                                   |
| Đăng nhập xoay mãi                                     | Bạn đã đặt `EXPO_PUBLIC_API_BASE_URL` nhưng backend không chạy | Xoá biến đó trong `apps/mobile/.env`, restart Metro                                                                                                                                      |
| App đòi quyền Camera                                   | Bình thường: dùng để quét QR/chụp kệ                           | Bấm **Cho phép**; nếu lỡ từ chối: Cài đặt → Expo Go → Camera                                                                                                                             |
| Sửa code không thấy đổi                                | Fast Refresh kẹt                                               | Bấm `r`; nếu vẫn vậy `c`                                                                                                                                                                 |

---

## 8. Checklist "đã chạy đúng"

- [ ] `bun --version` ≥ 1.4.5
- [ ] `bun install` ở root không lỗi
- [ ] `bun run mobile` ở root hiện QR
- [ ] Expo Go trên điện thoại mở được app, thấy tab **Ca** / **Cần xử lý**
- [ ] Không có màn hình đỏ
- [ ] Sửa 1 dòng text trong `src/app/(app)/(tabs)/index.tsx` → điện thoại tự đổi

Xong cả 6 mục là môi trường của bạn hoạt động đầy đủ.

---

## 9. Khi nào phải bỏ Expo Go

Expo Go là sandbox: chỉ chứa sẵn các module phổ biến. Khi project thêm thư viện native **chưa có trong Expo Go** (native module tự viết, SDK bên thứ ba...) thì phải chuyển sang **development build** (`npx expo run:android` / `expo-dev-client`). Hiện tại app chỉ dùng module có sẵn trong Expo Go nên chưa cần.
