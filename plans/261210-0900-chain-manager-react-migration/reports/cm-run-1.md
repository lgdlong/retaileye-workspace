# Báo cáo triển khai Chain Manager — Run 1 (Phase 1 → Phase 4)

## 1. Phạm vi đã thực hiện

Hoàn thành **Phase 1 → Phase 4** của `plans/261210-0900-chain-manager-react-migration/plan.md`:

- **Phase 1**: Schema Zod & TypeScript types trong `@retaileye/shared`, seed nguyên văn từ `mock-ui/chain-manager/app.js` (bao gồm `makeSlots()` với các biến thể theo store id, `targets`, `osa4Weeks`, `topSkus`, `recurringZones`, `topZoneHeat`, `spotAuditHistory`, `randomConfig`, `crossCheckPhotos` + `crossCheckSummary`), store RAM kèm `resetChainStore()`, query/mutation hooks, và `chain-manager.fixtures.test.ts`.
- **Phase 2**: Tái sử dụng `DashboardShell` dùng chung (mở rộng `SidebarNavBadge` hỗ trợ variant `"info"` và `Topbar`/`DashboardShell` hỗ trợ `leadingControl`), tạo `ChainShell` với `chainScopeSelect`, ô tìm kiếm `"Tìm cửa hàng, SKU, kệ..."`, chuông hiện toast cố định (không điều hướng), avatar `"C"`, cùng 5 route mỏng (`<= 20` dòng) dưới `/chain/*`.
- **Phase 3**: Màn **C1 So sánh chuỗi** (`/chain/compare`) với 4 KPI, info-banner giữ nguyên văn bản, bảng 3 cửa hàng lọc theo `scope`/`q`, click dòng sang C3, nút điểm tin cậy mở dialog 4 dòng, biểu đồ 4 tuần có đường chỉ tiêu và form cập nhật chỉ tiêu chuỗi (validate `NaN`, cập nhật chip & đường chart ngay); màn **C2 Phân tích thiếu hàng** (`/chain/shortage`) với bảng Top SKU thiếu (inline bar theo max 9, lọc theo `q`), bảng Vùng kệ tái diễn và bản đồ nhiệt 3×4 + legend 4 mức.
- **Phase 4**: Màn **C3 Chi tiết cửa hàng** (`/chain/store-detail`) với breadcrumb về C1, select cửa hàng đồng bộ URL, 3 KPI, bảng danh sách kệ (chế độ chỉ đọc), lưới ô 3×4 và drawer ảnh mock 3×4 + danh sách KV 5 dòng.

## 2. File đã tạo / sửa

### Tạo mới

- `packages/shared/src/schemas/chain-manager.ts`
- `packages/shared/src/types/chain-manager.ts`
- `apps/web/src/features/chain-manager/index.ts`
- `apps/web/src/features/chain-manager/lib/search.ts`
- `apps/web/src/features/chain-manager/fixtures/chain-manager.fixtures.ts`
- `apps/web/src/features/chain-manager/fixtures/chain-manager.fixtures.test.ts`
- `apps/web/src/features/chain-manager/api/keys.ts`
- `apps/web/src/features/chain-manager/api/chain-store.ts`
- `apps/web/src/features/chain-manager/api/use-chain-queries.ts`
- `apps/web/src/features/chain-manager/api/use-chain-mutations.ts`
- `apps/web/src/features/chain-manager/components/chain-badge.tsx`
- `apps/web/src/features/chain-manager/components/chain-shell.tsx`
- `apps/web/src/features/chain-manager/components/compare-page.tsx`
- `apps/web/src/features/chain-manager/components/shortage-page.tsx`
- `apps/web/src/features/chain-manager/components/store-detail-page.tsx`
- `apps/web/src/features/chain-manager/components/spot-audit-page.tsx` (placeholder cho C4)
- `apps/web/src/features/chain-manager/components/quality-page.tsx` (placeholder cho C5)
- `apps/web/src/routes/chain/route.tsx`
- `apps/web/src/routes/chain/index.tsx`
- `apps/web/src/routes/chain/compare.tsx`
- `apps/web/src/routes/chain/shortage.tsx`
- `apps/web/src/routes/chain/store-detail.tsx`
- `apps/web/src/routes/chain/spot-audit.tsx`
- `apps/web/src/routes/chain/quality.tsx`

### Chỉnh sửa

- `packages/shared/src/schemas/index.ts` (export `./chain-manager`)
- `packages/shared/src/types/index.ts` (export `./chain-manager`)
- `apps/web/src/components/layout/sidebar-nav.tsx` (thêm variant `"info"` cho `SidebarNavBadge`)
- `apps/web/src/components/layout/topbar.tsx` (thêm prop tùy chọn `leadingControl`)
- `apps/web/src/components/layout/dashboard-shell.tsx` (truyền `leadingControl` xuống `Topbar`)
- `apps/web/src/routeTree.gen.ts` (tự động cập nhật bởi `@tanstack/router-plugin` khi build)

## 3. Lệnh kiểm tra và kết quả

Chạy từ root `E:\FPT\Semester_9\SEP490\retaileye\retaileye-workspace` sau lần chỉnh sửa cuối cùng:

| Lệnh                         | Kết quả       | Chi tiết                                                                                                                   |
| ---------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `bun run check`              | Pass (exit 0) | 4/4 packages (`@retaileye/shared`, `@retaileye/api-client`, `mobile`, `web`)                                               |
| `bun run test`               | Pass (exit 0) | `@retaileye/shared`: 4/4 pass; `web`: 10 test files, 29/29 tests pass (gồm 2 tests trong `chain-manager.fixtures.test.ts`) |
| `bun run build --filter=web` | Pass (exit 0) | `tsc --noEmit && vite build` thành công, tạo bundle `dist/`                                                                |
| `bun run fmt:check`          | Pass (exit 0) | 281 files đạt chuẩn format                                                                                                 |

## 4. Phần còn thiếu

- **Phase 5 (C4 Kiểm tra đột xuất)**: hiện mới có route `/chain/spot-audit` và component placeholder `SpotAuditPage`; chưa triển khai 2 tab (`send`/`config`), form gửi kiểm tra đột xuất, bảng lịch sử, cấu hình chụp ngẫu nhiên và dialog thêm khung giờ cao điểm.
- **Phase 6 (C5 Kiểm soát chất lượng)**: hiện mới có route `/chain/quality` và component placeholder `QualityPage`; chưa triển khai bảng tỷ lệ bác bỏ, bảng chấm chéo ảnh với nút "Đánh dấu lệch" và card điểm tin cậy 3 cửa hàng.
- **Phase 7 (Parity, a11y, unit test tương tác)**: chưa chụp parity screenshot bằng `agent-browser` CLI và chưa viết 4 unit tests tương tác UI cho C1/C4/C5.
