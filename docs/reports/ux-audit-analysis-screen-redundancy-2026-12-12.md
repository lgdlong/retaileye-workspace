# UX audit — màn Kết quả phân tích: thừa chữ, lặp số, kệ không xem được

Ngày: 2026-12-12 · Phạm vi: **một màn** (Kết quả phân tích của ca, mobile + bản web cùng nội dung)
· Người dùng: nhân viên cửa hàng (expert, dùng hằng ngày, tay ướt, đứng trong kho)

## Scope & evidence base

**Đọc gate.** Đây là audit một màn đã tồn tại, không phải yêu cầu dựng mới. Platform: mobile
(iOS/Android qua Expo) + bản web chạy trong khung điện thoại — hai bản dùng chung copy và dữ liệu,
nên một finding áp cho cả hai trừ khi ghi rõ. Audience: **expert** — thuật ngữ ngành (`planogram`,
`SKU`, `mặt kệ`, `châm`) là đúng và nên giữ; lỗi ở đây không phải jargon mà là **trùng lặp và
không nhất quán**. Stakes: vận hành bán lẻ thường ngày — sai số lượng thì đi kho hai lần, không có
hậu quả pháp lý/sức khoẻ.

**Bằng chứng đã dùng**

| Nguồn              | Cụ thể                                                                                                  | Tin cậy                    |
| ------------------ | ------------------------------------------------------------------------------------------------------- | -------------------------- |
| Ảnh người dùng gửi | 2 ảnh 723×1568: trạng thái `1/3 kệ` (chỉ Kệ 1 chụp) và `3/3 kệ`                                         | Observed (ảnh) trong khung |
| Bản chạy thật      | `agent-browser`, viewport 390×844, `/staff/analysis?shelf=Kệ 1` sau khi chụp Kệ 1                       | Observed (rendered)        |
| Mã nguồn           | `analysis-page.tsx`, `analysis-screen.tsx`, `shelf-grid.tsx`, `packages/shared/src/utils/refill-run.ts` | Observed (code)            |
| Thực thi mã        | `buildRefillRun` chạy với 2 ô cùng SKU trên 1 kệ                                                        | Observed (code + executed) |
| Đo màu             | `contrast-check.py` trên các màu legend thật trong `STAFF_STATUS_META`                                  | Observed (computed)        |

**Không nằm trong phạm vi:** màn Lượt châm, luồng chụp/QR, màn Ca, backend. Hai thứ trong ảnh không
phải UI của app và không được tính: banner thông báo Android ("Coding Bot…") và nút bánh răng nổi
(dev-tools của Expo) đè lên nút `Chụp lại`.

## Executive summary

Màn này có bố cục đúng hướng — lưới ô theo hình kệ, dải kệ có tiến độ, danh sách hàng cần lấy gộp
theo món, CTA đáy đổi theo giai đoạn — nhưng nó **nói cùng một chuyện ba lần** và **dùng một chữ
cho hai đại lượng**.

Nặng nhất là chữ `món`: ở header và CTA nó đếm **số loại hàng** (`Hàng cần lấy · 3 món`,
`Đi lấy hàng (3 món)` cho 34 chai), còn trong từng dòng nó đếm **số chai** (`Number 1 — 18 món`).
Nhân viên đọc `3 món` rồi vào kho lấy 3 chai là hiểu sai ngay trên đường đi chính.

Thứ hai là dòng hàng in **một mục cho mỗi ô**, không phải mỗi kệ: ảnh `3/3 kệ` có
`Kệ 2 (3), Kệ 2 (3)` và `Kệ 3 (6), Kệ 3 (6)`; chạy thử mã cho `Kệ 2 (3), Kệ 2 (2)` với tổng 5.
Người đọc không biết "kệ 2 lấy 3 hay 5", và tổng không khớp danh sách.

Thứ ba là dải kệ: ba nút `Kệ 1/2/3` **trông như nhãn trạng thái nhưng thật ra là nút chụp ảnh**.
Bấm Kệ 2 khi đã chụp xong sẽ mở camera, và không có bất kỳ đường nào để xem lại planogram của Kệ 2
trong ca — đúng như người dùng mô tả. Đây là lỗi về khả năng khám phá (affordance) và thiếu một
màn đọc, không phải lỗi thẩm mỹ.

## Quick wins (S effort, làm được trong ngày)

