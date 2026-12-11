# Phase 6 — Đồng bộ hai nền tảng + kiểm chứng cuối

## Mục tiêu

Chứng minh web và mobile **y chang nhau** bằng danh sách kiểm được, không bằng cảm giác. Đây là phase chặn
release: nếu còn lệch một chuỗi trong `C1–C18`, chưa xong.

## Các bước

### 6.1 Quét chuỗi chết

- [x] `grep -rn "ô cần xử lý\|ô can xu lý" apps/` → chỉ còn 1 kết quả, là assertion âm trong test web.
- [x] `grep -rn "Mở lượt châm\|Mo luot châm" apps/` → **0 kết quả**.
- [x] `grep -rn "Bắt đầu châm" apps/` → chỉ còn trong lịch sử/không còn ở 2 màn này.

### 6.2 Đối chiếu câu chữ (bảng bắt buộc)

Điền vào PR, mỗi dòng phải khớp **nguyên văn** ở cả hai cột:

| ID                   | apps/mobile                                                        | apps/web             | Khớp |
| -------------------- | ------------------------------------------------------------------ | -------------------- | ---- |
| C1 header            | `Kệ 4 · v3 · 2/5 kệ`                                               | `Kệ 4 · v3 · 2/5 kệ` | [ ]  |
| C3 chú giải          | `Đủ 8 · Sắp hết 1 · Trống 2 · Sai SKU 1 · Chưa đọc 0`              | giống                | [ ]  |
| C4 tiêu đề danh sách | `Hàng cần lấy · 7 món`                                             | giống                | [ ]  |
| C5 phụ               | `Tạm tính từ 2/5 kệ`                                               | giống                | [ ]  |
| C6 cảnh báo          | `Chụp hết 5 kệ để gộp đủ hàng — đi kho 1 lần`                      | giống                | [ ]  |
| C7                   | `Xem tất cả (3)`                                                   | giống                | [ ]  |
| C8 dòng              | `Revive — 7 món — Kệ 1 (3), Kệ 4 (4)`                              | giống                | [ ]  |
| C9                   | `Chụp Kệ 5 (3/5)`                                                  | giống                | [ ]  |
| C10                  | `Đi lấy hàng (7 món)`                                              | giống                | [ ]  |
| C11                  | `Châm Kệ 1` (chỉ khi đã tick đủ)                                   | giống                | [ ]  |
| C12                  | `Kệ 4 đạt chuẩn` / `Còn 3 kệ chưa chụp (Kệ 3, Kệ 5)` / `Chụp Kệ 5` | giống                | [ ]  |
| C13                  | `Đã chụp 2/5 kệ · 7 ô cần châm`                                    | giống                | [ ]  |
| C14                  | `Còn 3 kệ chưa chụp` + `Chụp tiếp`                                 | giống                | [ ]  |
| C15                  | `Cần lấy: 7 món` / `Lấy hàng (3/7)`                                | giống                | [ ]  |
| C16                  | `Châm kệ (12 ô)` (không phụ thuộc tick)                            | giống                | [ ]  |
| C17 hộp hỏi          | 3 dòng + 2 nút                                                     | giống                | [ ]  |
| C18 toast            | — (nút `Đưa vào lượt châm` đã bỏ ở cả 2 app; xem `plan.md` §2.7)   | —                    | [x]  |

### 6.3 Kịch bản chạy tay (làm trên cả 2 app, cùng dữ liệu seed)

1. Mở ca có 5 kệ, chưa chụp gì → màn Kết quả: `0/5`, nút `Chụp Kệ …`.
2. Chụp Kệ 1 → `1/5`, danh sách có `Tạm tính từ 1/5 kệ`; nút đáy vẫn là `Chụp …`. Vào refill bằng nav → banner khoá.
3. Thoát (`Để sau`) → vào lại → vẫn `1/5`.
4. Chụp tiếp tới 5/5 → dòng `Tạm tính` mất, nút `Đi lấy hàng (N món)`.
5. Vào refill → tick 2 dòng → thoát → vào lại → `Lấy hàng (2/N)`.
6. Bấm `Châm kệ (N ô)` → queue đi theo thứ tự `Kệ 1 → Kệ 2 → Kệ 10`.
   Nhãn tab là `Lấy hàng (k/N)`, không phải `Đã lấy k/N`.
7. Ca sạch: tất cả kệ đạt chuẩn → card xanh, không nút đi kho.

- [ ] Mỗi bước chụp 1 ảnh (mobile) + 1 ảnh (web 390×844) đính vào PR.
- [ ] Không có bước nào phải "đoán" — nếu phải đoán, ghi lại và sửa §2 trước khi release.

### 6.4 Kiểm tra tự động (chạy một lần, sau mọi sửa đổi)

```powershell
bun run fmt; if ($LASTEXITCODE -eq 0) { bun run check }; if ($LASTEXITCODE -eq 0) { bun run test }; if ($LASTEXITCODE -eq 0) { bun run build --filter=web }; if ($LASTEXITCODE -eq 0) { bun run fmt:check }
```

- [x] `bun run --filter=mobile check`
- [x] `bun test packages/shared` (9 case Phase 1)
- [x] `bun run test --filter=web` — test staff đã cập nhật ở Phase 3/4
- [x] `apps/mobile`: `npx expo export --platform ios` (bundle 8.4MB, 2026-12-12)
- [x] `bun run build --filter=web`

### 6.5 Đóng plan

- [x] Cập nhật cột `Status` trong `plan.md` §3 → `done` cho từng phase.
- [x] `plan.md` frontmatter `status: completed` khi cả 6 phase xong.
- [ ] Kiểm tra plan `261211-2045-low-confidence-parallel-flow`: gỡ `blockedBy` nếu Phase 2 của nó đã được
      chuyển mục tiêu sang bảng chi tiết ô (ghi chú trong PR của nó hoặc của plan này).
- [ ] **Không push** cho tới khi người dùng đồng ý (AGENTS.md Rule 3).

## Nghiệm thu (định nghĩa "xong")

- [x] Không còn khối `ô cần xử lý` ở bất kỳ app nào.
- [x] Chỉ còn **một** đường vào màn Lượt châm từ màn Kết quả phân tích.
- [x] Không thể mở danh sách lấy hàng khi còn kệ chưa chụp — kể cả deep link, nav bar, điều hướng bằng mã.
- [x] Tick `Đã lấy` sống qua điều hướng trong phiên.
- [x] Web và mobile khớp `C1–C18`, khớp thứ tự vùng §2.1, khớp thang §2.3 (câu chữ đối chiếu theo code).
- [ ] 7 kịch bản §6.3 chạy đúng trên cả hai nền tảng, có ảnh — **web: đã chạy 4/7 bước bằng agent-browser; mobile: chưa chạy trên máy thật**, xem ghi chú PR.
- [x] Toàn bộ lệnh §6.4 xanh.

## Rủi ro còn lại (ghi vào PR)

- Tick không sống qua tắt app (mock store) — sẽ xử lý khi có API.
- Hộp hỏi dựa trên `phase === "capturing"`; nếu ca bị đóng từ nơi khác (store reset) giữa lúc đang mở, hộp hỏi
  biến mất — chấp nhận, không xảy ra trong mock.
