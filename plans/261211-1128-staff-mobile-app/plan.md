---
title: "Build Store Staff Mobile App (apps/mobile)"
description: "Triển khai ứng dụng Store Staff trên React Native / Expo SDK 58 theo docs/ux/UX-Store-Staff-Mobile.md: gluestack-ui v5 + NativeWind v5, 2 tab + camera full-screen modal, Camera hợp nhất QR, ShelfGrid 3×4, M1–M5."
status: pending
priority: P1
effort: 14h
issue:
branch: dev
tags: [mobile, expo, react-native, gluestack-ui, staff]
blockedBy: []
blocks: []
created: 2026-12-11
---

# Build Store Staff Mobile App (`apps/mobile`)

## Overview

Xây dựng hoàn chỉnh luồng **Store Staff** trên `apps/mobile` (Expo SDK 58, React `19.3.0`, React Native `0.88.2`, Expo Router) bám sát tài liệu thiết kế [UX-Store-Staff-Mobile.md](../../docs/ux/UX-Store-Staff-Mobile.md), `apps/mobile/AGENTS.md` và `DESIGN.md`.

### Quyết định kiến trúc đã chốt

- **UI Kit & Styling:** `gluestack-ui v5` (copy-paste vào `src/components/ui/`) + NativeWind v5 (Tailwind CSS v4 CSS-first), map thẳng token dark của `DESIGN.md` (`#202634`, `#293042`, `#343A4B`, `#3F80EA`, font `Poppins`).
- **Bottom Sheet:** Dùng `gluestack-ui v5` `Actionsheet` (hoặc Expo Router `presentation: "formSheet"` / `@expo/ui`), **không** dùng `@gorhom/bottom-sheet` v5 do xung đột worklet với `react-native-reanimated` `4.7.1`.
- **Clean UI (kiểu Google / YouTube):** Tối giản chữ trên nút lớn/FAB/camera; ưu tiên icon `lucide-react-native` (`20–22dp`, `strokeWidth={2}`) kèm `accessibilityLabel`.
- **Shared Contracts:** Tái sử dụng 100% Zod schemas & types trong `packages/shared/src/schemas/staff.ts` và `packages/shared/src/types/staff.ts` (không viết DTO trùng lặp).
- **CV-Safe Image Pipeline:** Resize cạnh dài tối đa `1920–2048px`, JPEG `0.85–0.90` để giữ nét nhãn SKU cho Computer Vision, đồng thời giữ `photoUri` cục bộ khi rớt mạng.

## Phases

| #   | Phase                                                                      | Effort | Mục tiêu chính                                                                                   |
| --- | -------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------ |
| 1   | Foundation: `gluestack-ui v5` + NativeWind v5 + Auth (`expo-secure-store`) | 2.5h   | Cài đúng config monorepo, `DESIGN.md` theme, auth guard & M0 Login                               |
| 2   | Navigation 2 Tabs + Camera Modal + Lifecycle/State Guards                  | 2h     | Dựng 2 tab (`Ca`, `Cần xử lý`) + camera full-screen modal, stack routes & hook đóng sheet/camera |
| 3   | Data Layer, CV Image Pipeline & Shared Components                          | 2.5h   | Query hooks (`invalidateQueries`), nén ảnh CV, `ShelfGrid` 3×4, `BackroomSheet`                  |
| 4   | M1 (`Ca kiểm tra`) & M2 (`Camera hợp nhất QR + Chụp kệ`)                   | 3h     | Danh sách ca + Camera live auto-QR + chip chọn kệ + retry khi rớt mạng                           |
| 5   | M3 (`Phân tích`), M4 (`Cần xử lý`) & M5 (`Camera xác nhận`)                | 3h     | Bản đồ kệ, danh sách gộp + chi tiết, camera xác nhận theo queue                                  |
| 6   | Verification, Real-Device Checklist & Format/Type Checks                   | 1h     | `check`, `lint`, `fmt:check` và kiểm thử trên thiết bị thật / emulator                           |

---

## Phase 1 — Foundation: `gluestack-ui v5`, Theme & Auth (`M0`)

### Mục tiêu

Khởi tạo `gluestack-ui v5` + NativeWind v5 an toàn với monorepo `apps/mobile`, cấu hình token `DESIGN.md`, và hoàn thiện đăng nhập lưu token bền vững.

### Công việc chi tiết