1. Bỏ `(n)` sau tên kệ khi tổng chỉ đến từ một kệ — hoặc bỏ hẳn khi nó bằng tổng.
2. Đổi `?` trên ô `Sai SKU` thành biểu tượng `↺`/`!` kèm nhãn chữ; `?` đang đọc là "không rõ".
3. Gắn nhãn `v3 (12/03)` thành `Planogram v3 · cập nhật 12/03`, hoặc bỏ nếu nhân viên không dùng.
4. Bỏ chữ `1/3 kệ` khỏi CTA đáy (đã có ở header) — hoặc bỏ ở header, giữ một chỗ.
5. Đổi màu chữ legend mobile sang màu chữ thường (`#A9ACB3`), giữ màu trạng thái ở chấm tròn; trong
   ô, chữ `facing` dùng ink sáng hơn (`#BFC2C8`) — đỏ hiện chỉ 2.73:1 trên tint `Trống`, và
   `#A9ACB3` cũng fail trên tint `Đủ`/`Sắp hết` (4.37 / 4.47).

## Findings theo dimension

### Content & microcopy

**COPY-01 · `món` đếm hai đại lượng khác nhau trên cùng một màn**

- Severity: **High** · Confidence: Observed (ảnh + code) · Location: header danh sách, CTA đáy,
  từng dòng — `analysis-page.tsx:239,275,403`; `analysis-screen.tsx` cùng chuỗi · Effort: S
- Evidence: ảnh `3/3 kệ` ghi `Hàng cần lấy · 3 món`, ba dòng `18 món`, `12 món`, `4 món`, CTA
  `Đi lấy hàng (3 món)`. Header/CTA in `run.pickRows.length` (số SKU); dòng in `row.totalNeeded`
  (số chai).
- Why it matters: nhân viên được giao "3 món" nhưng phải bê 34 chai. Người đọc nhanh sẽ lấy thiếu,
  rồi phải quay lại kho — đúng thứ màn này sinh ra để tránh.
- Recommendation: chọn một nghĩa cho mỗi chỗ, viết rõ đơn vị:
  header `Hàng cần lấy · 3 loại · 34 chai`, dòng `Number 1 — 18 chai — Kệ 1, Kệ 3`,
  CTA `Đi lấy hàng (3 loại · 34 chai)`.
- Related: DATA-D.

**COPY-02 · Dòng hàng lặp tổng khi chỉ có một kệ**

- Severity: Medium · Confidence: Observed (ảnh + rendered) · Location: dòng hàng
  `analysis-page.tsx:275`, `analysis-screen.tsx` · Effort: S
- Evidence: `Number 1 — 6 món — Kệ 1 (6)`; render lại trên bản web cho đúng chuỗi đó. Số trong
  ngoặc lặp lại tổng ngay trước nó.
- Why it matters: cùng một số xuất hiện hai lần trong một dòng 12 từ; mắt không biết số nào là
  "phải lấy", mất nhịp đọc khi đang đứng trong kho.
- Recommendation: chỉ hiện danh sách kệ khi có ≥2 kệ; một kệ thì `Number 1 — 6 món — Kệ 1`.

**COPY-03 · `?` là ký hiệu của "Sai SKU"**

- Severity: Medium · Confidence: Observed (ảnh + code `shelf-grid.tsx`) · Location: góc phải ô ·
  Effort: S
- Evidence: ô `H1·C3` có `!` (Sắp hết), ô `H3·C1` có `?` nhưng legend ghi `Sai SKU 1`; trạng thái
  `wrong` dùng `?`.
- Why it matters: `?` đọc là "chưa rõ", không phải "hàng đặt sai vị trí". Nhân viên phải mở ô mới
  biết, đúng lúc họ đang quét nhanh bằng mắt.
- Recommendation: `wrong` → biểu tượng `↺` (đặt lại) hoặc `⇄`; thêm nhãn chữ nhỏ `Sai` trong ô
  khi có chỗ, và đổi ký tự trong legend tương ứng.

**COPY-04 · `v3 (12/03)` không có nhãn**

- Severity: Low · Confidence: Observed (ảnh + `storeInfo.planogram`) · Effort: S
- Evidence: header `Kệ 1 · v3 (12/03) · 3/3 kệ`.
- Why it matters: hai thông tin không tên; `(12/03)` đọc như ngày nhưng không nói ngày gì. Với
  người mới, nó chỉ chiếm chỗ của tiến độ ca.
