# UX Audit — RetailEye Store Staff (mobile web), controls & icons

**Ngày:** 2026-12-10 · **Mode:** audit (scoped) · **Bằng chứng:** `docs/ux/evidence/2026-12-10/`

## 0. Gate

**Đây là audit, nhưng yêu cầu là audit + sửa** ("review lại đi / sửa lại mấy nút và icon"): báo cáo này được viết **trước** khi sửa, và các mục trong backlog §5 có nhãn _will fix_ là những gì được sửa ngay sau khi báo cáo xong.

**Scope:** 5 màn của app Staff (`/staff/shifts`, `/capture`, `/analysis`, `/alerts`, `/tasks`) + 2 sheet (thông báo, tài khoản), **tập trung vào control, icon, và tính nhất quán thị giác**, cộng các dimension mà bằng chứng chạm tới (accessibility, state coverage, hierarchy). **Ngoài scope:** web admin / store-manager / chain-manager, API, dữ liệu thật — nói rõ để không ai đọc phần này như audit toàn sản phẩm.

**Platform:** mobile web (390×844, `viewport-fit=cover`, safe-area đã dùng). Đây là web app chứ không phải native; các convention iOS/Android chỉ áp ở mức "đủ giống app".

**Audience:** nhân viên cửa hàng — mainstream, tiếng Việt, đứng trong kệ hàng, **một tay, ngón cái**, thường đeo găng hoặc tay còn cầm điện thoại/hộp hàng. Stakes: dữ liệu kiểm kê (sai = OSA sai) nhưng không có rủi ro tài chính trực tiếp. Vì vậy: target size và khoảng cách ngón cái được chấm chặt hơn mặt bằng chung, còn mật độ thông tin không bị coi là lỗi.

**Bằng chứng dùng:** app chạy thật trên dev server (render 390×844, `docs/ux/evidence/2026-12-10/*.png`) + source `apps/web/src/features/staff/**` + đo contrast bằng `contrast-check.py` trên giá trị trong `DESIGN.md` và class thật.

**Đã xem, không tính là lỗi:** overlay TanStack Query devtools che chữ "Cảnh báo" ở tab bar (chỉ có ở DEV); `Mô phỏng` là scaffolding prototype (xem FLOW-02 để biết vì sao vẫn bị chấm).

---

## 1. Executive summary

Màn nào cũng dùng đúng palette và typography của `DESIGN.md`, target chạm của lưới kệ đạt 81×70, mọi icon-button đều có `aria-label`, safe-area và desktop guard đã xử lý. Vấn đề nằm ở **tầng "nút và icon"**: nút tròn nổi chứa hai icon `+` và camera nằm sát nhau đọc thành một glyph lạ; tab bar active dùng `#3F80EA` cho chữ 11px nên chỉ đạt 3.44:1 (AA cần 4.5:1); badge "Trống" đạt 4.10:1 — chính là mục `DESIGN.md` §2.2.1 đã ghi "còn mở"; ba icon-button trên app bar chỉ có 30–32px vùng chạm trong khi người dùng một tay; và cùng một cột form có ba chiều cao control 32/37/39px.

Ngoài thẩm mỹ có một lỗi dữ liệu thật: ở S2, nút chính "Giả lập quét được" **bật sẵn** dù chưa quét QR và chưa chọn kệ — bấm là chụp cho kệ mặc định. Nó ghi nhận một lần chụp cho kệ mà nhân viên không chọn.

Mức độ: 2 High (FAB, CTA S2), 1 High accessibility (tab active), còn lại Medium/Low. Không có Blocker: mọi luồng vẫn hoàn thành được.

---

## 2. Findings

### UI-01 · Nút nổi "Chụp nhanh" chứa 2 icon cạnh nhau — **High**

- **Dimension:** visual hierarchy / design-system · **Confidence:** Observed (rendered 390×844 + code `shifts-page.tsx:170-174`)
- **Location:** `/staff/shifts`, FAB 52×52 góc phải dưới.
- **Evidence:** bên trong nút là `<Plus size={14}/>` rồi `<Camera size={16}/>`, không gap, không ngăn cách ⇒ chiếm 30/52px và đọc thành "⊕📷". Ảnh: `fab-zoom.png`.
- **Why it matters:** đây là _đường vào chính_ khi nhân viên đứng trước kệ. Hai glyph dính nhau không nói được nút làm gì; nó còn gợi ý sai ("thêm cái gì đó" + "camera") nên người dùng phải đoán hoặc bấm thử. Một nút không tự giải thích được là mất 1 lần chạm mỗi ca, mỗi nhân viên.
- **Recommendation:** một icon duy nhất (`Camera`, 22px) + giữ `aria-label="Chụp nhanh"`. Nếu cần phân biệt "chụp tự do" với "vào ca", dùng nhãn chữ dưới nút, không dùng 2 icon.
- **Effort:** S · **will fix**