1. **Cài đặt & cấu hình `gluestack-ui v5` (theo §13 của `UX-Store-Staff-Mobile.md`):**
   - Chạy `npx gluestack-ui@latest init` trong `apps/mobile` (chọn NativeWind v5 / Tailwind CSS v4), trỏ vào `src/global.css` và `src/components/ui/`.
   - Chỉnh `apps/mobile/metro.config.js`: bọc `withNativewind(config)` nhưng **giữ nguyên** `config.watchFolders` và `config.resolver.nodeModulesPaths` trỏ về monorepo root.
   - Kiểm tra `babel.config.js` (chỉ giữ `babel-preset-expo`, không thêm preset `nativewind/babel` cũ).
   - Tạo `apps/mobile/postcss.config.js` (`@tailwindcss/postcss`), cập nhật `src/global.css` với Tailwind v4 CSS-first + biến màu `DESIGN.md`, thêm `react-native-css-env.d.ts` (`/// <reference types="react-native-css/types" />`).
   - Ghim `"lightningcss": "1.30.1"` trong `package.json` nếu bundler yêu cầu.
   - Add các component nền tảng: `npx gluestack-ui@latest add button input badge toast actionsheet spinner`.
2. **Cài các gói Expo chính chủ SDK 58:**
   - `expo-camera`, `expo-secure-store`, `expo-image-manipulator`, `expo-haptics`, `expo-file-system`.
3. **Auth bền vững & M0 (`/(auth)/login`):**
   - Nâng cấp `apps/mobile/src/lib/api.ts`: thay `inMemoryToken` bằng `expo-secure-store` (đọc/lưu/xóa token an toàn).
   - Cập nhật `apps/mobile/src/app/(app)/_layout.tsx`: bật auth guard mặc định (redirect `/(auth)/login` khi chưa có token).
   - Hoàn thiện `apps/mobile/src/features/auth/components/login-form.tsx`: `KeyboardAvoidingView` + `ScrollView` (`keyboardShouldPersistTaps="handled"`), `returnKeyType="next"` / `"done"`, `textContentType="emailAddress"` / `"password"`, nút ẩn/hiện mật khẩu ≥ `44×44dp`.
4. **Spike Verification:** Chạy `bun run check`, `bun run lint`, `bun run start` và mở thử 1 nút `gluestack-ui` để xác nhận NativeWind v5 + Reanimated 4 chạy thông.

---

## Phase 2 — Navigation Shell (2 Tabs + Camera Modal) & Lifecycle/State Guards

### Mục tiêu

Dựng khung điều hướng 2 tab + camera full-screen modal + Expo Router Stack chuẩn và bộ hook quản lý vòng đời để **không bao giờ bị component cũ đè lên màn hình mới**.

### Công việc chi tiết

1. **Cấu trúc Route (`apps/mobile/src/app/(app)/`):**
   - `(tabs)/_layout.tsx`: Bottom Tab Bar 2 mục (**Ca** · **Cần xử lý**), bọc `useSafeAreaInsets()`, icon `lucide-react-native` (`20–22dp`, `strokeWidth={2}`).
   - `(tabs)/index.tsx`: wrapper mỏng render M1 (`ShiftsScreen`).
   - `capture.tsx`: cấu hình `presentation: "fullScreenModal"` trong `(app)/_layout.tsx`, wrapper mỏng render M2 (`CaptureScreen`).
   - `(tabs)/tasks/index.tsx`: wrapper mỏng render M4 (`TasksScreen`).
   - `(tabs)/tasks/[taskId].tsx`: wrapper mỏng render M4-Detail (`TaskDetailScreen`).
   - `analysis/[captureId].tsx`: wrapper mỏng render M3 (`AnalysisScreen`).
   - `restock.tsx`: cấu hình `presentation: "fullScreenModal"` trong `(app)/_layout.tsx`, render M5 (`RestockCameraScreen`).
2. **Lifecycle & Anti-Overlap Hooks (`src/features/staff/hooks/`):**
   - `useFocusCleanup(onBlur)`: dùng `useFocusEffect` cleanup để tự động đóng mọi `Actionsheet` / `Modal` và gọi `Keyboard.dismiss()` khi rời màn hình hoặc chuyển tab.
   - `useSheetBackHandler(isOpen, onClose)`: gắn `BackHandler` trên Android để nút Back cứng đóng sheet trước khi pop route.
   - `useActiveCamera()`: kết hợp `useIsFocused()` + `AppState` (`active` / `background`) để chỉ bật camera khi màn hình đang focus và app đang active, tự tắt `torch` khi rời màn hình.

---

## Phase 3 — Data Layer, CV Image Pipeline & Shared Components

### Mục tiêu

Chuẩn hóa API/Query layer, xử lý ảnh an toàn cho Computer Vision, và dựng 2 component cốt lõi dùng lại nhiều nơi (`ShelfGrid`, `BackroomSheet`).

### Công việc chi tiết