- Recommendation: `Planogram v3 · cập nhật 12/03`, hoặc đưa vào sheet thông tin kệ.

**COPY-05 · Ba động từ cho cùng một hành động chụp**

- Severity: Low · Confidence: Observed (code + ảnh) · Effort: S
- Evidence: `Chụp lại` (header), `Chụp lại kệ` (card cảnh báo chưa đọc), `Chụp Kệ 2` (CTA), và
  tên kệ trong dải kệ cũng mở camera.
- Why it matters: nhân viên phải suy luận đâu là "chụp lại", đâu là "chụp kệ chưa chụp"; ba nhãn
  cho một hành động làm tăng khả năng bấm nhầm.
- Recommendation: thống nhất một động từ `Chụp kệ`, thêm `lại` chỉ khi kệ đã có kết quả.

### Data display

**DATA-01 · Danh sách in một mục cho mỗi ô, không phải mỗi kệ**

- Severity: **High** · Confidence: Observed (thực thi `buildRefillRun` + ảnh) · Location:
  `refill-run.ts:94-114` (push theo cell) + render `analysis-page.tsx:276` · Effort: S
- Evidence: chạy `buildRefillRun` với 2 ô `Revive` trên Kệ 2 (1/4 và 2/4) →
  `Revive — 5 món — Kệ 2 (3), Kệ 2 (2)`. Ảnh thật: `Revive — 12 món — Kệ 1 (3), Kệ 2 (3),
Kệ 2 (3), Kệ 3 (3)`.
- Why it matters: kệ xuất hiện hai lần với hai số khác nhau; người đọc không biết Kệ 2 cần 3 hay 5,
  và tổng 12 không cộng được từ danh sách nhìn thấy. Số liệu tự mâu thuẫn là lỗi nặng nhất của một
  bảng dữ liệu trên đường đi chính.
- Recommendation: gộp `locations` theo `shelf` (cộng `neededCount`) **chỉ ở tầng hiển thị** —
  `pickRows[].locations` sau khi `buildRefillRun` trả về, hoặc trong chính bước dựng `pickRows`:
  `Revive — 12 món — Kệ 1 (3), Kệ 2 (6), Kệ 3 (3)`. **Không** gộp/dedupe trong `buildRefillRun`
  hay trong `shelfRows`: màn Lượt châm (`refill-run-screen.tsx:194`) render một dòng tick cho mỗi
  `location`, gộp ở đó sẽ làm mất ô để tick.

**DATA-02 · Tổng dòng không khớp tổng màn hình**

- Severity: Medium · Confidence: Observed (code + executed) · Location: `computeNeededCount` +
  header/CTA · Effort: S
- Evidence: cùng phép tính trên, header/CTA đếm số loại (`3 món`), các dòng cộng lại 34. Không có
  con số nào trên màn hình bằng 34.
- Why it matters: người kiểm hàng không có cách nào đối chiếu "lấy đủ chưa" bằng một con số; phải
  tự cộng 3 dòng.
- Recommendation: dùng cặp `loại · chai` ở cả ba chỗ (xem COPY-01), và cho tổng chai bằng đúng tổng
  các dòng sau khi gộp theo kệ.

### Information architecture & navigation

**NAV-01 · Không có đường xem planogram của kệ khác trong ca**

- Severity: **High** · Confidence: Observed (code + ảnh + người dùng) · Location: dải kệ
  `analysis-page.tsx:151-172`, `analysis-screen.tsx` · Effort: M
- Evidence: mỗi chip gọi `openCapture(id)` thẳng. Ảnh `3/3 kệ`: ba chip đã `✓`, lưới vẫn là Kệ 1,
  bấm Kệ 2/3 chỉ mở camera. Người dùng: "tôi không thể nào xem được planogram của từng kệ".
- Why it matters: sau khi chụp xong, kết quả của Kệ 2, Kệ 3 trở thành dữ liệu không đọc được. Nhân
  viên không kiểm tra lại được AI đọc đúng chưa, không đối chiếu được với kệ thật khi đang xếp hàng.
- Recommendation: chip kệ đã chụp → **mở kết quả xem** (đổi kệ đang xem, giữ nguyên màn); chỉ kệ
  chưa chụp mới đi thẳng vào camera. `Chụp lại kệ` nằm trong màn kết quả như hiện tại.

**NAV-02 · Chip kệ là nút chụp nhưng trông như nhãn trạng thái**

