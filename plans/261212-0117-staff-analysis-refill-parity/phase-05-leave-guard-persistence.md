# Phase 5 — Hộp hỏi khi thoát + giữ trạng thái

## Mục tiêu

Rời màn Kết quả phân tích khi ca còn kệ chưa chụp → hỏi một lần, `Để sau` **vẫn thoát**, mọi thứ đã làm được giữ
nguyên. Không khoá ai, không hỏi lặp.

Đọc trước: `plan.md` §2.5, §2.2 (`C17`), §2.3.

## File

| File                                                            | Việc                     |
| --------------------------------------------------------------- | ------------------------ |
| `apps/mobile/src/features/staff/components/analysis-screen.tsx` | hook chặn rời màn        |
| `apps/web/src/features/staff/components/analysis-page.tsx`      | `useBlocker` + hộp thoại |
| (không thêm file mới)                                           |                          |

## Các bước

### Mobile — một hook phủ đủ 3 đường

- [ ] **5.1** Dùng `usePreventRemove` **export từ `expo-router`** — đã xác nhận có trong bản cài
      `expo-router@58.0.35` (`build/exports.d.ts:33`). Không import `@react-navigation/native`: package đó **không**
      được cài trong `apps/mobile`, import sẽ không resolve.
- [ ] **5.2** `const navigation = useNavigation()` (cũng từ `expo-router`). Một hook phủ cả 3 đường (`←`, back cứng
      Android, gesture vuốt cạnh):

```ts
usePreventRemove(phase === "capturing", ({ data }) => {
  if (allowLeaveRef.current) return navigation.dispatch(data.action) // màn tự điều hướng → cho qua
  Alert.alert(
    `Còn ${remainingShelves.length} kệ chưa chụp`, // C17: số động
    `${remainingShelves.join(", ")} vẫn được giữ lại. Chụp tiếp để chỉ đi kho một lần.`,
    [
      { text: "Chụp tiếp", style: "cancel" }, // ở lại
      { text: "Để sau", onPress: () => navigation.dispatch(data.action) },
    ],
  )
})
```

- [ ] **5.3** Điều hướng **do chính màn hình phát ra** (CTA `Chụp …`, `Đi lấy hàng`, `Xem tất cả`, chip kệ) phải
      bật cờ trước rồi tắt sau — nếu không, bấm "Chụp Kệ 5" sẽ bị chính hộp hỏi chặn:

```ts
function leaveTo(fn: () => void) {
  allowLeaveRef.current = true
  fn()
  setTimeout(() => {
    allowLeaveRef.current = false
  }, 0)
}
```

      Cờ phải là `useRef`, **không phải** `useState`: đổi ref không re-render, và hook `usePreventRemove` chỉ cần
      điều kiện `phase === "capturing"` (đọc ở render) — cờ được xét **bên trong** callback.

- [ ] **5.4** `remainingShelves` = `run.shelfIds` trừ kệ đã chụp (`captured`), sort tự nhiên; quá 4 kệ thì cắt
      `Kệ 3, Kệ 4, Kệ 5, …` để không tràn 3 dòng.
- [ ] **5.5** `usePreventRemove` phải được gọi **vô điều kiện** (rules of hooks); điều kiện chặn là tham số đầu:
      `usePreventRemove(phase === "capturing" && run.shelfCount > 0, cb)`. Không đặt hook trong `if`.
- [ ] **5.6** Khi sheet chi tiết ô / bàn phím đang mở, hộp hỏi không được xen vào: `useSheetBackHandler` hiện có
      đã chặn back trước; kiểm tay rằng đóng sheet không kéo theo hộp hỏi.

### Web — `useBlocker` (đã xác nhận có trong `@tanstack/react-router@1.171.0`)

- [ ] **5.7**

```ts
const blocker = useBlocker({
  shouldBlockFn: () => phase === "capturing" && !allowLeaveRef.current,
  withResolver: true,
})
```

- [ ] **5.8** Hộp thoại: tái dùng `BottomSheet` sẵn có của staff (không thêm `<dialog>` mới) với `C17`;
      `Chụp tiếp` → `blocker.reset()`; `Để sau` → `blocker.proceed()`.
- [ ] **5.9** Cùng cơ chế cờ `allowLeaveRef` cho các nút tự điều hướng (chip kệ, `Xem tất cả`, `Đi lấy hàng`).
      **Không** bật `enableBeforeUnload` (đóng tab ngoài phạm vi — §2.5).
- [ ] **5.10** Không chặn khi `activeTask` đang chạy nếu phase là `capturing`? Ngược lại: nhiệm vụ đột xuất cũng
      cần chụp đủ kệ → **vẫn chặn**. Chỉ kiểm tra `phase`, không kiểm tra `taskId`.

### Giữ trạng thái

- [ ] **5.11** Xác nhận bằng tay: chụp 2/5 → thoát (`Để sau`) → vào lại màn Kết quả phân tích → vẫn `2/5 kệ`,
      dải kệ vẫn đánh dấu đúng, tick `Đã lấy` (nếu có) vẫn còn.
- [ ] **5.12** Không thêm `AsyncStorage`/`localStorage`. Lý do đã ghi ở plan §0 + comment `shortcut:` Phase 4.

## Nghiệm thu

| Kịch bản                    | Mobile                   | Web                                    |
| --------------------------- | ------------------------ | -------------------------------------- |
| Bấm `←` khi 2/5 kệ          | Hộp hỏi `C17`            | Điều hướng trong app → hộp thoại `C17` |
| Bấm `Để sau`                | Thoát, vào lại còn `2/5` | Như trên                               |
| Back cứng Android / gesture | Hộp hỏi (cùng handler)   | —                                      |
| Bấm `Chụp Kệ 5`             | Không hỏi, sang màn chụp | Như trên                               |
| Đã chụp đủ 5/5              | Không hỏi                | Không hỏi                              |
| Mở sheet ô rồi back         | Đóng sheet, không hỏi    | Đóng sheet, không hỏi                  |

- [ ] `bun run check` xanh; `bun run --filter=mobile check` xanh.
- [ ] Commit: `feat(staff): confirm before leaving analysis with uncaptured shelves`.

## Rủi ro

- **Hỏi lặp**: mỗi lần back lại bấm là một lần hỏi. Chấp nhận (người dùng yêu cầu hỏi khi thoát); không lưu
  "đã hỏi" để tránh im lặng bỏ qua kệ.
- **Chặn nhầm điều hướng do chính màn hình**: checklist 5.2/5.9 là điều kiện sống còn — test tay đủ 3 nút CTA.
- `useBlocker` chặn cả `navigate` từ nav bar: mong muốn. Nhưng nếu nav bar nằm ngoài router tree thì nó không bị
  chặn — kiểm tay một lần, ghi kết quả vào PR.