1. **API & TanStack Query (`src/features/staff/api/`, theo đúng mẫu `apps/web/src/features/staff/api/`):**
   - Tái sử dụng 100% schemas & types từ `@retaileye/shared` (`StaffShiftList`, `StaffShelfCell`, `StaffAlert`, `StaffBackroomRequest`...).
   - Tạo đủ 4 file theo chuẩn web: `keys.ts`, `staff-store.ts` (mock store + seed đầy đủ cho `STORE_STAFF`), `use-staff-queries.ts`, `use-staff-mutations.ts`.
   - Thiết kế lớp `staffService` tách biệt (mock mặc định, có sẵn interface & `FormData` upload helper cho `apiClient`) để sau này có backend chỉ cần đổi implementation bên trong service mà **không sửa bất kỳ UI/hook nào**.
   - Không dùng `initialData` che mất trạng thái loading/error; giữ delay mô phỏng nhẹ + hỗ trợ `invalidateQueries` đồng bộ cho `shifts`, `analysis`, và `tasks` sau mỗi mutation (`capture`, `restock`, `backroom`).
2. **CV-Safe Image Pipeline (`src/features/staff/lib/image-pipeline.ts`):**
   - Dùng `expo-image-manipulator`: chỉ resize nếu `width > 2048 || height > 2048` (giữ cạnh dài `1920–2048px`), xuất JPEG `compress: 0.88` (giữ rõ nhãn SKU cho Computer Vision).
   - Lưu bản tạm `photoUri` vào `FileSystem.cacheDirectory` để hỗ trợ nút `[ Gửi lại ]` khi rớt mạng; xóa file tạm sau khi upload thành công.
3. **Shared Staff Components (`src/features/staff/components/`):**
   - `ShelfGrid.tsx`: Lưới 3×4 hiển thị mã ô (`A1`..`C4`, ≥ `11–12px`, kiểm soát `maxFontSizeMultiplier`), màu theo `DESIGN.md` + ký hiệu góc ô (`✓`, `!`, `×`, `?`, `—`), chạm ô mở `CellDetailSheet`.
   - `CellDetailSheet.tsx`: `gluestack-ui` `Actionsheet` hiển thị ảnh crop ô, SKU kỳ vọng, confidence AI, nút `Châm ô này` (đóng sheet trước rồi `router.push` sang M5).
   - `BackroomSheet.tsx`: `gluestack-ui` `Actionsheet` + `KeyboardAvoidingView`, hàng chip chọn nhanh (`6`, `12`, `24`, `48`), stepper `−`/`+` ≥ `44×44dp`, chạm số nhập `number-pad`, ô ghi chú tùy chọn.

---

## Phase 4 — M1 (`Ca kiểm tra`) & M2 (`Camera hợp nhất QR + Chụp kệ`)

### Mục tiêu

Hoàn thiện 2 màn hình thao tác đầu ca với tốc độ mở nhanh và ít chạm nhất.

### Công việc chi tiết

1. **M1 — `ShiftsScreen` (`src/features/staff/components/shifts-screen.tsx`):**
   - `AppBar` gọn (tiêu đề `"Ca kiểm tra"` + Avatar mở `Actionsheet` đăng xuất).
   - `SegmentControl` (`Hôm nay` / `Tuần này`), `RoundCard` (tên ca, khung giờ, tiến độ `1/3 kệ chụp`, viền nhấn + `CountdownBadge` đỏ < 30p).
   - `FAB` tròn `56×56dp` icon-only (camera, không chữ) góc dưới phải.
   - `PullToRefresh`, 3 skeleton cards khi loading, error banner + cache fallback, empty state `"Chụp tự do"`.
2. **M2 — `CaptureScreen` (`src/features/staff/components/capture-screen.tsx`):**
   - `CameraView` (`expo-camera`) điều khiển bởi `useActiveCamera()`, `barcodeScannerSettings={{ barcodeTypes: ["qr"] }}` chạy nền.
   - Nhận diện được QR → `Haptics.notificationAsync(Success)` + tự chọn chip kệ + badge `"Đã khớp QR"`.
   - `ShelfQuickChips` cuộn ngang (`Kệ 1`, `Kệ 2`, `Kệ 3`...) + nút icon `⌨` mở `ManualCodeSheet` (autocomplete mã kệ).
   - `CaptureButton` `72×72dp` icon-only ở vùng ngón cái, khóa ngay khi bấm (chống bấm đúp); nếu chưa chọn kệ → rung nhẹ + highlight hàng chip.
   - `CloseButton` (`✕`) & `TorchToggle` (`🔆`) ≥ `48×48dp` + `useSafeAreaInsets()` + `accessibilityLabel`.
   - Xử lý rớt mạng: giữ `photoUri` + hiện banner `[ Gửi lại ]` / `[ Chụp lại ]`. Xử lý từ chối quyền camera: nút `Linking.openSettings()`.