### A11Y-01 · Tab bar active: chữ `#3F80EA` 11px = 3.44:1 — **High**

- **Dimension:** accessibility (1.4.3) · **Confidence:** Observed (computed + rendered)
- **Location:** `staff-shell.tsx` BOTTOM_TABS, `active ? "text-primary"`.
- **Evidence:** `#3F80EA` trên card `#293042` = **3.44:1** (AA normal text cần 4.5). `DESIGN.md` §2.2.1 giới hạn `--primary` cho link/viền/icon/progress — không cho chữ nhỏ.
- **Why it matters:** tab đang active là thứ duy nhất cho biết "bạn đang ở đâu", mà nó lại là chữ mờ nhất trên thanh. Trong điều kiện ánh sáng cửa hàng (đèn tuýp, màn hình ngoài trời), đây là điểm mù.
- **Recommendation:** dùng shade cùng hue đạt AA: `#599AEA` (4.53:1 trên `#293042`) cho cả icon+nhãn của tab active; icon vẫn đạt non-text 3:1.
- **Effort:** S · **will fix**

### FORM-01 · "Giả lập quét được" bật khi chưa chọn kệ — **High**

- **Dimension:** error prevention / core flow · **Confidence:** Observed (code `capture-page.tsx:268-277`)
- **Location:** `/staff/capture`, bước QR.
- **Evidence:** nút primary luôn enabled, `onClick` chỉ `setStep("camera")` + toast dùng `selectedShelf.id` (kệ mặc định `Kệ 3`). Không có điều kiện nào trên `value=""` của select.
- **Why it matters:** nhân viên bấm nút to nhất khi QR hỏng, và hệ thống ghi "đã chụp Kệ 3" dù họ đứng ở Kệ 4. Sai kệ ⇒ sai planogram ⇒ báo cáo OSA sai, và không có cách nào nhận ra từ màn hình.
- **Recommendation:** disable tới khi `selectedShelf` được chọn (hoặc QR thật quét được); nếu disable thì kèm text giải thích thay vì nút xám im lặng.
- **Effort:** S · **will fix**

### A11Y-02 · Badge `Trống` 4.10:1, `Sai SKU` 4.51:1 (11px) — **Medium**

- **Dimension:** accessibility (1.4.3) · **Confidence:** Observed (computed trên nền tint thật `#3B3443`)
- **Location:** `mock-data/staff/ui.ts` → hiện ở S3, S4, S5 (badge H2·C2).
- **Evidence:** `#D97E7A` trên 10% `#D9534F` + card = 4.10:1 (FAIL). `DESIGN.md` §2.2.1 đã ghi mục này là "chưa đạt 4.5, còn mở" và đề xuất `#E69490`/`#88B5E3` → đo lại trên nền của app: **5.12:1 / 6.13:1** (PASS).
- **Why it matters:** "Trống" là trạng thái cần hành động gấp nhất trong lưới, và nó là badge mờ nhất.
- **Recommendation:** dùng đúng hai giá trị `DESIGN.md` đã đề xuất — không phát minh màu mới.
- **Effort:** S · **will fix**

### PLAT-01 · Icon-button app bar 30–32px vùng chạm — **Medium**

- **Dimension:** platform (touch target) · **Confidence:** Observed (measured bounding box)
- **Location:** back `/analysis`,`/tasks` 32×32; search `/alerts` 32×32; chuông 32×32; avatar 30×30.
- **Evidence:** đo từ DOM: `[32,32,32,30]`. WCAG 2.5.8 AA = 24px (đạt), nhưng HIG/Material = 44/48px và đây là app dùng một tay.
- **Why it matters:** ba nút cùng vai trò nhưng ba kích thước khác nhau (32/32/30) đọc như lỗi canh chỉnh; và ở mép phải màn hình, 32px là vùng trượt ngón cái.
- **Recommendation:** giữ nguyên hình (icon 16, avatar 30) nhưng nâng vùng chạm lên 44×44 (padding trong header 52px), thống nhất cả 4 nút.
- **Effort:** S · **will fix**

### DS-01 · Ba chiều cao control trong cùng một cột — **Medium**

