# Phase 7 — Parity, a11y & tests

**Priority:** P1 · **Status:** pending · **Effort:** 2h · **Depends:** phase 3–6

## Context Links

- Mock để so: `mock-ui/admin/index.html` + `admin.css` + `styles.css`
- Checklist UI tổng: các mục "Requirements" của phase 3–6
- Lệnh kiểm: `apps/web/AGENTS.md` §4

## Overview

Khoá parity từng màn bằng ảnh so sánh, kiểm keyboard/focus/motion, chạy toàn bộ test + build,
và dọn phần mock không còn dùng.

## Requirements

1. **Parity**: mỗi URL chụp ảnh ở 1440×900, đặt cạnh ảnh mock tương ứng trong `plans/261210-0827-admin-react-migration/reports/`.
   Bảng so từng màn: sidebar, topbar, toolbar, số cột bảng, nhãn nút, badge, kích thước dialog, thứ tự field.
2. **A11y**:
   - Mỗi input có `<label htmlFor>`; nút icon có `aria-label` (chuông: `Thông báo`).
   - Dialog: Esc đóng, click overlay đóng, focus trả về nút mở, Tab không thoát dialog (shadcn lo).
   - `role="tablist"` giữ cho tab bar? Tab là `Link` điều hướng → dùng `nav` + `aria-current="page"` thay vì role tab (đúng semantic).
   - Bảng có `<th scope="col">`.
   - `prefers-reduced-motion` tắt animation vạch quét.
3. **Unit test**: `gtin`, `csv`, `sku-meta` (đã viết ở phase 5). Thêm 1 test render `thresholds-page` validate (Vitest + Testing Library đã có).
4. **Dọn dẹp**: `mock-ui/admin` giữ nguyên làm tham chiếu (không xoá) — nêu rõ trong PR; không import gì từ nó.
5. **Docs**: nếu quyết định #1–#3 đi khác mock, cập nhật `docs/ux/UX-System-Admin.md` tương ứng. Không sửa `docs/reports/ux-audit-*.md` (bản ghi lịch sử).

## Related Code Files

**Create**

- `plans/261210-0827-admin-react-migration/reports/parity-{stores,users,shelves,skus,thresholds,audit-logs}.png`
- `plans/261210-0827-admin-react-migration/reports/parity-checklist.md`
- `apps/web/tests/unit/admin/thresholds-form.test.tsx`

**Modify**

- Bất kỳ file lệch phát hiện khi so ảnh.

## Implementation Steps

1. `bun run dev` (vite), chụp 6 URL + 6 dialog ở 1440×900.
2. Điền `parity-checklist.md`: mỗi mục Requirements của phase 3–6 → ✅/❌ + ghi chú; sửa hết ❌.
3. Kiểm bàn phím: Tab qua toàn trang, Esc từng dialog, Shift+Tab vòng lại đầu dialog.
4. Chạy toàn bộ: `bun run check && bun run lint && bun run test && bun run build` (root).
5. (Tuỳ chọn) `bun run test:ui` cho 2 spec cũ để chắc `/login` không vỡ.
6. Cập nhật `docs/ux/UX-System-Admin.md` nếu lệch có chủ đích.

## Todo List

- [ ] 6 ảnh màn + 6 ảnh dialog
- [ ] `parity-checklist.md` đủ mục, không còn ❌
- [ ] Keyboard/focus/Esc từng dialog
- [ ] `aria-label`, `th scope`, `aria-current`
- [ ] reduced-motion
- [ ] Test render form ngưỡng
- [ ] `check/lint/test/build` pass
- [ ] Cập nhật docs UX nếu cần

## Success Criteria

- Ảnh React khớp mock về: vị trí, kích thước, màu, cỡ chữ (sai lệch > 2px phải ghi lý do).
- Không có lỗi console khi đi hết 6 route + mở/đóng 6 dialog.
- 4 lệnh kiểm pass; ảnh + checklist nằm trong plan dir.
- `grep -r "mock-ui" apps/web/src` = 0.
- `grep -rn "lucide-react" apps/web/src/components/ui apps/web/src/features/admin` = 0.

## Risk Assessment

| Rủi ro                                   | Giảm thiểu                                                          |
| ---------------------------------------- | ------------------------------------------------------------------- |
| Font rendering khác → ảnh lệch nhẹ       | So kích thước/box thay vì pixel-perfect tuyệt đối; ghi chú sai lệch |
| Playwright cũ fail do dời route `/login` | Chạy `test:ui` sớm sau phase 2, không đợi cuối                      |
| Scope creep sang 3 role còn lại          | Không làm; ghi follow-up                                            |

## Security Considerations

- Không commit ảnh chứa email thật (dùng seed giả @circleK.vn như mock).
- Giữ `public/_redirects` để SPA fallback cho `/admin/*` khi deploy.

## Next Steps

Sau phase 7: nhân pattern sang `mock-ui/staff`, `store-manager`, `chain-manager` (plan riêng, cùng template).
