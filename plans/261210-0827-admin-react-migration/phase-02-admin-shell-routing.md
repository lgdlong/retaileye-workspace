# Phase 2 — Admin shell & routing skeleton

**Priority:** P1 · **Status:** pending · **Effort:** 3h · **Depends:** phase 1 · **Blocks:** 3–6

## Context Links

- Mock shell: `mock-ui/admin/index.html:18-224`; `styles.css:60-360`; `admin.css` (tab/inline-actions)
- Root hiện tại: `apps/web/src/routes/__root.tsx`, `index.tsx`, `(auth)/login.tsx`; `src/app/styles.css`
- Quy ước: `apps/web/AGENTS.md` (thin routes), `DESIGN.md` (Poppins, weight)

## Overview

Dựng khung `/admin`: sidebar 260px + topbar 65.45px + content cuộn, icon `IconContext weight="thin" size=16`,
thay `/admin` bằng 6 route con, search params thật. Tách layout marketing khỏi admin.

## Requirements

1. `__root.tsx` chỉ `<Outlet/>` + devtools. Header hiện tại chuyển sang layout pathless `_marketing.tsx`; `index.tsx`, `(auth)/login.tsx` chuyển vào `_marketing/` (URL `/`, `/login` không đổi).
2. Sidebar: logo mark 30px (`rgba(63,128,234,.14)`, icon 18), title 16/500, subtitle 11/400 muted; 3 nhóm nhãn 11px uppercase: **DỮ LIỆU** (Cửa hàng & người dùng, Kệ & QR, Danh mục SKU), **CẤU HÌNH** (Ngưỡng phân loại), **GIÁM SÁT** (Nhật ký thao tác); item 13.2/400 `text-body`, active nền `rgba(63,128,234,.14)` + chữ trắng; footer chấm success 7px + "Hệ thống · 3 cửa hàng · 12/03".
3. Topbar: `h1` 20/500 theo route; search 240px icon trái; nút chuông 32×32 + badge đỏ (giữ trong DOM, `hidden` mặc định như mock); avatar 32px "A".
4. Route: `admin/route.tsx` (layout), `admin/index.tsx` redirect → `/admin/stores`, `stores|users|shelves|skus|thresholds|audit-logs`.
5. `validateSearch`: `q?: string`, `role?: enum` (chỉ users) — parse an toàn, không ném khi URL rác.
6. Search: debounce 300ms; gõ khi đang ở `/admin/thresholds` → `navigate({ to: "/admin/audit-logs", search: { q } })`; chuông → `/admin/thresholds`.
7. Token Tailwind thêm: `--color-border-subtle:#3A4152`, `--color-primary-fill:#3266BB`, `--color-primary-fill-hover:#2C5EA8`, `--color-input-text:#BFC1C6`, `--color-primary-soft:rgba(63,128,234,.14)`.
8. API query/mutation hooks khung: `features/admin/api/{keys,use-admin-queries,use-admin-mutations}.ts` đọc `adminStore` (chưa cần dùng hết).

## Icon map (Phosphor, weight thin)

| Vị trí                                       | Icon Phosphor                                                 |
| -------------------------------------------- | ------------------------------------------------------------- |
| Logo mark (18)                               | `Eye`                                                         |
| Sidebar                                      | `Storefront` · `GridFour` · `Package` · `Faders` · `FileText` |
| Topbar                                       | `MagnifyingGlass` · `Bell`                                    |
| Nút / dialog                                 | `X` · `Plus` · `Printer` · `Barcode`                          |
| shadcn `select` (thay lucide)                | `CaretDown` · `CaretUp` · `Check`                             |
| shadcn `dialog`/`alert-dialog` (thay lucide) | `X`                                                           |

## Related Code Files

**Create**

- `apps/web/src/routes/_marketing.tsx`, `routes/_marketing/index.tsx`, `routes/_marketing/(auth)/login.tsx`
- `apps/web/src/routes/admin/route.tsx`, `admin/index.tsx`, 6 route con
- `apps/web/src/features/admin/index.ts`
- `features/admin/components/{admin-shell,sidebar-nav,topbar}.tsx`
- `features/admin/api/{keys,use-admin-queries,use-admin-mutations}.ts`
- `src/components/ui/*` (shadcn add: button input label select dialog alert-dialog sonner)