- **Dimension:** design-system consistency · **Confidence:** Observed (measured)
- **Location:** `/capture`: select 32 → "Nhập mã kệ" 39 → "Giả lập quét được" 37. `/tasks`: "Chụp after-photo" 37 → "Báo hết kho sau" 39.
- **Evidence:** chiều cao đo từ DOM; nguyên nhân là mỗi nút copy một chuỗi class riêng (`py-1` vs `py-2` vs `h-8`), không có component nút dùng chung.
- **Why it matters:** ba thanh xếp chồng lệch 2–7px trông như dựng vội; người dùng không bị chặn nhưng niềm tin vào "app của công ty" giảm đúng ở màn họ dùng nhiều nhất.
- **Recommendation:** một thang duy nhất trong cột: control 36px, CTA 40px (`h-10`), áp cho select + 2 nút ở S2 và 2 nút ở S5. Về lâu: một component button thay 20 chuỗi class lặp (xem DS-04).
- **Effort:** S (chỗ đã nêu) / M (cả hệ) · **will fix phần S**

### DS-02 · Hai ngôn ngữ "pill" khác nhau cho hai nghĩa khác nhau — **Medium**

- **Dimension:** design-system / affordance · **Confidence:** Observed (code + rendered)
- **Location:** `/analysis` legend (`<span>` tĩnh: Đủ 6 · Sắp hết 1 · …) vs `/alerts` filter chips (`<button>`: Tất cả · Trống · Sai SKU · Chờ duyệt).
- **Evidence:** cùng `rounded-full border bg-card px-2 dot`; một bên bấm được, một bên không. Chiều cao: legend 24, chip 29, segment 32, tab 39 — bốn kích thước cho cùng một hình dạng.
- **Why it matters:** người dùng học "pill có viền = bấm được" ở Cảnh báo, rồi bấm vào legend ở Kết quả và không có gì xảy ra → họ kết luận app đơ chứ không phải "cái này để đọc".
- **Recommendation:** legend = không viền, chỉ dot + chữ; pill có viền chỉ dành cho control. Thống nhất một chiều cao chip (29 → 32).
- **Effort:** S

### HIER-01 · Bốn nút primary cùng độ nặng trên một màn — **Medium**

- **Dimension:** visual hierarchy · **Confidence:** Observed (rendered `s3-analysis.png`)
- **Location:** `/analysis`: mỗi hàng lỗi có "Châm" (primary fill) ×3, cộng "Châm tất cả" (primary fill, full width).
- **Evidence:** 4 khối xanh giống hệt nhau; hành động gộp không nổi bật hơn hành động lẻ.
- **Why it matters:** nhân viên phải đọc từng nút để biết cái nào là "làm hết"; với 3 ô thì chưa sao, với 9 ô thì đây là 9 nút xanh tranh nhau.
- **Recommendation:** hàng lẻ dùng `outline`/"Châm" nhỏ (đã có `btn-sm` tương đương), chỉ giữ **một** primary duy nhất cho hành động gộp.
- **Effort:** S

### FLOW-02 · Ba nút `Mô phỏng:` nằm trên UI thật — **Medium**

- **Dimension:** state coverage / prototype residue · **Confidence:** Observed (rendered `s5-tasks.png`)
- **Location:** `/tasks` ngay dưới "Chụp after-photo": `Mô phỏng: Đạt` 108px, `Chưa đạt` 143px, `Không đọc được` 186px.
- **Evidence:** ba nút bề rộng lệch nhau, canh giữa so le; không nhãn nhóm, không dấu hiệu "chỉ để demo".
- **Why it matters:** trong một buổi demo, người trình bày hoặc khách bấm "Mô phỏng: Đạt" và app ghi một lần kiểm đạt — kết quả giả đi thẳng vào dữ liệu mẫu. Ngoài ra nó là thứ xấu nhất trên màn đẹp nhất.
- **Recommendation:** đưa vào sheet "Demo" hoặc chỉ render khi `import.meta.env.DEV` / query `?demo=1`.
- **Effort:** S

### A11Y-03 · Placeholder `#7F838E` = 3.47:1 — **Medium**

- **Dimension:** accessibility · **Confidence:** Observed (code + computed)
- **Location:** `alerts-page.tsx:224`, `backroom-sheet.tsx:83`, `capture-page.tsx:250,357`.
- **Evidence:** `placeholder:text-[#7F838E]`; `DESIGN.md` §2.2.1 nói `#7F838E` **chỉ dùng non-text**.
- **Why it matters:** placeholder là hướng dẫn duy nhất của ô tìm kiếm/ô số lượng; ở 3.47:1 nó gần như biến mất khi màn hình ngoài sáng.
- **Recommendation:** `#94989B` (4.53:1) — token `--text-muted` sẵn có.
- **Effort:** S · **will fix**

