# Phase 1 — Hợp đồng shared: dải kệ, giai đoạn, ca đang mở

## Mục tiêu

Một nguồn duy nhất cho "ca này đang ở giai đoạn nào", "kệ nào chưa chụp", "kệ nào của ca". Hai app chỉ được
**hiển thị** kết quả, không tự tính lại — nếu tự tính, web và mobile sẽ lệch nhau ngay lần sửa đầu tiên.

Đọc trước: `plan.md` §2.3, §2.3b.

## File

| File                                                | Việc                              |
| --------------------------------------------------- | --------------------------------- |
| `packages/shared/src/utils/refill-run.ts`           | thêm `shelfIds` vào `RefillRun`   |
| `packages/shared/src/utils/shift-phase.ts`          | **file mới** — phase + kệ kế tiếp |
| `packages/shared/src/utils/shift-phase.test.ts`     | **file mới** — test               |
| `packages/shared/src/utils/index.ts`                | export                            |
| `apps/mobile/src/features/staff/api/staff-store.ts` | thêm `activeShiftId()`            |
| `apps/web/src/features/staff/api/staff-store.ts`    | thêm `activeShiftId()`            |

## Các bước

- [ ] **1.1** `RefillRun` thêm trường `shelfIds: readonly string[]`, là `uniqueShiftShelves` đã sort. Trả về trong
      object cuối của `buildRefillRun`. Không tính lại gì mới — biến đã tồn tại ở dòng đầu hàm.
- [ ] **1.2** Tạo `packages/shared/src/utils/shift-phase.ts`:

```ts
import type { RefillPickRow, RefillRun } from "./refill-run"
import { sortShelfIds } from "./shift-shelves"

export type ShiftRefillPhase = "capturing" | "picking" | "clean"

export type RefillPhaseInput = Pick<RefillRun, "capturedCount" | "shelfCount" | "totalCells">

export function deriveShiftPhase({
  capturedCount,
  shelfCount,
  totalCells,
}: RefillPhaseInput): ShiftRefillPhase {
  if (shelfCount <= 0) return "clean" // không có ca → không gate, không hộp hỏi
  if (capturedCount < shelfCount) return "capturing"
  if (totalCells > 0) return "picking"
  return "clean" // chụp đủ, không còn ô nào → không đi kho
}

export function isPickedComplete(
  pickRows: readonly RefillPickRow[],
  picked: Readonly<Record<string, boolean>>,
): boolean {
  return pickRows.length > 0 && pickRows.every((row) => Boolean(picked[row.sku]))
}

export function nextUncapturedShelf(
  shelfIds: readonly string[],
  capturedShelves: Readonly<Record<string, boolean>>,
): string | null {
  return sortShelfIds(shelfIds).find((id) => !capturedShelves[id]) ?? null
}

export function formatShiftProgress({ capturedCount, shelfCount }: RefillPhaseInput): string {
  return shelfCount > 0 ? `${capturedCount}/${shelfCount} kệ` : ""
}
```

- [ ] **1.3** Export ở `packages/shared/src/utils/index.ts` (`export * from "./shift-phase"`).
- [ ] **1.4** `staff-store.ts` (cả hai app) thêm method cạnh `getRefillRun`:

```ts
activeShiftId(): string | null {
  const shift = STAFF_SHIFTS.today.find((s) => s.status !== "Đã xong")
  return shift?.id ?? null
},
```

Hai app dùng chung dữ liệu `STAFF_SHIFTS` trong chính store của nó; **không** đổi fallback của `getRefillRun`.

- [ ] **1.5** Test `shift-phase.test.ts` — bắt buộc đủ các ca sau:

| Case                     | Input                                     | Kỳ vọng     |
| ------------------------ | ----------------------------------------- | ----------- |
| chưa chụp kệ nào         | `{0, 5, 7}`                               | `capturing` |
| chụp 2/5                 | `{2, 5, 7}`                               | `capturing` |
| đủ kệ, còn ô             | `{5, 5, 7}`                               | `picking`   |
| đủ kệ, không còn ô       | `{5, 5, 0}`                               | `clean`     |
| không có ca              | `{0, 0, 0}`                               | `clean`     |
| pick đủ                  | 2 dòng, `{"A": true, "B": true}`          | `true`      |
| pick thiếu 1             | 2 dòng, `{"A": true}`                     | `false`     |
| pick rỗng                | 0 dòng, `{}`                              | `false`     |
| next kệ: thứ tự tự nhiên | `["Kệ 10", "Kệ 2", "Kệ 3"]`, chưa chụp gì | `Kệ 2`      |
| next kệ: bỏ kệ đã chụp   | `["Kệ 1", "Kệ 2"]`, `{"Kệ 1": true}`      | `Kệ 2`      |
| next kệ: hết kệ          | đã chụp hết                               | `null`      |
| progress                 | `{2, 5}`                                  | `2/5 kệ`    |

- [ ] **1.6** Chạy `bun test packages/shared`. Nếu test cũ của `buildRefillRun` dùng `toEqual` trên cả object
      `run`, cập nhật thêm `shelfIds` (chỉ sửa kỳ vọng, không nới lỏng assert).

## Nghiệm thu

- [ ] `bun test packages/shared` xanh, có 12 case mới.
- [ ] `grep -rn "deriveShiftPhase\|nextUncapturedShelf" apps/` trả về 0 kết quả (Phase 1 chỉ dựng hợp đồng;
      call site ở Phase 2–4).
- [ ] `bun run check` xanh.
- [ ] Commit: `feat(shared): add shift refill phase, next shelf and active shift helpers`.

## Rủi ro

- `activeShiftId()` phụ thuộc chuỗi trạng thái `"Đã xong"` đang dùng trong store. Dùng đúng hằng/chuỗi đó, không
  tự đặt chuỗi mới.
- `shelfIds` là mảng đã sort — đừng trả mảng thô `shelfIds` đầu vào, vì dải kệ sẽ hiện sai thứ tự `Kệ 10` trước
  `Kệ 2`.
