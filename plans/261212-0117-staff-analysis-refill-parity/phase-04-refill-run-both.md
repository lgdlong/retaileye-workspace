# Phase 4 — Lượt châm của ca: cổng chặn + tick đã lấy (cả 2 app)

## Mục tiêu

Biến "không cho đi kho sớm" từ lời khuyên thành **cơ chế**: màn Lượt châm tự chặn khi ca chưa chụp đủ kệ, kể cả
khi vào bằng nav bar / deep link. Thêm tick `Đã lấy` để nhân viên không phải quay lại kho.

Đọc trước: `plan.md` §2.3b, §2.4, §2.6.4.

## File

| File                                                              | Việc                                          |
| ----------------------------------------------------------------- | --------------------------------------------- |
| `apps/mobile/src/features/staff/components/refill-run-screen.tsx` | banner khoá, tick, CTA theo giai đoạn         |
| `apps/web/src/features/staff/components/refill-run-page.tsx`      | như trên                                      |
| `apps/mobile/src/features/staff/api/staff-store.ts`               | `setPicked` / `listPicked`                    |
| `apps/web/src/features/staff/api/staff-store.ts`                  | `setPicked` / `listPicked`                    |
| 2 route refill                                                    | truyền `shiftId` mặc định = `activeShiftId()` |

## Các bước

### Store (giống nhau ở 2 app, cùng tên hàm)

- [ ] **4.1** Thêm state `picked: Record<string, true>` khởi tạo `{}`, key `${shiftId}::${sku}`.
- [ ] **4.2** Thêm method:

```ts
setPicked(shiftId: string, sku: string, picked: boolean): void {
  const key = `${shiftId}::${sku}`
  if (picked) state.picked[key] = true
  else delete state.picked[key]
},
listPicked(shiftId: string): Readonly<Record<string, boolean>> {
  const prefix = `${shiftId}::`
  const out: Record<string, boolean> = {}
  for (const key of Object.keys(state.picked)) {
    if (key.startsWith(prefix)) out[key.slice(prefix.length)] = true
  }
  return out
},
```

- [ ] **4.3** `resetStaffStore()` xoá `state.picked = {}`. Không đụng `resolvedKeys`, `capturedShelves`.
- [ ] **4.4** Một dòng comment trên state: `shortcut: tick chỉ sống trong RAM của mock; thay bằng API khi có backend`.

### Hai màn (cùng hành vi, khác cú pháp)

- [ ] **4.5** `const effectiveShiftId = shiftId ?? staffStore.activeShiftId()`; `run = useStaffRefillRun/useRefillRunQuery(effectiveShiftId)`;
      `phase = deriveShiftPhase(run)`; `captured = staffStore.listCapturedShelves()`.
- [ ] **4.6** **Nguồn render của tick là state cục bộ**, không phải store đọc trực tiếp:

```ts
const [picked, setPickedState] = useState<Record<string, boolean>>(() =>
  staffStore.listPicked(effectiveShiftId ?? ""),
)
```

Lý do (bắt buộc, đừng bỏ qua): cả hai màn đọc `run` từ TanStack Query — web có `initialData`
(`apps/web/src/features/staff/api/use-staff-queries.ts:87-93`), mobile không có `initialData` nhưng cũng **không**
invalidate khi store đổi (`apps/mobile/.../use-staff-queries.ts:48-52`). Gọi `staffStore.setPicked` một mình
**không re-render**. Viết kèm:

```ts
function togglePicked(sku: string) {
  const next = !picked[sku]
  const id = effectiveShiftId ?? ""
  setPickedState((prev) => {
    const copy = { ...prev }
    if (next) copy[sku] = true
    else delete copy[sku]
    return copy
  })
  staffStore.setPicked(id, sku, next)
}
```

Store là nguồn lưu (sống qua điều hướng); state là nguồn render. Không thêm query key mới, không invalidate.

- [ ] **4.7** Header: `Đã chụp {capturedCount}/{shelfCount} kệ · {totalCells} ô cần châm` (`C13`);
      tiến độ lấy hàng dùng `pickedCount = pickRows.filter(r => picked[r.sku]).length`.
- [ ] **4.8** `phase === "capturing"`: - Ẩn 2 tab và toàn bộ danh sách. - Hiện banner: `Còn {n} kệ chưa chụp` (`C14`) + danh sách kệ còn thiếu + nút `Chụp tiếp` → capture kệ
      `nextUncapturedShelf(run.shelfIds, captured)` kèm `shiftId`. - **Không render** nút bắt đầu ở bất kỳ đâu (kể cả fixed bottom).