### A11Y-04 · Không có focus ring trên card/tab/chip — **Medium**

- **Dimension:** accessibility (2.4.7) · **Confidence:** Observed (code)
- **Location:** `shifts-page.tsx` card + segment; `alerts-page.tsx` chips; `tasks-page.tsx` buttons. Chỉ `shelf-grid.tsx:85` có `focus-visible:ring-2`.
- **Evidence:** class chỉ có `transition-colors hover:…`, không `focus-visible:*`.
- **Why it matters:** mobile web vẫn dùng được bàn phím (kiosk, tablet gắn bàn phím, trợ năng Android); không thấy focus thì không biết đang chọn gì.
- **Recommendation:** thêm `focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-0` cho các control bấm được (đã áp cho những nút sửa trong lượt này).
- **Effort:** S · **will fix một phần**

### DS-03 · `<select>` native trong khi app có `components/ui/select.tsx` — **Low**

- **Dimension:** design-system · **Confidence:** Observed (code)
- **Evidence:** `/capture` dùng `<select>` trần + chevron của hệ điều hành; component `Select` (Radix, caret riêng, focus ring) đã tồn tại và đang dùng ở nơi khác.
- **Why it matters:** trên iOS, select native mở wheel toàn màn hình — khác hẳn ngôn ngữ thị giác còn lại; và đó là control duy nhất trên màn không theo theme.
- **Recommendation:** dùng `Select` của repo (hoặc chấp nhận native vì lợi ích wheel trên mobile — nhưng khi đó phải nói rõ trong DESIGN.md).
- **Effort:** S

### DS-04 · Không có component nút: 20 chuỗi class lặp, đã lệch nhau — **Low (gốc của DS-01)**

- **Dimension:** design-system · **Confidence:** Observed (code)
- **Evidence:** `bg-primary-fill px-4 py-2 text-[13.2px]…` xuất hiện ≥12 lần, biến thể `px-2.5 py-1.5 text-[12px]`, `border bg-secondary`, `h-8`, `h-10` rải rác 6 file.
- **Why it matters:** mỗi lần sửa một nút phải sửa 12 chỗ; đây chính là lý do DS-01 tồn tại.
- **Recommendation:** một `StaffButton` (hoặc `buttonVariants` cva) với `variant: primary|outline`, `size: sm|md`; migrate dần, không big-bang.
- **Effort:** M

---

## 3. Quick wins (làm được trong một buổi)

1. FAB: bỏ icon `+`, còn `Camera` 22px. (UI-01)
2. Tab active `#599AEA`. (A11Y-01)
3. Badge `#E69490` / `#88B5E3` — đúng như DESIGN.md đã đề xuất. (A11Y-02)
4. Vùng chạm header 44×44. (PLAT-01)
5. Placeholder `#94989B`. (A11Y-03)
6. `h-10` cho select + 2 nút S2, 2 nút S5. (DS-01)
7. Disable "Giả lập quét được" khi chưa chọn kệ. (FORM-01)

## 4. Backlog ưu tiên

| #   | Việc                                          | Sev    | Effort | TT                  |
| --- | --------------------------------------------- | ------ | ------ | ------------------- |
| 1   | FAB một icon                                  | High   | S      | will fix            |
| 2   | Disable CTA S2 khi chưa chọn kệ               | High   | S      | will fix            |
| 3   | Tab active đạt AA                             | High   | S      | will fix            |
| 4   | Badge đạt AA theo DESIGN.md                   | Medium | S      | will fix            |
| 5   | Vùng chạm 44px cho header                     | Medium | S      | will fix            |
| 6   | Placeholder `#94989B`                         | Medium | S      | will fix            |
| 7   | `h-10` cho cột control S2/S5                  | Medium | S      | will fix            |
| 8   | Ẩn nút `Mô phỏng:` khỏi UI thường             | Medium | S      | done `?demo=1`      |
| 9   | Legend không viền, tách khỏi pill filter      | Medium | S      | done                |
| 10  | Chỉ một primary/hành động gộp ở S3            | Medium | S      | done                |
| 11  | `focus-visible` cho mọi control               | Medium | S      | done                |
| 12  | Component nút dùng chung                      | Low    | M      | done (cva)          |
| 13  | Thay `<select>` native bằng `Select` của repo | Low    | S      | giữ native (xem §7) |

## 5. Đang tốt, và những gì bỏ qua

