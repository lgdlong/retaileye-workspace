# Phase 4 — A2: Shelves & QR

**Priority:** P1 · **Status:** pending · **Effort:** 2h · **Depends:** phase 2 · **Ngoài scope:** corner marker + trạng thái Nháp (backlog #6), tách Xem/In (backlog #8)

## Context Links

- Mock: `mock-ui/admin/screens-1.js:147-203`, `events.js:30-38,170-181,295-322`, `app.js:83-87,202-254,326-360`
- Dialog QR markup: `mock-ui/admin/index.html:226-268`; CSS: `admin.css` (`.modal-qr`, `.qr-preview-card`, dots), `components.css` (modal)
- Route: `routes/admin/shelves.tsx`

## Overview

Bảng kệ + in QR. QR sinh thật bằng `qrcode` (nội dung = mã kệ), kích thước giữ 160×160 như mock.

## Requirements

1. Toolbar: hint trái `Đăng ký kệ trước khi dán mã QR lên kệ` + nút `+ Thêm kệ` (primary).
2. Card "Danh sách kệ & mã QR" + đếm `N kệ`; bảng 5 cột: **Mã kệ / Cửa hàng / Loại / Số ô / QR**; cột QR chứa badge map từ `qrStatus` (`printed`→`Đã in` success, `pending`→`Chưa in` muted) + nút `In QR` (outline, sm). Cột Loại map `chilled`→`Mát`, `dry`→`Khô`.
3. Lọc `q` trên mã + cửa hàng + loại + trạng thái QR; dòng rỗng colspan 5.
4. Dialog In QR (360px): nền `card`, thẻ trắng bo 4px padding `24 20 18`, 4 chấm 10px viền `primary` ở 4 góc, QR 160px, mã kệ monospace 14/600 letter-spacing `.04em`, dòng `{cửa hàng} · Kệ {loại} ({số ô} ô)` 11px `#545968`, footer `Đóng` (outline) + `In` (primary).
5. Bấm `In` → `qrStatus = "printed"`, toast `Đã gửi lệnh in mã QR {code}`, audit log; đóng dialog.
6. Dialog `Thêm kệ`: mã (uppercase, bắt buộc), cửa hàng (select từ store, bắt buộc), loại (giá trị `chilled`/`dry`, nhãn `Mát`/`Khô`), số ô (number, mặc định 12, parse int fallback 12); mã trùng → toast lỗi `Mã kệ {code} đã tồn tại`, **không** đóng dialog.
7. Tạo kệ mới: `qrStatus: "pending"`; audit log `tạo kệ {code}`; toast `Đã tạo kệ {code}`.

## Related Code Files

**Create**

- `features/admin/components/shelves-page.tsx`
- `features/admin/components/dialogs/qr-modal.tsx`, `shelf-modal.tsx`
- `features/admin/lib/qr.ts` (bọc `qrcode` → svg string, kích thước 160, margin 0, màu `#202634` trên trắng)

**Modify**

- `features/admin/index.ts`, `features/admin/api/use-admin-queries.ts` (`shelvesQueryOptions`), `use-admin-mutations.ts` (`createShelf`, `markQrPrinted`)
- `routes/admin/shelves.tsx`; `package.json` (`qrcode`, `@types/qrcode`)

## Architecture

`qr.ts`:

```ts
import QRCode from "qrcode"
export async function shelfQrSvg(code: string): Promise<string> {
  return QRCode.toString(code, {
    type: "svg",
    margin: 0,
    width: 160,
    color: { dark: "#202634", light: "#FFFFFF" },
  })
}
```

Render bằng `dangerouslySetInnerHTML` **chỉ** cho output của thư viện với input đã validate theo `ShelfSchema.code` (`/^[A-Z0-9-]+$/`), không dùng cho dữ liệu người dùng tự do.
Dialog QR dùng `useQuery` cho svg (memo theo code) hoặc `useEffect` + state; tránh tạo mỗi render.

## Implementation Steps

1. `bun add qrcode` + `bun add -d @types/qrcode`.
2. `lib/qr.ts` + kiểm: cùng mã → cùng svg; svg chứa `viewBox`.
3. `shelves-page`: bảng + lọc + nút; mở dialog theo `shelf.code` state.
4. `qr-modal`: layout đúng px ở trên; đóng bằng Esc/overlay/Đóng (shadcn lo sẵn).
5. `shelf-modal`: validate + trùng mã (kiểm trước khi mutate để giữ dialog mở), toast lỗi.
6. Mutation `markQrPrinted` cập nhật store + log.
7. Ảnh parity bảng + dialog QR so `mock-ui/admin`.

## Todo List

- [ ] `lib/qr.ts` + dep
- [ ] `shelves-page` (bảng, lọc, đếm)
- [ ] `qr-modal` (4 chấm, mã monospace, 2 nút)
- [ ] `shelf-modal` (validate, trùng mã, số ô mặc định 12)
- [ ] Mutation in QR + audit log
- [ ] Ảnh parity

## Success Criteria

- QR quét được bằng điện thoại và ra đúng chuỗi mã kệ (kiểm 1 mã).
- Bảng hiển thị đủ 3 dòng seed; bấm In dòng `KE-Q1-03` → badge đổi `Đã in`, A5 có log mới.
- Dialog cao/rộng khớp mock 360px; chấm góc và chữ mã đúng vị trí.

## Risk Assessment

| Rủi ro                           | Giảm thiểu                                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------------- |
| QR quá dày → khó quét ở 160px    | `width: 160`, `margin: 0`, EC level mặc định M; kiểm bằng camera                            |
| `dangerouslySetInnerHTML`        | Chỉ nhận svg từ `qrcode`, input khớp regex; không render chuỗi khác                         |
| Quyết định #2 thêm corner marker | Schema đã tách `Shelf`; nếu chốt spec thì thêm cột/field ở phase này, không đụng phase khác |

## Security Considerations

- `qrcode` chạy client, không gửi mã kệ ra ngoài.
- Không dựng HTML từ input; `dangerouslySetInnerHTML` chỉ cho svg sinh bởi thư viện.

## Next Steps

Phase 5 (A3) tái dùng dialog pattern đóng/mở + `page-card`.
