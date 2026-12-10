# Phase 6 — A4 thresholds + A5 audit log

**Priority:** P1 · **Status:** pending · **Effort:** 2h · **Depends:** phase 2 · **Ngoài scope:** bộ 3 trường A4 theo spec (backlog #11) và filter/export/phân trang A5 (backlog #12)

## Context Links

- Mock: `mock-ui/admin/screens-2.js` (A4 5-51, A5 53-91), `events.js:76-140`, `app.js:132-146`
- Route: `routes/admin/thresholds.tsx`, `routes/admin/audit-logs.tsx`

## Overview

A4 = form cấu hình 4 ngưỡng (ghi + audit log). A5 = bảng log chỉ đọc, lọc theo `q`.
Sidebar tách 2 tab từ trước (Nhóm CẤU HÌNH vs GIÁM SÁT) — đã có ở phase 2.

## Requirements — A4 `/admin/thresholds`

1. Card "Ngưỡng phân loại & cảnh báo hệ thống" + meta phải `Áp dụng cho cảnh báo mới`.
2. Lưới 4 cột, mỗi ô label + input number + hint 11px muted:
   - `Số lượng tối thiểu` (1–20) — hint `Số lượng tối thiểu/ô (1–20)`
   - `Độ tin cậy tối thiểu (%)` (50–99) — hint `Ngưỡng AI tự tin (50–99%)`
   - `Tỷ lệ bỏ qua (%)` (1–50) — hint `Ngưỡng cảnh báo tỷ lệ bỏ qua (1–50%)`
   - `Độ phủ mục tiêu (%)` (50–100) — hint `Độ phủ chụp ảnh toàn chuỗi (50–100%)`
3. Nút `Lưu ngưỡng` (primary, căn phải, margin-top 16px).
4. Validate: số nguyên trong khoảng; ô sai → viền `#e08a86` + shadow `rgba(224,138,134,.15)`, thông điệp `{Nhãn} phải từ {min} đến {max}.`, focus ô sai đầu tiên.
5. Lưu hợp lệ → cập nhật store, toast `Đã lưu ngưỡng hệ thống`, audit log đúng chuỗi:
   `cập nhật ngưỡng hệ thống (số lượng ≥ {minF}, tin cậy ≥ {conf}%, bỏ qua ≤ {dism}%, độ phủ ≥ {cov}%)`, actor `Admin`, time `12/03 09:20` (giữ như mock).

## Requirements — A5 `/admin/audit-logs`

1. Card "Nhật ký thao tác" + đếm `N bản ghi`; bảng 3 cột: **Thời gian / Người / Hành động**; `Người` in đậm; dòng rỗng colspan 3 `Không có nhật ký phù hợp`.
2. Lọc `q` trên cả 3 cột; thứ tự mới nhất trước.
3. Chỉ đọc: không có nút ghi/sửa/xoá.

## Related Code Files

**Create**

- `features/admin/components/thresholds-page.tsx`, `audit-logs-page.tsx`
- `features/admin/components/field.tsx` (label + input + hint + error, dùng chung form)

**Modify**

- `features/admin/api/use-admin-mutations.ts` (`updateThresholds` + appendLog)
- `features/admin/index.ts`; `routes/admin/thresholds.tsx`, `audit-logs.tsx`

## Architecture

Form dùng `react` local state + validate bằng `ThresholdsSchema` (Zod) → map issue đầu tiên về đúng ô. Không dùng form library (mock không cần; 4 input).
Thứ tự lỗi theo thứ tự khai báo mock (minFacings → confidence → dismissal → coverage), không theo thứ tự Zod mặc định.

## Implementation Steps

1. `field.tsx` (dùng lại cho phase 3/5 nếu muốn; không refactor ngược nếu đã viết).
2. `thresholds-page`: state từ `thresholdsQueryOptions`; submit → validate → mutate → toast + navigate? (mock render lại tại chỗ, không đổi route).
3. `audit-logs-page`: bảng + `q`.
4. Ảnh parity 2 màn.

## Todo List

- [ ] Lưới 4 ô + hint đúng chữ
- [ ] Validate + viền lỗi + thông điệp + focus
- [ ] Lưu → toast + audit log đúng chuỗi
- [ ] Bảng A5 + lọc
- [ ] Ảnh parity

## Success Criteria

- Nhập `21` cho số lượng tối thiểu → lỗi `Số lượng tối thiểu phải từ 1 đến 20.`, focus ô đó, không lưu.
- Lưu hợp lệ → mở tab A5 thấy log đứng đầu, đúng định dạng chuỗi.
- Nhập `?"'<>` vào ô số không phá layout (type=number chặn; vẫn kiểm NaN → lỗi).

## Risk Assessment

| Rủi ro                                  | Giảm thiểu                                                               |
| --------------------------------------- | ------------------------------------------------------------------------ |
| Quyết định #1 đổi sang slider 0.60–0.95 | File tách riêng: chỉ sửa `thresholds-page` + schema, không đụng nơi khác |
| Thời gian log hard-code gây lệch ngày   | Giữ nguyên để parity; ghi chú trong code `// mock time`                  |
| `type="number"` cho phép `e`, dấu âm    | Validate lại bằng `Number.isInteger` + range                             |

## Security Considerations

- Không có dữ liệu nhạy cảm; log chỉ đọc.
- Audit log hiển thị input người dùng → React escape, không `innerHTML`.

## Next Steps

Phase 7 khoá parity toàn bộ + a11y + test.
