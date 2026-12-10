# Phase 3 — A1: Stores & users

**Priority:** P1 · **Status:** pending · **Effort:** 2h · **Depends:** phase 2 · **Ngoài scope:** StoreDetail panel, giờ mở cửa, Ngừng hoạt động, đăng nhập cuối, đặt lại mật khẩu (backlog #1–#5)

## Context Links

- Mock: `mock-ui/admin/screens-1.js:6-145`, `events.js:7-28,324-375`, `app.js:21-81,503-521`
- Dialog markup: `mock-ui/admin/index.html:448-513` (cửa hàng), `515-590` (người dùng)
- Route: `routes/admin/stores.tsx`, `routes/admin/users.tsx`; search param `role`

## Overview

Tách tab A1 thành 2 URL thật. Bảng + dialog thêm mới; bộ lọc vai trò chỉ ở `/admin/users`.

## Requirements — `/admin/stores`

1. Tab bar 2 tab dạng gạch chân 2px primary, nhãn kèm số lượng `Cửa hàng (3)` / `Người dùng (5)`; tab là `Link`.
2. Toolbar phải: nút `+ Thêm cửa hàng` (primary).
3. Card "Danh sách cửa hàng" + đếm `N cửa hàng`; bảng 5 cột: **Mã / Tên / Địa chỉ / Số kệ / Trạng thái**; badge map từ `status` (`active`→`Hoạt động` success, `paused`→`Tạm dừng` muted); dòng rỗng `Không có cửa hàng phù hợp` colspan 5.
4. Lọc theo `q` trên mã + tên + địa chỉ + trạng thái.
5. Dialog `Thêm cửa hàng`: mã, tên, địa chỉ (cả 3 bắt buộc); lưu → chèn đầu danh sách, `shelvesCount: 0`, `status: "active"`; toast `Đã thêm cửa hàng {tên}`; ghi audit log (mục #7).

## Requirements — `/admin/users`

1. Cùng tab bar; toolbar trái có select lọc vai trò: `Tất cả vai trò / Store Staff / Store Manager / Chain Manager / System Admin` (giá trị param là enum hoặc rỗng = tất cả), lưu ở search param `role`.
2. Card "Danh sách người dùng" + `N tài khoản`; bảng 5 cột: **Họ tên / Email / Vai trò / Cửa hàng / Trạng thái**; badge vai trò: Store Staff (info), Store Manager (primary), Chain Manager (warning), System Admin (muted); dòng rỗng colspan 5.
3. Lọc kết hợp `role` + `q` (tên, email, vai trò, cửa hàng).
4. Dialog `Thêm người dùng`: **Họ tên / Email / Vai trò / Cửa hàng**; select vai trò giá trị `STAFF | STORE_MANAGER | CHAIN_MANAGER | ADMIN`, nhãn lần lượt `Store Staff / Store Manager / Chain Manager / System Admin`; danh sách cửa hàng lấy từ store (giá trị seed: `Q1`, `Q3`); vai trò `CHAIN_MANAGER`/`ADMIN` → cửa hàng tự gán `Toàn chuỗi`; email phải đúng định dạng (Zod `email`) → lỗi inline `Email không hợp lệ`; tên rỗng → `Họ tên không được để trống`.
5. Toast `Đã thêm người dùng {tên}`; audit log.

## Related Code Files

**Create**

- `features/admin/components/stores-page.tsx`, `users-page.tsx`
- `features/admin/components/data-tabs.tsx`, `page-card.tsx`, `badge.tsx`, `empty-row.tsx`
- `features/admin/components/dialogs/store-modal.tsx`, `user-modal.tsx`

**Modify**

- `features/admin/index.ts` (export 2 page), `features/admin/api/use-admin-mutations.ts` (createStore, createUser)
- `routes/admin/stores.tsx`, `routes/admin/users.tsx`

## Architecture

`data-tabs` nhận `active: "stores" | "users"` và 2 `Link` (`/admin/stores`, `/admin/users`) + số lượng từ query.
Bảng dùng `<table>` với class riêng ở `components/table.tsx` (th/padding 12, border-subtle, hover `rgba(255,255,255,.02)`).
Dialog dùng shadcn `Dialog` (đã có focus trap/Esc/overlay) + form local state; submit gọi mutation TanStack Query, `onSuccess` → toast + đóng.

## Implementation Steps

1. `data-tabs`, `page-card`, `badge`, `empty-row`, `table` (dùng chung các phase sau).
2. `stores-page`: đọc `useStoresQuery()`, lọc `q`, render bảng; nút + dialog.
3. `user-modal`: state role; `store` disable + value `Toàn chuỗi` khi role CM/SA; validate Zod (`UserSchema` shape + email) trước khi mutate.
4. `users-page`: select `role` ghi vào `navigate({ search })`; lọc `q`.
5. Toast (sonner) + audit log ở mutation.
6. `bun run check`, ảnh 2 màn so mock.

## Todo List

- [ ] Component dùng chung (tabs/card/badge/table/empty)
- [ ] `/admin/stores` + dialog thêm cửa hàng
- [ ] `/admin/users` + lọc vai trò (search param) + dialog thêm người dùng
- [ ] Validation + toast + audit log
- [ ] Ảnh parity 2 màn

## Success Criteria

- Số trên tab khớp dữ liệu; đổi tab đổi URL; Back/Forward giữ đúng tab.
- Thêm cửa hàng/người dùng → bảng + đếm + A5 log tăng ngay (không reload).
- Refresh trang vẫn giữ `?role=Store Staff` và danh sách lọc đúng.
- Ảnh chụp khớp mock về cột, nhãn, kích thước chữ, badge.

## Risk Assessment

| Rủi ro                                                    | Giảm thiểu                                                      |
| --------------------------------------------------------- | --------------------------------------------------------------- |
| Mock không validate email, schema bắt buộc → khác hành vi | Chấp nhận: hiện lỗi inline thay vì thêm rác; ghi trong phase-07 |
| `q` toàn cục gây lọc chéo 2 tab                           | `q` là param chung, cả 2 bảng đều lọc — giống mock              |
| Mã cửa hàng trùng                                         | Mock không chặn; giữ nguyên (khác spec #3)                      |

## Security Considerations

- Không render HTML thô từ input; React auto-escape thay `escapeHtml` cũ.
- Email/không log ra console.

## Next Steps

Phase 4 (A2) tái dùng `table`, `page-card`, `badge`.