- Severity: Medium · Confidence: Observed (code + ảnh) · Location: chip
  `analysis-page.tsx:155-170` · Effort: S
- Evidence: `<button>` chỉ có `{✓ } {id}`; không có động từ, không icon camera, không `aria-label`
  nói hành động. Ảnh 1: chip `Kệ 2`, `Kệ 3` là viền mờ, không có dấu hiệu bấm được.
- Why it matters: người dùng tự nói "anh không biết cái đó có thể bấm được". Một điều khiển không
  được nhận ra là điều khiển thì coi như không tồn tại — và đây là cửa duy nhất để chuyển kệ.
- Recommendation: dựng chip thành hàng có nhãn rõ: `Kệ 2 · chưa chụp · Chụp`, `Kệ 3 · ✓ · Xem`;
  hoặc chuyển dải kệ thành danh sách dọc 3 dòng, mỗi dòng có nút hành động bên phải. Bỏ việc bấm
  vào kệ hiện tại lại mở camera.

**NAV-03 · Dòng SKU bấm được nhưng trông tĩnh**

- Severity: Medium · Confidence: Observed (code + ảnh) · Location: dòng hàng
  `analysis-page.tsx:263-278` · Effort: S
- Evidence: mỗi dòng là `<button onClick={openRefillRun}>` nhưng không có chevron, không gạch chân,
  không nhãn "xem"; nhìn giống một thẻ thông tin.
- Why it matters: người dùng không biết bấm dòng để sang màn Lượt châm — lại là cùng loại lỗi
  "không biết bấm được" như chip.
- Recommendation: thêm `›` bên phải và đổi toàn dòng thành liên kết có trạng thái `active`; hoặc bỏ
  bấm được và để CTA duy nhất lo việc chuyển màn.

### Visual hierarchy & layout

**VH-01 · Kệ hiện tại và tiến độ ca bị lặp ở ba nơi**

- Severity: Low · Confidence: Observed (ảnh) · Effort: S
- Evidence: ảnh 1 — header `Kệ 1 · v3 (12/03) · 1/3 kệ`, chip `✓ Kệ 1` (đang chọn), CTA
  `Chụp Kệ 2 (1/3 kệ)`. Chữ `Kệ 1` hai lần, `1/3 kệ` hai lần.
- Why it matters: mỗi lần lặp là một lần mắt phải quyết định "cái này có phải cái kia không"; trên
  màn 390px, nó lấy chỗ của danh sách hàng cần lấy.
- Recommendation: header chỉ còn `Kệ 1 · planogram v3`; tiến độ chỉ ở dải kệ; CTA chỉ còn
  `Chụp Kệ 2`.

**VH-02 · Legend 5 mục nằm giữa lưới và nội dung chính, hiển thị cả số 0**

- Severity: Medium (opportunity) · Confidence: Observed (ảnh + rendered) · Effort: S
- Evidence: `Đủ 10 · Trống 0 · Sắp hết 1 · Sai SKU 1 · Chưa đọc 0` chiếm một dải ngang ngay trên
  "Hàng cần lấy". Hai mục đang bằng 0 vẫn chiếm chỗ.
- Why it matters: nội dung người dùng cần (lấy gì) bị đẩy xuống dưới một dải màu; hai số 0 là
  nhiễu trên màn nhỏ.
- Recommendation: ẩn mục có count 0; hoặc thu legend thành một dòng chú thích nhỏ dưới lưới, cỡ
  10–11px, chỉ hiện khi có ô bất thường.

### Accessibility

**A11Y-01 · Chữ legend mobile dùng màu trạng thái, hai màu fail AA**

- Severity: **High** · Confidence: Observed (computed với `contrast-check.py`) · Location:
  `analysis-screen.tsx:283` (`color: visual.color`), màu từ `status-meta` · Effort: S
- Evidence: trên nền `#202634`: `Trống` `#D9534F` = **3.82:1** (fail), `Chưa đọc` `#7F838E` =
  **3.99:1** (fail). Ba màu còn lại pass (`5.27`, `6.48`, `4.79`). Bản web đã dùng màu chữ thường
  nên không dính. Cùng lỗi trong ô: `facingText` cũng tô màu trạng thái; với ô `Trống`, đỏ
  `#D9534F` trên nền tint `rgba(217,83,79,.20)` trên card `#293042` = **2.73:1**. Trạng thái
  `Trống` hiện không có ô nào trong dữ liệu mẫu (`Trống 0`), nên phần ô là **Inferred (computed)**;
  phần legend là Observed (computed).