- Lưới kệ 81×70 mỗi ô, có `aria-label` đầy đủ "Ô H1·C1 · Sting 330ml · Đủ" — target và screen-reader cùng đạt.
- Safe-area đã xử lý đúng ở tab bar, header, bottom sheet; desktop guard không chặn nhầm tablet.
- Camera after-photo có `useCamera` + fallback hint khi bị từ chối quyền — không phải ảnh tĩnh giả.
- `--text-muted #94989B` (4.53) và `--primary-fill #3266BB` (5.59) đã đúng như override trong DESIGN.md; phần lớn chữ trong app đạt AA.
- **Bỏ qua có chủ ý:** TanStack devtools che chữ tab (DEV-only); việc `Mô phỏng` có mặt hay không là quyết định prototype, không phải lỗi thiết kế — chấm vì nó rò vào màn demo; mật độ chữ 13.2px là lựa chọn có chủ đích của hệ thống, không phải lỗi.

## 6. Open questions

1. App có phát hành ngoài prototype không? Nếu có, FLOW-02 thành Blocker (dữ liệu kiểm kê giả).
2. Nhân viên có đeo găng? Nếu có, 44px vẫn chưa đủ — cần ≥48 và khoảng cách ≥8px giữa các nút.
3. `/capture` có QR thật bao giờ chưa? Nếu QR là nguồn duy nhất thì CTA "Giả lập quét được" phải biến mất trước khi phát hành.

## 7. Trạng thái triển khai (cập nhật cuối ngày)

Toàn bộ mục §4 đã xử lý trừ #13. Đo lại sau khi sửa (390×844, `localhost:5173`):

| Mục                 | Kết quả đo                                                                                            |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| UI-01 FAB           | 1 `<svg>` 22px (trước: `+` 14px + camera 16px cạnh nhau)                                              |
| A11Y-01 tab active  | `rgb(89,154,234)` = 4.53:1 (trước 3.44:1)                                                             |
| A11Y-02 badge       | `Trống` `#E69490` = 5.12:1, `Sai SKU` `#88B5E3` = 6.13:1                                              |
| A11Y-03 placeholder | 4 chỗ → `#94989B` (4.53:1)                                                                            |
| PLAT-01 target      | header 44×44 cho back/search/chuông/avatar (trước 32/32/32/30)                                        |
| FORM-01 CTA         | `?shelf=…` vào từ ca → enabled; vào từ FAB (`free`) → disabled + hint "Chọn kệ ở trên trước khi chụp" |
| DS-01 chiều cao     | S2 select/nhập mã/CTA = 40/40/40; S5 after-photo/báo hết kho = 40/40                                  |
| DS-02               | legend 5 mục không viền (`border-top-width: 0px`) + chip lọc `h-8` = 32px                             |
| HIER-01             | nút hàng "Châm"/"Hết kho" = secondary 32px; chỉ "Châm tất cả" còn primary 40px                        |
| FLOW-02             | không có `?demo` → 0 nút "Mô phỏng"; `?demo=1` hoặc `?demo=true` → 3 nút 32px                         |
| A11Y-04             | 18 chỗ có `focus-visible:ring-2 ring-primary` (nút, tab, chip, input)                                 |
| DS-04               | `staff-button.ts` (cva: variant primary/secondary × size md/sm) thay 32 chuỗi class lặp               |

**FLOW-02 — hệ quả cần biết:** bộ nút bị ẩn thì `triggerAnalyze` vẫn dùng `demoMode` mặc định `"pass"`, nên một lần chụp thật luôn ra kết quả **Đạt**; hai nhánh "Chưa đạt"/"Không đọc được" chỉ xem được với `?demo=1`. Phải thay bằng kết quả từ API trước khi phát hành.

**DS-03 — giữ `<select>` native, có lý do:** trên mobile web, `<select>` mở picker của hệ điều hành (wheel iOS / sheet Android) — thao tác một tay nhanh hơn listbox tự dựng của Radix, và không cần thêm JS. Đây là lựa chọn có chủ đích, ghi lại thay vì đổi. Nếu DESIGN.md sau này bắt buộc component `Select`, đổi 1 chỗ ở `capture-page.tsx`.

**Ngoài báo cáo, sửa thêm 2 lỗi hồi quy phát hiện khi review:**

- `shelfPicked` khởi tạo `false` làm CTA bị disable cả khi vào từ thẻ ca (đã biết kệ) — nay seed từ `shelf` của route.
- FAB còn media query `[@media(min-width:431px)]:right-[calc(50%-215px+16px)]` từ shell cũ giới hạn 430px — bỏ; ở viewport 500px FAB cách mép phải 16px (trước 51px).