- [ ] **4.9** `phase === "picking"`: - Tab `Lấy hàng`: mỗi `pickRow` có checkbox `Đã lấy` đọc từ `picked[row.sku]`; chạm cả dòng gọi `togglePicked`. - Dòng có tick: chữ `line-through` + màu `#7F838E`/`#94989B`, giữ nguyên số lượng. - Nhãn tab: `Lấy hàng ({pickedCount}/{pickRows.length})` — tiến độ `C15`. - Tick **không** ẩn tab, **không** khoá CTA. Hai tab luôn hiện ở `picking`.
- [ ] **4.10** `phase === "picking"`: CTA đáy `Châm kệ ({totalCells} ô)` (`C16`), **luôn bấm được** — không phụ
      thuộc tick, không ẩn tab. Điều hướng queue như `handleStartRefill` hiện có (thứ tự kệ lấy từ
      `run.shelfRows`, đã sort tự nhiên — không sort lại). `phase === "clean"` thì ẩn nút.
- [ ] **4.11** `phase === "clean"`: giữ empty state hiện có, bỏ câu "Hãy chụp các kệ trong ca trước khi mở lượt
      châm" (sai — khi chưa chụp đủ thì đã bị banner chặn). Câu mới: `Tất cả ô trên các kệ đã chụp đều đạt chuẩn.`
- [ ] **4.12** Truyền `shiftId` xuyên suốt: route mobile đọc `useLocalSearchParams<{ shiftId?: string }>()`;
      sửa **cả 3** chỗ điều hướng còn lại tới màn refill trên web để truyền `shiftId: staffStore.activeShiftId() ?? undefined`
      (`alerts-page.tsx:145`, `shifts-page.tsx:166`, `analysis-page.tsx:353`), và 2 chỗ trên mobile
      (`shifts-screen.tsx:192`, `task-detail-screen.tsx:58`). Không có bước này, gate vẫn chạy nhưng phải dựa vào
      `activeShiftId()` ở màn đích — sửa để màn đích không phải đoán.

### Test

- [ ] **4.13** Web: thêm case component cho màn refill — (a) `capturing` → không có nút `Đi lấy hàng`, có
      `Chụp tiếp`; (b) `picking` → có `Đi lấy hàng`, tick một dòng thì dòng đó đổi trạng thái **ngay** (chứng minh
      state cục bộ có tác dụng), mở lại màn vẫn còn tick (chứng minh store có lưu).
- [ ] **4.14** Shared/store test (nếu repo đã có test store): `setPicked` / `listPicked` tách đúng theo shift —
      tick của ca A không lộ sang ca B.

## Nghiệm thu

| Kịch bản                                       | Kỳ vọng                                                                               |
| ---------------------------------------------- | ------------------------------------------------------------------------------------- |
| Vào `/staff/refill-run` khi mới chụp 1/5 kệ    | Chỉ banner `Còn 4 kệ chưa chụp` + `Chụp tiếp`; không có nút đi lấy hàng               |
| Vào bằng nav bar khi chưa chụp gì              | Giống trên (không bypass)                                                             |
| Đã chụp đủ 5/5                                 | Nút `Châm kệ (N ô)` bấm được ngay; tick được; nhãn tab `Lấy hàng (2/7)` cập nhật ngay |
| Tick 2 rồi thoát ra vào lại (không reload app) | Vẫn `Lấy hàng (2/7)`; nút vẫn bấm được dù chưa tick đủ                                |
| Ca sạch (không ô nào cần châm)                 | Empty state `Tất cả ô trên các kệ đã chụp đều đạt chuẩn.`                             |

- [ ] `bun run check`, `bun run test` xanh.
- [ ] Commit: `feat(staff): gate refill run on full capture and add picked ticks`.

## Rủi ro

- Chặn ở màn Lượt châm có thể "khoá mềm" người đã vào từ tab khác: banner **bắt buộc** có nút `Chụp tiếp` để
  luôn có lối ra.
- Toggle cả dòng dễ trượt khi người dùng định mở chi tiết dòng — trên web `pick` row hiện chỉ để đọc; chấp nhận
  toggle cả dòng, không thêm nút chi tiết.
- Đừng đổi thứ tự `shelfRows`: `buildRefillRun` đã sort tự nhiên; sort lại ở UI sẽ tạo 2 nguồn thứ tự.