- Why it matters: 11–12px là cỡ chữ nhỏ nhất trên màn, đọc dưới nắng kho hoặc với người lớn tuổi
  là khó nhất; hai trạng thái `Trống` và `Chưa đọc` là hai trạng thái cần chú ý.
- Recommendation: chữ legend trên nền canvas dùng `#A9ACB3` (5.9:1), giữ màu trạng thái ở chấm
  8px — đồng bộ với bản web. Trong ô, màu trạng thái chỉ còn ở viền + ký hiệu; chữ `facing` phải
  sáng hơn `#A9ACB3`, vì ink đó **không pass trên mọi tint**: đo trên 5 nền tint thật
  (`ok` `#2E474A`, `low` `#464040`, `empty` `#4C3745`, `wrong` `#27435B`, `unchecked` `#383F50`),
  `#A9ACB3` = 4.37 / 4.47 / 4.76 / 4.53 / 4.63 — fail ở `ok` và `low`. `#BFC2C8` = 5.56 / 5.69
  (worst-case pass); kiểm lại theo từng tint nếu đổi giá trị.

## Prioritized backlog

1. **DATA-01** — gộp location theo kệ trong `pickRows` (một sửa, hai app đúng). High, S.
2. **COPY-01 + DATA-02** — tách `loại` và `chai`, tổng chai khớp mọi chỗ. High, S.
3. **NAV-01** — chip kệ đã chụp mở kết quả thay vì camera; kệ chưa chụp mới vào camera. High, M.
4. **A11Y-01** — màu chữ legend mobile. High, S.
5. **NAV-02** — chip có nhãn hành động; bỏ bấm-kệ-hiện-tại-mở-camera. Medium, S.
6. **COPY-03** — biểu tượng `Sai SKU` khác `?`. Medium, S.
7. **NAV-03** — dòng hàng có dấu hiệu bấm được, hoặc bỏ bấm. Medium, S.
8. **VH-02** — legend ẩn mục 0. Medium, S.
9. **COPY-02** — bỏ `(n)` khi một kệ. Medium, S.
10. **VH-01** — bỏ lặp `Kệ 1` / `1/3 kệ`. Low, S.
11. **COPY-04 / COPY-05** — nhãn planogram, thống nhất động từ chụp. Low, S.

## What's working, and what I left alone

- Lưới ô giữ đúng hình kệ và đánh số `H1·C1` — nhân viên đối chiếu được với kệ thật, đây là phần
  mạnh nhất của màn.
- Dải kệ có `✓` cho kệ đã chụp và CTA đổi theo giai đoạn (`Chụp Kệ 2` → `Đi lấy hàng` →
  `Châm kệ`) là đúng mô hình một chuyến kho.
- Câu `Chụp hết 3 kệ để gộp đủ hàng — đi kho 1 lần` nói đúng lý do của ràng buộc.
- Chạm ô 44px, `role`/`aria-label` cho nút back và camera đã có.
- **Để yên có chủ đích:** banner `Coding Bot` và bánh răng nổi trong ảnh là của OS/dev-tools,
  không phải sản phẩm; mật độ ô dày là lựa chọn hợp lý cho người dùng expert đứng trước kệ;
  `planogram`/`SKU`/`mặt kệ` là từ ngành, không dịch.

## Open questions

- Trong tiếng Việt của cửa hàng, "món" đang được hiểu là **chai** hay **loại**? Nếu là chai thì
  header/CTA phải đổi (`3 loại`), nếu là loại thì từng dòng phải đổi (`18 chai`). Câu trả lời
  quyết định COPY-01 viết thế nào.
- `v3 (12/03)` có phải thông tin nhân viên cần thấy thường trực, hay chỉ cần khi có tranh chấp
  planogram?
- Khi bấm một kệ đã chụp, kỳ vọng của nhân viên là **xem kết quả** hay **chụp lại**? (Audit giả
  định xem kết quả; nếu ngược lại thì NAV-01 chỉ cần thêm nút "Xem" thay vì đổi hành vi chip.)
- Trạng thái `Sai SKU` có cần nhân viên đổi vị trí hàng ngay tại kệ không, hay chỉ báo cho quản
  lý? Việc này quyết định `?` nên là biểu tượng "đặt lại" hay "báo cáo".