---

## Phase 5 — M3 (`Phân tích`), M4 (`Cần xử lý`) & M5 (`Camera xác nhận`)

### Mục tiêu

Khép kín vòng lặp phát hiện lỗi → châm hàng → chụp xác nhận → tự đóng task.

### Công việc chi tiết

1. **M3 — `AnalysisScreen` (`src/features/staff/components/analysis-screen.tsx`):**
   - Header (`←`, `Kệ 3 · v3`, `Chụp lại`), `ShelfGrid` 3×4, legend 1 dòng (`✓12 ×1 !1 ?1 —1`).
   - `IssueList` với nút `[Châm]` và `[Hết kho]` (≥ `44dp`), `PrimaryCTA` `[ Châm tất cả (N ô) ]` ghim đáy (bấm được ngay cả khi đang phân tích hoặc `Chờ duyệt`).
   - Trạng thái đạt chuẩn (`0` lỗi) → thẻ xanh `"Kệ đạt chuẩn ✓"` + `[ Chụp kệ tiếp ]`.
2. **M4 & M4-Detail — `TasksScreen` & `TaskDetailScreen`:**
   - Tab `Cần xử lý (N)` / `Đã xong`, ô tìm kiếm inline ngay đầu danh sách, `FilterChips` cuộn ngang (`Tất cả`, `Trống`, `Sai SKU`, `Chờ duyệt`).
   - `TaskDetailScreen`: ảnh khoanh đậm ô lỗi, số lượng `0/4`, thời gian mất hàng, timeline lịch sử, action bar dính đáy `[ Châm ngay ]` + `[ Báo hết kho ]`.
3. **M5 — `RestockCameraScreen` (`src/features/staff/components/restock-camera-screen.tsx`):**
   - Mở thẳng `CameraView` (gated by `useActiveCamera()`), header tối giản `✕ (48dp)` + `Ô A2 (1/3) · Kệ 3`, thanh ngữ cảnh bán trong suốt ghim trên (`Sting 330ml · Cần 4`).
   - Thanh đáy `useSafeAreaInsets()`: `[ Hết kho ]` + `CaptureButton` icon-only `( ◉ )` (khóa chống bấm đúp).
   - Overlay kết quả tại chỗ:
     - **Đạt (`stocked`):** Nền xanh `#4BBF73` + `[ Ô tiếp theo (2/3) ]` (reset transient state ngay tại chỗ) hoặc `[ Xong ]` + `invalidateQueries`.
     - **Chưa đạt / Không đọc được:** `[ Chụp lại ]` + `[ Hết kho ]`.
     - **Rớt mạng:** `[ Gửi lại ]` + `[ Chụp lại ]`.

---

## Phase 6 — Verification & Real-Device Checklist

### Lệnh kiểm tra bắt buộc (từ root & `apps/mobile`)

1. `bun run check` (root — kiểm tra toàn monorepo không lỗi TypeScript).
2. `bun run --filter=mobile lint` (hoặc `cd apps/mobile; bun run lint`).
3. `bun run fmt:check` (root).
4. `bun run build --filter=web` (đảm bảo không ảnh hưởng `apps/web`).

### Checklist test trên thiết bị thật / Emulator

- [ ] Cold start → guard redirect Login → đăng nhập lưu `expo-secure-store` → tắt mở lại app vẫn vào thẳng M1 (`Ca`).
- [ ] M2: Quét QR tự động rung + đổi chip; chạm chip đổi kệ 1 chạm; bấm `Capture` không bị double-submit; tắt máy bay test `[ Gửi lại ]`.
- [ ] Chuyển tab / push route khi đang mở `BackroomSheet` hoặc `CellDetailSheet` → sheet tự đóng, không đè lên màn hình mới; nút Back cứng Android đóng sheet trước.
- [ ] M5: Châm nhiều ô liên tiếp qua `Ô tiếp theo (2/3)` → overlay cũ và ảnh tạm được clear sạch; quay lại M1/M3/M4 thấy tiến độ cập nhật ngay.
- [ ] Kiểm tra vùng an toàn (notch/Dynamic Island iOS, thanh cử chỉ Android) trên M2, M3, M5.

## Scope Decisions (Đã chốt)

1. **Dữ liệu & API:** Dùng **mock store đầy đủ** (theo cấu trúc `apps/web/src/features/staff/api/`), tách sẵn lớp service + `FormData` upload helper cho `apiClient` để sau này nối backend chỉ thay ở 1 chỗ.
2. **Phạm vi vai trò:** Chỉ triển khai cho **Store Staff (`M0`–`M5`)** trong `apps/mobile` (chưa làm `STORE_MANAGER` hay role khác).
