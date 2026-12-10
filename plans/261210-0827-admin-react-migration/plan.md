---
title: "Port mock-ui/admin → React (System Admin)"
description: "Chuyển 5 màn admin từ mock tĩnh sang feature React thật trong apps/web: route thật, TanStack Query, Zod, Phosphor thin, UI parity."
status: pending
priority: P1
effort: 14h
issue:
branch: dev
tags: [frontend, refactor, feature]
blockedBy: []
blocks: []
created: 2026-12-10
---

# Port `mock-ui/admin` → React (System Admin)

## Overview

Thay `mock-ui/admin` (HTML/CSS/JS thuần, hash `#a1`–`#a5`) bằng feature thật trong `apps/web`:
route thật `/admin/*`, dữ liệu Zod + TanStack Query trên store giả trong RAM, icon Phosphor weight thin,
modal shadcn, UI giống mock từng pixel. Chưa có backend nên điểm nối API nằm gọn trong `features/admin/api`.

Nguồn UI: `mock-ui/admin/index.html`, `screens-1.js`, `screens-2.js`, `events.js`, `app.js`, `admin.css`,
`styles.css`, `components.css`. Nguồn quy ước: `AGENTS.md`, `apps/web/AGENTS.md`, `DESIGN.md`.
Mock là nguồn cho hình thức port (đúng yêu cầu "UI cần giống"); phần `docs/ux/UX-System-Admin.md` có mà mock chưa có → [backlog, không chặn](./decisions-ui-authority.md).

Mode: `--fast` (auto). Toàn bộ codebase liên quan đã đọc trong phiên này; không có ẩn số cần researcher.

## Phases

| Phase | Name                                                                         | Status  |
| ----- | ---------------------------------------------------------------------------- | ------- |
| 1     | [Shared schema & mock data](./phase-01-shared-schema-mock-data.md)           | Pending |
| 2     | [Admin shell & routing skeleton](./phase-02-admin-shell-routing.md)          | Pending |
| 3     | [A1 — Stores & users](./phase-03-a1-stores-users.md)                         | Pending |
| 4     | [A2 — Shelves & QR](./phase-04-a2-shelves-qr.md)                             | Pending |
| 5     | [A3 — SKU catalog](./phase-05-a3-sku-catalog.md)                             | Pending |
| 6     | [A4 + A5 — Thresholds & audit log](./phase-06-a4-thresholds-a5-audit-log.md) | Pending |
| 7     | [Parity, a11y & tests](./phase-07-parity-a11y-tests.md)                      | Pending |

## Backlog (không chặn)

12 mục spec có mà mock chưa có (StoreDetail, giờ mở cửa, corner marker, upload ảnh, filter A5…) đã liệt kê
kèm effort trong [decisions-ui-authority.md](./decisions-ui-authority.md). **Không nằm trong plan này**;
port đúng 5 màn như mock. Mục duy nhất cần chốt _nếu_ sau này làm backlog là bộ trường A4 (#11).

## Dependencies

- Không phụ thuộc plan khác (repo chưa có `plans/` nào).
- Phase 1 chặn tất cả phase sau; phase 2 chặn 3–6; phase 7 chạy cuối.
- Package thêm: `@phosphor-icons/react`, `qrcode` (+`@types/qrcode`), `sonner`; shadcn `button input label select dialog alert-dialog sonner`.

## Definition of done

- 6 URL thật render đúng 5 màn; không còn `#a1`.
- Mọi phần tử trong checklist UI của từng phase có mặt và hoạt động như mock.
- `bun run check && bun run lint && bun run test && bun run build` pass; ảnh chụp parity lưu trong `plans/261210-0827-admin-react-migration/reports/`.
- Không import nội bộ feature admin từ ngoài; route file ≤ 20 dòng.
- `grep -rn "lucide-react" apps/web/src/components/ui apps/web/src/features/admin` = 0 (mọi icon admin là Phosphor thin).