**Modify**

- `src/routes/__root.tsx` (rút gọn), `src/app/styles.css` (token), `package.json` (deps)

**Delete**

- `src/routes/index.tsx`, `src/routes/(auth)/login.tsx` (đã chuyển vào `_marketing/`)

## Architecture

- `admin/route.tsx` = layout route; con kế thừa shell. `useRouterState` lấy pathname → map title.
- Nav item là mảng `{ to, label, icon }`; dùng `<Link activeProps={{ className: active }}>` thay state thủ công.
- `IconContext.Provider value={{ weight: "thin", size: 16 }}` bọc toàn shell; logo truyền `size={18}`.
- Search param là nguồn sự thật duy nhất; input là controlled từ `Route.useSearch()`, debounce trước khi `navigate({ search })`.

## Implementation Steps

1. `bun add @phosphor-icons/react sonner` (web). `bunx shadcn@latest add button input label select dialog alert-dialog sonner`.
   1b. Thay icon lucide **bên trong** `src/components/ui/{select,dialog,alert-dialog}.tsx` bằng Phosphor theo bảng Icon map, giữ nguyên phần còn lại của file sinh ra. Kiểm `grep -rn "lucide-react" src/components/ui` = 0. Sonner: nếu cần icon trạng thái thì truyền `icons` prop, không sửa file thư viện.
2. Thêm token vào `styles.css`; giữ nguyên token cũ.
3. Tạo `_marketing` layout + chuyển 2 route cũ; chạy `bun run build` xác nhận `/`, `/login` vẫn render.
4. Viết `admin-shell.tsx` (grid/flex: sidebar 260 fixed, main `flex-1 min-w-0 flex-col h-screen`), `sidebar-nav.tsx`, `topbar.tsx`.
5. Tạo 6 route con với `createFileRoute` + `validateSearch` zod; `index.tsx` `beforeLoad: () => { throw redirect({ to: "/admin/stores" }) }`.
6. Topbar search wiring + debounce 300ms + điều hướng đặc biệt; chuông → thresholds.
7. Hooks khung ở `api/` trả dữ liệu từ `adminStore` (chưa render).

## Todo List

- [ ] Deps + shadcn components
- [ ] Token màu mới
- [ ] Tách `_marketing`, kiểm `/` và `/login`
- [ ] Shell (sidebar/topbar/IconContext)
- [ ] 6 route + redirect + validateSearch
- [ ] Search debounce + hành vi chuông
- [ ] `bun run build` + ảnh `/admin/stores` so mock

## Success Criteria

- 6 URL render shell, không reload trang khi chuyển; item active đúng.
- Kích thước đo được: sidebar 260px, topbar 65.45px (DevTools), content padding 24px.
- Gõ `?q=abc` trên URL vẫn parse được; URL rác (`?role=xx`) không crash.
- `/` và `/login` giữ nguyên giao diện cũ.

## Risk Assessment

| Rủi ro                                                                   | Giảm thiểu                                                             |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| TanStack Router pathless layout đổi URL                                  | Kiểm 2 URL cũ sau khi chuyển                                           |
| `routeTree.gen.ts` chưa cập nhật                                         | Chạy `bun run dev`/`build` để plugin sinh lại; không sửa tay           |
| shadcn ghi đè `styles.css`                                               | `shadcn add` chỉ thêm component; diff `styles.css` phải rỗng           |
| `shadcn add/update` sau này phục hồi import lucide trong `components/ui` | Phase 7 chốt bằng grep = 0; chạy lại bước 1b mỗi lần add component mới |

## Security Considerations

- Route `/admin` mới có khung guard `beforeLoad` kiểm session ADMIN; hiện chưa có backend → để `TODO` rõ ràng, không giả vờ đã bảo vệ.
- Không đưa token/secret vào mock.

## Next Steps

Phase 3 dùng shell để render A1.
