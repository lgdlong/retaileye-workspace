# Báo cáo triển khai Store Manager — Run 1 (Phase 1 → Phase 4)

## 1. Phạm vi đã hoàn thành

- **Phase 1**: Shared Zod schemas (`packages/shared/src/schemas/store-manager.ts`), types re-export (`packages/shared/src/types/index.ts`), seed data nguyên văn từ `mock-ui/store-manager/app.js:5-402`, in-memory store (`resetStore()`), query & mutation hooks, fixture test.
- **Phase 2**: Tách shell admin thành shared `apps/web/src/components/layout/{dashboard-shell,sidebar-nav,topbar}.tsx` nhận props; cập nhật `AdminShell` dùng `DashboardShell`; tạo `ManagerShell` và 8 route `/manager/*` (thin ≤ 11 dòng) + dialog giao việc dùng chung `AssignTaskDialog`.
- **Phase 3**: M1 Tổng quan (`overview-page.tsx`) và M4 Ca & tuân thủ (`shifts-page.tsx`).
- **Phase 4**: M2 Cảnh báo (`alerts-page.tsx` + `dismiss-alert-dialog.tsx`) và M3 Phân tích kệ (`shelf-analysis-page.tsx`).

## 2. File đã tạo / sửa / xoá

### Tạo mới

- `packages/shared/src/schemas/store-manager.ts`
- `apps/web/src/components/layout/dashboard-shell.tsx`
- `apps/web/src/components/layout/sidebar-nav.tsx`
- `apps/web/src/components/layout/topbar.tsx`
- `apps/web/src/features/store-manager/index.ts`
- `apps/web/src/features/store-manager/lib/search.ts`
- `apps/web/src/features/store-manager/fixtures/store-manager.fixtures.ts`
- `apps/web/src/features/store-manager/fixtures/store-manager.fixtures.test.ts`
- `apps/web/src/features/store-manager/api/keys.ts`
- `apps/web/src/features/store-manager/api/store.ts`
- `apps/web/src/features/store-manager/api/use-manager-queries.ts`
- `apps/web/src/features/store-manager/api/use-manager-mutations.ts`
- `apps/web/src/features/store-manager/components/status-badge.tsx`
- `apps/web/src/features/store-manager/components/assign-task-dialog.tsx`
- `apps/web/src/features/store-manager/components/manager-shell.tsx`
- `apps/web/src/features/store-manager/components/overview-page.tsx`
- `apps/web/src/features/store-manager/components/alerts-page.tsx`
- `apps/web/src/features/store-manager/components/dismiss-alert-dialog.tsx`
- `apps/web/src/features/store-manager/components/shelf-analysis-page.tsx`
- `apps/web/src/features/store-manager/components/shifts-page.tsx`
- `apps/web/src/features/store-manager/components/tasks-page.tsx` (placeholder cho Phase 5)
- `apps/web/src/features/store-manager/components/restock-page.tsx` (placeholder cho Phase 5)
- `apps/web/src/features/store-manager/components/planogram-page.tsx` (placeholder cho Phase 6)
- `apps/web/src/features/store-manager/components/schedules-page.tsx` (placeholder cho Phase 6)
- `apps/web/src/routes/manager/{route,index,overview,alerts,shelf-analysis,shifts,tasks,restock,planogram,schedules}.tsx` (10 file route)

### Sửa đổi

- `packages/shared/src/schemas/index.ts` (export `./store-manager`)
- `packages/shared/src/types/index.ts` (re-export `z.infer` types cho store-manager)
- `apps/web/src/features/admin/components/admin-shell.tsx` (chuyển sang dùng `DashboardShell` với cấu hình nav, search debounce, bell và footer giữ nguyên của admin)
- `apps/web/src/routeTree.gen.ts` (tự sinh lại qua `@tanstack/router-plugin` khi chạy `vite build`)

### Xoá

- `apps/web/src/features/admin/components/sidebar-nav.tsx`
- `apps/web/src/features/admin/components/topbar.tsx`

## 3. Thay đổi shell dùng chung

- `DashboardShell` (`src/components/layout/dashboard-shell.tsx`) bọc `IconContext.Provider` (`weight="thin"`, `size={16}`), render `SidebarNav`, `Topbar`, `<main>` chứa `<Outlet />`, `children` (để `ManagerShell` gắn `AssignTaskDialogProvider`), và `<Toaster />`.
- `SidebarNav` nhận `{ brandSubtitle, groups, footerText }`, hỗ trợ `matchPrefixes` và `badge` (`danger-solid` | `warning`).
- `Topbar` nhận `{ title, search, bell, userTitle, userInitial }`; khi `bell.badgeCount > 0` hiển thị badge đỏ, khi không có badge thì ẩn tương đương bản admin cũ.
- `AdminShell` giữ nguyên toàn bộ đường dẫn, tiêu đề, debounce 300ms khi search, chuyển hướng `/admin/thresholds` -> `/admin/audit-logs`, nút chuông -> `/admin/thresholds` và footer `"Hệ thống · 3 cửa hàng · 12/03"`.

## 4. Kết quả kiểm tra thực tế

| Lệnh / Kiểm tra                                                                           | Kết quả | Chi tiết                                                                                                           |
| ----------------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `bun run fmt`                                                                             | Pass    | Format 5 file, 233 file giữ nguyên                                                                                 |
| `bun run check`                                                                           | Pass    | 4/4 packages (`@retaileye/shared`, `@retaileye/api-client`, `mobile`, `web`) `tsc --noEmit` thành công             |
| `bun run test`                                                                            | Pass    | `@retaileye/shared`: 4/4 tests; `web`: 8/8 files, 22/22 tests (gồm 2 test fixtures store-manager + 20 test có sẵn) |
| `bun run build --filter=web`                                                              | Pass    | `tsc --noEmit && vite build` thành công, sinh `dist/` trong 787ms                                                  |
| `bun run fmt:check`                                                                       | Pass    | `All 238 files are formatted.`                                                                                     |
| `rg -n "lucide-react" apps/web/src/features/store-manager apps/web/src/components/layout` | Pass    | 0 kết quả                                                                                                          |

## 5. Phần còn thiếu / chưa làm trong run này

- **Phase 5–6**: M5 (`TasksPage`), M6 (`RestockPage`), M7 (`PlanogramPage`), M8 (`SchedulesPage`) mới là placeholder tối thiểu để route hợp lệ, chưa triển khai UI/tương tác.
- **Phase 7**: Chưa viết unit test tương tác cho M1–M4 (filter alerts, confirm giảm badge, dismiss `"Khác"` thiếu ghi chú bị chặn, giao việc từ M1–M4) và chưa chạy kiểm tra parity bằng `agent-browser` trên trình duyệt thật.
