# UX audit — RetailEye mock UI (4 role, 22 màn)

Audit ngày 10/12/2026 trên bản mock tĩnh trong `mock-ui/`, render bằng Chromium headless và đối chiếu mã nguồn.
**Trạng thái: 22 finding — 21 đã sửa xong, 1 sửa một phần (A11Y-03: chữ badge còn 4.20/4.03:1 trên nền tint).** Ảnh trước/sau nằm cạnh từng finding.

## 1. Phạm vi & cơ sở bằng chứng

**Đã audit:** 22 màn của 4 role — Store Staff (S1–S5, mobile-web), Store Manager (M1–M8), Chain Manager (C1–C5), System Admin (A1–A4), cộng trang hub.
**Platform:** web — mobile-web (Staff, khung 390×844) và desktop dashboard (1440×900).
**Audience:** expert — công cụ vận hành nội bộ cho nhân viên cửa hàng, quản lý cửa hàng, quản lý chuỗi, admin hệ thống. Xác định từ chính sản phẩm (bảng dày, thuật ngữ vận hành, không có bước đăng ký).
**Bằng chứng:** `ux-audit-mock-ui-2026-12-10-evidence/before/` — **23 ảnh chụp trước khi sửa** + `contrast.txt` (đo tương phản tính từ token). `.../after/` — **26 ảnh chụp sau khi sửa**, gồm các trạng thái đặc biệt: `sm-m2-keyboard-focus.png` (một dòng cảnh báo đang có focus bàn phím), `admin-a2-shelf-modal.png` (dialog Thêm kệ, focus nằm trong dialog), `admin-a4-error.png` (lỗi inline), `chain-c4-deadline.png` (ô chọn ngày giờ).
**Thời điểm:** 10/12/2026, mock tĩnh — không có backend, không có dữ liệu thật.

**Chưa audit, và lý do:**

- Trình đọc màn hình thật — không có AT trong môi trường này; mọi phát hiện accessibility là từ mã + đo màu + kiểm bằng bàn phím.
- Zoom 200%, tăng cỡ chữ, chế độ tương phản cao — không test.
- Trạng thái lỗi mạng / offline thật của Staff — chỉ thấy banner tĩnh.
- Camera thật (`getUserMedia`) — mock dùng nút giả lập, đúng thiết kế.

Không có tuyên bố tuân thủ WCAG; đây là review lấy mẫu.

## 2. Tóm tắt điều hành

Bộ mock đọc như một sản phẩm thật: shell giống nhau ở cả 3 dashboard, bảng và badge theo đúng design system, và các luồng chính thực sự chạy. Ba vấn đề hệ thống đã được xử lý: màu chữ phụ và màu nút chính giờ đạt AA (4.53:1 và 5.59:1 — sửa ở tầng token, áp cho cả 4 mock); mọi hàng bảng và ô lưới bấm được đã vào được bằng Tab và kích hoạt được bằng Enter/Space; và role System Admin đã có luồng đăng ký kệ (nút "Thêm kệ" → dialog 4 trường → dòng mới + nhật ký). Lỗi điều hướng ở Staff cũng đã sửa: châm một ô từ lưới xong bấm Back quay về đúng lưới, không còn ném sang danh sách cảnh báo. Song song, 3 màn dùng chung một cách hiển thị số (dấu phẩy thập phân, chữ số canh đều), một cách gọi tên (Độ phủ, Tỷ lệ bỏ qua, Điểm tin cậy, Kiểm tra đột xuất), và số ô mỗi kệ đã thống nhất về 12 trên mọi màn.

Không có finding nào thuộc nhóm dark pattern, không có luồng nào bị chặn hoàn toàn.

## 3. Quick wins (đã làm)

| ID      | Việc                                         | Dimension         | Severity | Effort |
| ------- | -------------------------------------------- | ----------------- | -------- | ------ |
| A11Y-02 | Nền nút chính → `#3266BB`, hover `#2C5EA8`   | Accessibility     | High     | S      |
| A11Y-01 | Token chữ phụ `#7F838E` → `#94989B`          | Accessibility     | High     | S      |
| NAV-01  | Thêm "Thêm kệ" + dialog ở A2                 | Navigation & IA   | High     | S      |
| FBK-02  | Escape cho modal Chain Manager               | Feedback & states | Medium   | S      |
| NAV-02  | Thêm Sửa/Xoá cho danh mục SKU                | Navigation & IA   | Medium   | S      |
| DATA-01 | Đồng bộ số ô mỗi kệ về 12                    | Data display      | Medium   | S      |
| A11Y-03 | `#D9534F` → `#D97E7A`, `#1F9BCF` → `#699BCF` | Accessibility     | Medium   | S      |
| COPY-01 | "có" → "Đã có ảnh" / "Thiếu ảnh"             | Content & copy    | Low      | S      |
| NAV-04  | Bỏ auto-open modal khi vào `#m5`             | Navigation & IA   | Low      | S      |

## 4. Findings

Mỗi finding có ảnh **Trước** / **Sau** ở cùng vị trí lỗi. Server không có backend nên trạng thái "sau" được chụp trên chính dữ liệu mẫu đó.

### 4.1 Accessibility — 5 findings

#### A11Y-01 · Chữ phụ 3.47:1 — dưới AA trên mọi màn ✅ đã sửa

|                |                                                                                                |
| -------------- | ---------------------------------------------------------------------------------------------- |
| **Dimension**  | Accessibility                                                                                  |
| **Severity**   | High                                                                                           |
| **Confidence** | Observed (computed from tokens) + Observed (rendered)                                          |
| **Effort**     | S                                                                                              |
| **Location**   | `*/styles.css` token `--text-muted`; nhãn KPI 11px, caption card, nhóm sidebar, nhãn tab Staff |

**Trước** — `before/sm-m1.png` (nhãn "ĐỘ PHỦ (COVERAGE)", "CẢNH BÁO CHỜ DUYỆT", dòng "7 ngày qua · 12/03" mờ):
![](ux-audit-mock-ui-2026-12-10-evidence/before/sm-m1.png)

**Sau** — `after/sm-m1.png`:
![](ux-audit-mock-ui-2026-12-10-evidence/after/sm-m1.png)

**Evidence.** `#7F838E` trên `#293042` = **3.47:1**, trên `#202634` = **3.99:1** (`before/contrast.txt`). Link sidebar không active ở `rgba(233,236,239,0.5)` = **4.00:1**. Sau khi sửa: computed `rgb(148, 152, 155)` → **4.53:1**, link sidebar dùng cùng token nên cũng đạt.

**Why it matters.** Đây là chữ mang nghĩa, không phải trang trí: nếu không đọc được nhãn KPI thì con số 92,4% không nói lên điều gì. Ở màn hình cửa hàng (ánh sáng mạnh, nhìn nhanh giữa ca) đây là chỗ hỏng đầu tiên.

**Đã sửa.** `--text-muted: #94989B` trong 4 `styles.css`; `.nav-item` đổi từ alpha 0.5 sang `var(--text-muted)`. Hub `mock-ui/index.html` cũng đổi 4 chỗ chữ `#7F838E` → `#94989B`. Kiểm: computed color của `.kpi-label` = `rgb(148, 152, 155)`.

#### A11Y-02 · Chữ trên nút chính 3.83:1 — mọi CTA ✅ đã sửa

|                |                                                                                                                                                                  |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Accessibility                                                                                                                                                    |
| **Severity**   | High                                                                                                                                                             |
| **Confidence** | Observed (computed) + Observed (rendered)                                                                                                                        |
| **Effort**     | S                                                                                                                                                                |
| **Location**   | `.btn-primary`, `.filter-pill.active`, `.segment-btn.active`, `.filter-chip.active`, `.fab-btn`, `.shutter-btn`, `.avatar` — mọi bề mặt `--primary` có chữ trắng |

**Trước** — `before/chain-c4.png` (nút "Gửi spot audit"):
![](ux-audit-mock-ui-2026-12-10-evidence/before/chain-c4.png)

**Sau** — `after/chain-c4.png`:
![](ux-audit-mock-ui-2026-12-10-evidence/after/chain-c4.png)

**Evidence.** `#FFFFFF` trên `#3F80EA` = **3.83:1**. Sau khi sửa: computed `background-color` của `.btn-primary` = `rgb(50, 102, 187)` → **5.59:1**.

**Why it matters.** Toàn bộ hành động chính của sản phẩm nằm trên nền này.

**Đã sửa.** Thêm token `--primary-fill: #3266BB` và `--primary-fill-hover: #2C5EA8`; thay `background-color: var(--primary)` → `var(--primary-fill)` trên các rule có chữ trắng. Không đổi `--primary` (vẫn dùng cho viền, icon, thanh tiến trình nên không mất nhận diện).

#### A11Y-03 · Đỏ và xanh info làm chữ badge đều dưới AA ⚠️ sửa một phần

|                |                                                                                                                                           |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Accessibility                                                                                                                             |
| **Severity**   | Medium                                                                                                                                    |
| **Confidence** | Observed (computed)                                                                                                                       |
| **Effort**     | S                                                                                                                                         |
| **Location**   | `.badge-danger` (3.09:1), `.badge-info` (3.73:1) — đo trên nền tint thật của badge; `.badge-danger-solid` (trắng trên `#D9534F` = 3.96:1) |

**Trước** — `before/sm-m2.png` (badge "Trống", "Sai SKU", "Chờ duyệt"):
![](ux-audit-mock-ui-2026-12-10-evidence/before/sm-m2.png)

**Sau** — `after/sm-m2.png`:
![](ux-audit-mock-ui-2026-12-10-evidence/after/sm-m2.png)

**Evidence.** `before/contrast.txt` + đo lại trên nền **tint thật** của badge (`rgba(217,83,79,0.08)` chồng lên card `#293042` → `#373343`; info → `#28394d`). Sau khi sửa: computed color `.badge-danger` = `rgb(217,126,122)`, `.badge-info` = `#699BCF`; trên nền card `#293042` chúng đạt **4.52 / 4.51:1**, **nhưng trên nền tint = 4.20 / 4.03:1 → vẫn dưới AA 4.5**. `.badge-danger-solid` nền `#B8443F` → trắng trên nó **5.33:1** ✓.

**Why it matters.** Badge là phương tiện biểu đạt trạng thái chính: "Trống" quyết định nhân viên có châm hàng hay không.

**Đã sửa (một phần).** Đổi màu chữ badge; nền badge solid đỏ tối lại. `#4BBF73` (5.64) và `#CC8B37` (4.58) đã đạt, giữ nguyên. **Còn hở:** chữ badge vẫn 4.20 / 4.03 trên tint (và 3.66 / 3.51 nếu badge nằm trên card elevated `#343A4B`). Hai hướng: nâng chữ lên `#E69490` / `#88B5E3` (4.56 / 4.77 trên elevated) — kéo theo phải chụp lại mọi ảnh có badge — hoặc bỏ nền tint 8% thành nền đặc.

#### A11Y-04 · Hàng cảnh báo và ô lưới không vào được bằng bàn phím ✅ đã sửa

|                |                                                                                                                                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Accessibility                                                                                                                                                                            |
| **Severity**   | High                                                                                                                                                                                     |
| **Confidence** | Observed (code) + Observed (rendered)                                                                                                                                                    |
| **Effort**     | M                                                                                                                                                                                        |
| **Location**   | `store-manager/app.js` (`tr[data-alert-id]`, `div[data-slot]`), `chain-manager/app.js` (`tr[data-open-store]`, `tr[data-c3-shelf]`, `div[data-c3-slot]`), `staff/app.js` (`g[data-pos]`) |

**Trước** — `before/sm-m2.png` (dòng bảng chỉ bấm được bằng chuột; `grep tabindex` = 0 trên cả 4 mock):
![](ux-audit-mock-ui-2026-12-10-evidence/before/sm-m2.png)

**Sau** — `after/sm-m2-keyboard-focus.png` (dòng đầu đang có focus bàn phím, viền focus hiện rõ):
![](ux-audit-mock-ui-2026-12-10-evidence/after/sm-m2-keyboard-focus.png)

**Evidence.** Sau khi sửa: `tr[data-alert-id]` có `tabindex="0" role="button"`; `row.focus()` trả `activeElement === row`; `Enter` trên dòng → dòng được chọn (`tr.row-selected` xuất hiện). Chain: `Enter` trên `tr[data-open-store]` → hash chuyển `#c3`. Staff: `Enter` trên ô lưới → mở sheet chi tiết ô.

**Why it matters.** Chi tiết cảnh báo và chi tiết ô là toàn bộ giá trị của hai màn này; nếu chỉ dùng chuột được thì người dùng bàn phím không mở được gì.

**Đã sửa.** Thêm `tabindex`/`role` vào template và một listener `keydown` uỷ quyền chung (Enter/Space → `click()`), bỏ qua khi focus đang ở input/button/link.

#### A11Y-05 · Dialog không nhận focus và không giữ focus ✅ đã sửa

|                |                                                                                                                               |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Accessibility                                                                                                                 |
| **Severity**   | Medium                                                                                                                        |
| **Confidence** | Observed (rendered) — trước đây: Inferred (không có lời gọi `focus()`)                                                        |
| **Effort**     | M                                                                                                                             |
| **Location**   | `showModal/hideModal` (SM), `openModal/closeModal` (Chain), `showOverlay/hideOverlay` (Admin), `openSheet/closeSheet` (Staff) |

**Trước** — `before/sm-m5.png` (dialog "Giao việc" mở, focus vẫn ở ngoài):
![](ux-audit-mock-ui-2026-12-10-evidence/before/sm-m5.png)

**Sau** — `after/admin-a2-shelf-modal.png` (focus đã nằm trong dialog — ô "Mã kệ" có viền focus):
![](ux-audit-mock-ui-2026-12-10-evidence/after/admin-a2-shelf-modal.png)

**Evidence.** Sau khi sửa, đo được: dialog mở → `overlay.contains(document.activeElement)` = `true`, `activeElement` = nút đóng/ô đầu tiên; `Escape` → đóng và `document.activeElement` trở lại đúng nút đã mở (`true`). `Tab`/`Shift+Tab` bị giữ trong overlay.

**Why it matters.** Người dùng bàn phím mở dialog rồi bấm Tab sẽ đi xuyên xuống bảng phía sau, mất dấu mình đang ở đâu; đóng dialog cũng không trả focus về chỗ cũ.

**Đã sửa.** Mỗi mock có helper `show*`/`hide*` dùng chung: lưu `document.activeElement`, focus phần tử đầu trong dialog, trả focus khi đóng; một listener `Tab` chặn vòng ra ngoài.

### 4.2 Feedback & states — 3 findings

#### FBK-01 · Cùng một ô tìm kiếm, ba cách hành xử ✅ đã sửa

|                |                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------- |
| **Dimension**  | Feedback & states (phụ: Navigation)                                                               |
| **Severity**   | Medium                                                                                            |
| **Confidence** | Observed (rendered)                                                                               |
| **Effort**     | M                                                                                                 |
| **Location**   | `store-manager/app.js` (trước: chỉ Enter), `chain-manager/app.js` (input), `admin/app.js` (input) |

**Trước** — `before/sm-m1.png` (placeholder "Tìm kiếm...", gõ không Enter thì không có gì xảy ra, Enter thì tự nhảy màn không báo):
![](ux-audit-mock-ui-2026-12-10-evidence/before/sm-m1.png)

**Sau** — `after/sm-m1.png` (placeholder nói rõ cửa ngõ: "Tìm cảnh báo · Enter"):
![](ux-audit-mock-ui-2026-12-10-evidence/after/sm-m1.png)

**Evidence.** Trước: gõ `Sting` không Enter → `mainContent` giữ nguyên 819 ký tự; Enter → `#m2`, 5 → 2 dòng. Sau: gõ `Sting` trên M1 → hash **giữ `#m1`** (không giật màn giữa lúc đang gõ), nội dung 806 ký tự; Enter → `#m2`, 5 → 2 dòng; đang ở M2 gõ `Number` → lọc còn **1 dòng**, ô lọc cục bộ đồng bộ `Number`. Chain/Admin vốn đã lọc khi gõ nên giữ nguyên.

**Why it matters.** Người dùng học hành vi ở role này rồi mang sang role khác thì ô tìm kiếm "không ăn"; riêng Store Manager còn tự đổi màn mà không nói vì sao.

**Đã sửa.** Store Manager: Enter là hành động chuyển màn (không tự nhảy khi đang gõ), và ở màn Cảnh báo thì gõ là lọc ngay; placeholder ghi rõ "Tìm cảnh báo · Enter". Ba mock giờ không mock nào làm người dùng đoán.

#### FBK-02 · Modal của Chain Manager không đóng bằng Escape ✅ đã sửa

|                |                                                     |
| -------------- | --------------------------------------------------- |
| **Dimension**  | Feedback & states                                   |
| **Severity**   | Medium                                              |
| **Confidence** | Observed (rendered + code)                          |
| **Effort**     | S                                                   |
| **Location**   | `chain-manager/app.js` — trước: 0 handler `keydown` |

**Trước** — `before/chain-c1.png` (mock Chain không có phản ứng với Escape):
![](ux-audit-mock-ui-2026-12-10-evidence/before/chain-c1.png)

**Sau** — `after/chain-c1.png`:
![](ux-audit-mock-ui-2026-12-10-evidence/after/chain-c1.png)

**Evidence.** Trước: mở dialog → `opened=true`; gửi `Escape` → `afterEsc=true` (vẫn mở). Store Manager/Admin: `false`. Sau khi sửa: `Escape` → `closed=true`, focus trả về nút đã mở.

**Why it matters.** Hai trong ba dashboard dạy người dùng rằng Esc đóng dialog; cái thứ ba thì không.

**Đã sửa.** Thêm handler `Escape` toàn cục cho Chain (cùng khuôn với SM/Admin), gộp vào phần bind modal sẵn có.

#### FBK-03 · Ngưỡng sai bị chặn nhưng không nói gì ✅ đã sửa

|                |                               |
| -------------- | ----------------------------- |
| **Dimension**  | Feedback & states             |
| **Severity**   | Medium                        |
| **Confidence** | Observed (rendered)           |
| **Effort**     | S                             |
| **Location**   | `admin/app.js` form ngưỡng A4 |

**Trước** — `before/admin-a4.png` (bấm "Lưu ngưỡng" với giá trị 150 → không có gì xảy ra):
![](ux-audit-mock-ui-2026-12-10-evidence/before/admin-a4.png)

**Sau** — `after/admin-a4-error.png` (viền đỏ + dòng lỗi ngay dưới ô):
![](ux-audit-mock-ui-2026-12-10-evidence/after/admin-a4-error.png)

**Evidence.** Trước: giá trị 150 → nhật ký 6 → 6 dòng, không toast, không class lỗi. Sau: `errShown=true`, `errMsg="Độ tin cậy tối thiểu phải từ 50 đến 99."`, input có `.is-invalid`; sửa về 70 → lỗi ẩn, lưu thành công.

**Why it matters.** Người dùng bấm Lưu, không thấy gì xảy ra, và không biết là do sai số hay do hệ thống hỏng. Native bubble của trình duyệt biến mất khi click ra ngoài nên không đủ.

**Đã sửa.** Form `novalidate` + validate trong JS, dòng lỗi `role="alert"` dưới grid, viền đỏ trên ô sai, focus vào ô đầu tiên sai.

### 4.3 Data display — 3 findings

#### DATA-01 · Số ô mỗi kệ không khớp giữa hai màn ✅ đã sửa

|                |                                                                 |
| -------------- | --------------------------------------------------------------- |
| **Dimension**  | Data display                                                    |
| **Severity**   | Medium                                                          |
| **Confidence** | Observed (rendered + code)                                      |
| **Effort**     | S                                                               |
| **Location**   | `store-manager/app.js` — M3 lưới 3×4, M4 số ô mỗi ca, M1 độ phủ |

**Trước** — `before/sm-m4.png` (48/48, 16/16, 32/40, 20/20 trong khi lưới chỉ có 12 ô):
![](ux-audit-mock-ui-2026-12-10-evidence/before/sm-m4.png)

**Sau** — `after/sm-m4.png` (36/36, 12/12, 20/24, 0/12, 24/24):
![](ux-audit-mock-ui-2026-12-10-evidence/after/sm-m4.png)

**Evidence.** M3 vẽ lưới **3×4 = 12 ô/kệ**; M4 cũ ghi 16/16, 48/48, 32/40, 20/20; M1 cũ ghi "140/152 ô". Sau khi sửa: M4 = `36/36 · 12/12 · 20/24 · 12/12 · 0/12 · 24/24`, M1 = "33/36 ô đã chụp" (91,7%), M6 = `12/12 · 10/12 · 11/12`.

**Why it matters.** Quản lý đọc hai màn cạnh nhau sẽ không biết tin con số nào; và nó làm hỏng chính luận điểm "độ phủ đo được".

**Đã sửa.** Chốt 12 ô/kệ (3 kệ = 36 ô) và cập nhật mọi chỗ dẫn xuất: fixture kệ, 6 dòng ca, KPI độ phủ, meta M4.

#### DATA-02 · Phần trăm dùng dấu chấm trong giao diện tiếng Việt ✅ đã sửa

|                |                                   |
| -------------- | --------------------------------- |
| **Dimension**  | Data display                      |
| **Severity**   | Low                               |
| **Confidence** | Observed (rendered)               |
| **Effort**     | S                                 |
| **Location**   | Mọi chuỗi phần trăm của cả 4 mock |

**Trước** — `before/chain-c1.png` ("90.9%", "85.0%", "11.7%", "90.8%"):
![](ux-audit-mock-ui-2026-12-10-evidence/before/chain-c1.png)

**Sau** — `after/chain-c1.png` ("90,9%", "85,0%", "11,7%", "90,8%"):
![](ux-audit-mock-ui-2026-12-10-evidence/after/chain-c1.png)

**Evidence.** Sau khi sửa: mọi `toFixed(1)` được format qua `.replace(".", ",")`; các chuỗi tĩnh cũng đổi (M1, M4, C1, C5). CSS `style="width:92.4%"` được giữ nguyên vì đó là giá trị CSS, không phải văn bản.

**Why it matters.** Quy ước Việt Nam là `92,4%`; dấu chấm đọc như dấu ngăn nghìn.

**Đã sửa.** Format ở điểm render, không đổi dữ liệu gốc.

#### DATA-03 · Cột số không canh và không dùng chữ số đều ✅ đã sửa

|                |                                |
| -------------- | ------------------------------ |
| **Dimension**  | Data display                   |
| **Severity**   | Low                            |
| **Confidence** | Observed (rendered + computed) |
| **Effort**     | S                              |
| **Location**   | `.table` của 4 mock            |

**Trước** — `before/sm-m4.png` (cột số canh trái, chữ số không đều):
![](ux-audit-mock-ui-2026-12-10-evidence/before/sm-m4.png)

**Sau** — `after/sm-m4.png`:
![](ux-audit-mock-ui-2026-12-10-evidence/after/sm-m4.png)

**Evidence.** Trước: `grep "tabular-nums\|font-variant-numeric"` trên 4 `styles.css` = 0. Sau: computed `font-variant-numeric` của `td` = `tabular-nums`; cột OSA/độ phủ/số ô dùng class `.num` (canh phải).

**Why it matters.** Bảng này để so sánh theo cột (cửa hàng nào thấp hơn); chữ số không đều + canh trái làm quét mắt chậm hơn — đúng loại chi phí mà dashboard sinh ra để tránh.

**Đã sửa.** Rule `.table td, .table th { font-variant-numeric: tabular-nums }` áp cho 4 mock + class `.num` cho cột số.

### 4.4 Content & copy — 3 findings

#### COPY-02 · Trộn Anh–Việt không có bảng giải thích ✅ đã sửa

|                |                                                                                                                   |
| -------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Content & copy                                                                                                    |
| **Severity**   | Medium                                                                                                            |
| **Confidence** | Observed (rendered)                                                                                               |
| **Effort**     | M                                                                                                                 |
| **Location**   | A4 (Số lượng tối thiểu, Confidence, Dismissal, Coverage), C1/C4/C5 (Coverage, Dismissal, Trust Score, spot audit) |

**Trước** — `before/chain-c1.png` (cột "Coverage", "Dismissal", "Trust"; nav "Spot audit"):
![](ux-audit-mock-ui-2026-12-10-evidence/before/chain-c1.png)

**Sau** — `after/chain-c1.png` ("Độ phủ", "Tỷ lệ bỏ qua", "Điểm tin cậy"; nav "Kiểm tra đột xuất"):
![](ux-audit-mock-ui-2026-12-10-evidence/after/chain-c1.png)

**Evidence.** Sau khi sửa: `grep -c "Coverage\|Dismissal\|Trust Score\|spot audit"` trên `chain-manager/app.js` = **0**; `chain-c1.png` cho thấy đúng 6 tiêu đề cột tiếng Việt; sidebar Chain đọc "Kiểm tra đột xuất". Ở A4, 4 nhãn thành "Số lượng tối thiểu · Độ tin cậy tối thiểu (%) · Tỷ lệ bỏ qua (%) · Độ phủ mục tiêu (%)".

**Why it matters.** Cùng một khái niệm đang có hai tên ("Coverage" ở cột bảng, "Độ phủ" ở nhãn KPI M1). Người đọc lần đầu phải tự suy ra chúng là một.

**Đã sửa.** Việt hoá toàn bộ nhãn hiển thị; giữ nguyên tên biến trong code (`target.coverage`, …) để không đổi cấu trúc dữ liệu.

#### COPY-01 · Cột "Trạng thái ảnh" trả lời "có" ✅ đã sửa

|                |                                  |
| -------------- | -------------------------------- |
| **Dimension**  | Content & copy                   |
| **Severity**   | Low                              |
| **Confidence** | Observed (rendered)              |
| **Effort**     | S                                |
| **Location**   | `admin/app.js` cột cuối bảng SKU |

**Trước** — `before/admin-a3.png` (badge xanh chỉ ghi "có"):
![](ux-audit-mock-ui-2026-12-10-evidence/before/admin-a3.png)

**Sau** — `after/admin-a3.png` ("Đã có ảnh" xanh / "Thiếu ảnh" xám):
![](ux-audit-mock-ui-2026-12-10-evidence/after/admin-a3.png)

**Evidence.** Sau khi sửa: `td:nth-child(6)` đọc "Đã có ảnh"; trạng thái ngược lại có badge `badge-muted` "Thiếu ảnh".

**Why it matters.** "có" trả lời câu hỏi _có ảnh không_, trong khi tiêu đề hỏi _trạng thái_; và không có trạng thái đối lập để so.

**Đã sửa.** Hai giá trị có tên đầy đủ + màu đối lập.

#### COPY-03 · "Lỗi 7N" là viết tắt không tự giải thích ✅ đã sửa

|                |                                            |
| -------------- | ------------------------------------------ |
| **Dimension**  | Content & copy                             |
| **Severity**   | Low                                        |
| **Confidence** | Observed (rendered)                        |
| **Effort**     | S                                          |
| **Location**   | `store-manager/app.js` meta của mỗi ô (M3) |

**Trước** — `before/sm-m3.png` (mỗi ô ghi "Facing: 0/4 · Lỗi 7N: 2"):
![](ux-audit-mock-ui-2026-12-10-evidence/before/sm-m3.png)

**Sau** — `after/sm-m3.png` ("Lỗi 7 ngày: 2"):
![](ux-audit-mock-ui-2026-12-10-evidence/after/sm-m3.png)

**Evidence.** Sau khi sửa: `grep "Lỗi 7N"` = 0; ảnh cho thấy "Lỗi 7 ngày".

**Why it matters.** "7N" là 7 ngày, nhưng không có chỗ nào nói vậy; người mới đọc thành "7 lần" hoặc bỏ qua.

**Đã sửa.** Viết đủ.

### 4.5 Navigation & IA — 4 findings

#### NAV-01 · System Admin không có đường đăng ký kệ ✅ đã sửa

|                |                                   |
| -------------- | --------------------------------- |
| **Dimension**  | Navigation & IA                   |
| **Severity**   | High                              |
| **Confidence** | Observed (rendered + code)        |
| **Effort**     | S                                 |
| **Location**   | `mock-ui/admin/` màn A2 "Kệ & QR" |

**Trước** — `before/admin-a2.png` (chỉ có bảng + "In QR", không có nút tạo):
![](ux-audit-mock-ui-2026-12-10-evidence/before/admin-a2.png)

**Sau** — `after/admin-a2-shelf-modal.png` (nút "+ Thêm kệ" ở toolbar; dialog 4 trường, focus đã trong dialog):
![](ux-audit-mock-ui-2026-12-10-evidence/after/admin-a2-shelf-modal.png)

**Evidence.** Trước: `grep -c "Thêm kệ" admin/app.js` = 0. Sau: đo được `addBtn=true`; mở dialog → 3 cửa hàng trong select; nhập `KE-Q1-04` + Lưu → số dòng bảng **3 → 4**, dialog đóng, nhật ký có thêm "tạo kệ KE-Q1-04".

**Why it matters.** Đăng ký kệ + QR là nghiệp vụ SA-01 và là điều kiện để mọi thứ khác tồn tại — không có kệ thì không có vòng kiểm tra, không có ô, không có dữ liệu.

**Đã sửa.** Toolbar + dialog (mã kệ, cửa hàng, loại, số ô), kiểm trùng mã, ghi nhật ký, toast. Dùng lại khuôn dialog có sẵn của A1/A3.

#### NAV-02 · Danh mục SKU chỉ thêm, không sửa, không xoá ✅ đã sửa

|                |                       |
| -------------- | --------------------- |
| **Dimension**  | Navigation & IA       |
| **Severity**   | Medium                |
| **Confidence** | Observed (rendered)   |
| **Effort**     | S                     |
| **Location**   | `admin/app.js` màn A3 |

**Trước** — `before/admin-a3.png` (không có cột thao tác):
![](ux-audit-mock-ui-2026-12-10-evidence/before/admin-a3.png)

**Sau** — `after/admin-a3.png` (cột "Thao tác" với Sửa/Xoá):
![](ux-audit-mock-ui-2026-12-10-evidence/after/admin-a3.png)

**Evidence.** Sau: `hasEdit=true`, `hasDel=true`; bấm Sửa → tiêu đề dialog "Sửa SKU", ô tên đã điền sẵn "Sting 330ml"; Lưu → cập nhật tại chỗ + toast; Xoá → xác nhận rồi xoá dòng.

**Why it matters.** SKU sai tên hoặc sai nhóm là chuyện thường, và đó là lý do danh mục tồn tại. Trước đây cách duy nhất để sửa là… không có.

**Đã sửa.** Cột Thao tác + dùng lại dialog SKU ở chế độ sửa (`state.editingSkuCode`), xoá có xác nhận.

#### NAV-03 · Staff: châm một ô xong, nút Back ném về danh sách cảnh báo ✅ đã sửa

|                |                                                                     |
| -------------- | ------------------------------------------------------------------- |
| **Dimension**  | Navigation & IA                                                     |
| **Severity**   | Medium                                                              |
| **Confidence** | Observed (rendered + code)                                          |
| **Effort**     | M                                                                   |
| **Location**   | `staff/app.js` — `openRestockFor()` + handler `appBarBack` với `s5` |

**Trước** — `before/staff-s3.png` (lưới ô — trước đây châm một ô xong, Back luôn về S4):
![](ux-audit-mock-ui-2026-12-10-evidence/before/staff-s3.png)

**Sau** — `after/staff-s3.png`:
![](ux-audit-mock-ui-2026-12-10-evidence/after/staff-s3.png)

**Evidence.** Trước: `#s3` → Châm → `#s5` → Back → `#s4`. Sau: cùng thao tác → Back → **`#s3`**; nếu mở từ danh sách cảnh báo (`#s4` → Châm → `#s5` → Back) thì vẫn về `#s4`. Đo cả hai đường.

**Why it matters.** Một ca có 12 ô, nhân viên châm từng ô từ lưới. Sau mỗi ô, họ bị đẩy sang màn cảnh báo và phải tự tìm lại kệ + quét lại — chi phí lặp lại N lần trong đúng luồng nghiệp vụ chính.

**Đã sửa.** Ghi nhớ nguồn vào `state.s5BackTo` khi mở S5; Back đọc biến này.

#### NAV-04 · Mục sidebar "Giao việc" mở một màn đã bị modal che ✅ đã sửa

|                |                              |
| -------------- | ---------------------------- |
| **Dimension**  | Navigation & IA              |
| **Severity**   | Low                          |
| **Confidence** | Observed (rendered)          |
| **Effort**     | S                            |
| **Location**   | `store-manager` — route `m5` |

**Trước** — `before/sm-m5.png` (vào `#m5` là dialog tự mở, che gần hết màn hình):
![](ux-audit-mock-ui-2026-12-10-evidence/before/sm-m5.png)

**Sau** — `after/sm-m5.png` (màn hiện đầy đủ; dialog chỉ mở khi bấm "+ Giao việc mới"):
![](ux-audit-mock-ui-2026-12-10-evidence/after/sm-m5.png)

**Evidence.** Sau: `location.hash='#m5'` → `assignModalOverlay.hidden` = `true`; bấm nút trong màn → dialog mở.

**Why it matters.** Điều hướng không nên đưa người dùng tới một màn mà việc đầu tiên là bấm "Hủy" để xem được nó.

**Đã sửa.** Bỏ 2 chỗ auto-open (hashchange + lần load đầu).

### 4.6 Visual hierarchy — 3 findings

#### VIS-01 · Tiêu đề trang và con số KPI cùng cỡ ✅ đã sửa

|                |                                 |
| -------------- | ------------------------------- |
| **Dimension**  | Visual hierarchy                |
| **Severity**   | Low                             |
| **Confidence** | Observed (rendered + computed)  |
| **Effort**     | S                               |
| **Location**   | `.topbar-left h1` 26.4px → 20px |

**Trước** — `before/sm-m1.png` ("Tổng quan" và "92.4%" cùng cỡ, cùng độ đậm):
![](ux-audit-mock-ui-2026-12-10-evidence/before/sm-m1.png)

**Sau** — `after/sm-m1.png`:
![](ux-audit-mock-ui-2026-12-10-evidence/after/sm-m1.png)

**Evidence.** Trước: computed `font-size` của `h1` = `26.4px`. Sau: `20px`, KPI giữ 26.4px → con số thành điểm dừng của mắt.

**Why it matters.** Mắt không có điểm dừng: tiêu đề trang chỉ định vị trí, còn con số mới là thứ cần đọc.

**Đã sửa.** Đổi cỡ tiêu đề ở 3 dashboard (Staff không có topbar h1).

#### VIS-02 · Card bảng ở Admin để trống 40% màn hình ✅ đã sửa

|                |                                                    |
| -------------- | -------------------------------------------------- |
| **Dimension**  | Visual hierarchy                                   |
| **Severity**   | Low                                                |
| **Confidence** | Observed (rendered)                                |
| **Effort**     | S                                                  |
| **Location**   | `admin/styles.css` `.content > .card:last-of-type` |

**Trước** — `before/admin-a1.png` (card kết thúc giữa màn, nền tối trống bên dưới):
![](ux-audit-mock-ui-2026-12-10-evidence/before/admin-a1.png)

**Sau** — `after/admin-a1.png` (card giãn hết chiều cao còn lại):
![](ux-audit-mock-ui-2026-12-10-evidence/after/admin-a1.png)

**Evidence.** `.content` vốn đã là flex column; thêm `flex: 1 1 auto` cho card cuối. Ảnh sau cho thấy card chạm đáy vùng nội dung.

**Why it matters.** Trong 3 màn liên tiếp, bố cục đọc như trang chưa tải xong.

**Đã sửa.** Một rule CSS trong `admin/styles.css`.

#### VIS-03 · Nhãn "Giao việc" bẻ dòng trong cột bảng hẹp ✅ đã sửa

|                |                                                                           |
| -------------- | ------------------------------------------------------------------------- |
| **Dimension**  | Visual hierarchy                                                          |
| **Severity**   | Low                                                                       |
| **Confidence** | Observed (rendered)                                                       |
| **Effort**     | S                                                                         |
| **Location**   | `mock-ui/*/styles.css` — nhóm `.btn-primary, .btn-outline, .btn-sm, .btn` |

**Trước** — `before/sm-m1.png` (nút "Giao việc" ở cột Thao tác của bảng cảnh báo xuống 2 dòng, hàng cao bất thường):
![](ux-audit-mock-ui-2026-12-10-evidence/before/sm-m1.png)

**Sau** — `after/sm-m1.png` (một dòng, cùng chiều cao với các nút khác):
![](ux-audit-mock-ui-2026-12-10-evidence/after/sm-m1.png)

**Evidence.** Sau khi thêm `white-space: nowrap`: computed `white-space` = `nowrap`, `getBoundingClientRect().height` = **24px**, `getClientRects().length` = **1**, ô không tràn (`scrollWidth === clientWidth`).

**Why it matters.** Cột "Thao tác" là nơi bấm; nhãn gãy đôi làm hàng bảng cao bất thường và nút khó liếc.

**Đã sửa.** Một rule dùng chung cho cả 4 mock: `.btn-primary, .btn-outline, .btn-sm, .btn { white-space: nowrap; }`.

### 4.7 Forms — 1 finding

#### FORM-01 · Hạn hoàn thành spot audit là ô text tự do ✅ đã sửa

|                |                                             |
| -------------- | ------------------------------------------- |
| **Dimension**  | Forms                                       |
| **Severity**   | Low                                         |
| **Confidence** | Observed (rendered + code)                  |
| **Effort**     | S                                           |
| **Location**   | `chain-manager/app.js` — `#c4DeadlineInput` |

**Trước** — `before/chain-c4.png` (ô text `12/03 16:00`, không picker, không gợi ý định dạng):
![](ux-audit-mock-ui-2026-12-10-evidence/before/chain-c4.png)

**Sau** — `after/chain-c4-deadline.png` (`type="datetime-local"`, có picker của trình duyệt):
![](ux-audit-mock-ui-2026-12-10-evidence/after/chain-c4-deadline.png)

**Evidence.** Sau: `input.type` = `datetime-local`, giá trị `2026-03-12T16:00`. Khi gửi, `state` **giữ nguyên ISO** để ô nhập không bị xoá trắng, còn bảng lịch sử nhận chuỗi đã format `12/03 16:00` qua `formatDeadline()`. Đo sau khi gửi lần 1: `input.value` = `2026-03-12T16:00`, `checkValidity()` = `true`, dòng lịch sử mới = `12/03 16:00`; gửi lần 2 không bị `required` chặn.

**Why it matters.** Người dùng phải đoán là `12/03`, `12-03`, hay `2026-03-12 16:00`; nhập sai thì không có gì báo. Đây là trường quyết định "hạn" của một đợt kiểm tra.

**Đã sửa.** `datetime-local` + `formatDeadline()` chỉ dùng cho bảng lịch sử (state vẫn là ISO, nên ô nhập giữ giá trị qua mỗi lần render).

### 4.8 Các dimension không có phát hiện

**Core task flows** — các luồng chính đều đi hết được: duyệt/bỏ qua cảnh báo, chọn ô, châm hàng, tạo ca, publish planogram, gửi kiểm tra đột xuất, thêm SKU, lưu ngưỡng.
**State coverage** — có empty state thật: lọc cảnh báo về 0 dòng hiển thị _"Không có cảnh báo nào phù hợp bộ lọc hiện tại."_ Toast, badge trạng thái, offline banner ở Staff đều có.
**Trust & dark patterns** — không có forced continuity, không confirmshaming, không chi phí ẩn.

## 5. Bảng sửa & kiểm chứng

| #   | ID      | Đã sửa gì                                                                       | Kiểm chứng (đo sau khi sửa)                                                                                     | Severity | Effort |
| --- | ------- | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | -------- | ------ |
| 1   | A11Y-02 | `--primary-fill: #3266BB`, hover `#2C5EA8`                                      | `.btn-primary` bg = `rgb(50,102,187)` → 5.59:1                                                                  | High     | S      |
| 2   | A11Y-01 | `--text-muted: #94989B`; nav-item bỏ alpha 0.5                                  | `.kpi-label` = `rgb(148,152,155)` → 4.53:1                                                                      | High     | S      |
| 3   | NAV-01  | Toolbar + dialog "Thêm kệ" (4 trường, chống trùng mã)                           | bảng 3 → 4 dòng sau khi lưu                                                                                     | High     | S      |
| 4   | A11Y-04 | `tabindex`/`role` + Enter/Space uỷ quyền trên 3 mock                            | `focused=true`; Enter chọn dòng; Enter mở ô                                                                     | High     | M      |
| 5   | A11Y-05 | Helper `show*/hide*` + trap Tab cho 4 mock                                      | focus trong dialog = true; Esc trả focus = true                                                                 | Medium   | M      |
| 6   | FBK-02  | Escape cho modal Chain                                                          | `escClosed=true`, focus trả về nút mở                                                                           | Medium   | S      |
| 7   | NAV-03  | `state.s5BackTo`                                                                | S3→S5→Back = `#s3`; S4→S5→Back = `#s4`                                                                          | Medium   | M      |
| 8   | NAV-02  | Cột Thao tác Sửa/Xoá, dialog edit mode                                          | `hasEdit/hasDel=true`, title "Sửa SKU", prefill đúng                                                            | Medium   | S      |
| 9   | DATA-01 | 12 ô/kệ; mọi số dẫn xuất                                                        | M4 = `36/36 · 12/12 · 20/24 · 12/12 · 0/12 · 24/24`                                                             | Medium   | S      |
| 10  | FBK-01  | SM: Enter chuyển màn, lọc live chỉ khi ở M2; placeholder "Tìm cảnh báo · Enter" | gõ trên M1 → hash giữ `#m1`; Enter → `#m2`, 5→2 dòng; trên M2 gõ → 1 dòng                                       | Medium   | M      |
| 11  | A11Y-03 | Badge chữ `#D97E7A`/`#699BCF`, solid `#B8443F`                                  | card 4.52/4.51; **tint 4.20/4.03 (chưa AA)**; solid 5.33                                                        | Medium   | S      |
| 12  | FBK-03  | Validate JS + dòng lỗi `role="alert"`                                           | `errShown=true`, msg đúng, sửa xong ẩn                                                                          | Medium   | S      |
| 13  | COPY-02 | Việt hoá nhãn ở Chain + Admin + copy hub                                        | 0 chuỗi hiển thị `Coverage`/`Dismissal`/`Trust Score`/`spot audit` trên toàn `mock-ui/` (kể cả audit log Admin) | Medium   | M      |
| 14  | NAV-04  | Bỏ auto-open `#m5`                                                              | `m5Modal=false` khi vào hash                                                                                    | Low      | S      |
| 15  | COPY-01 | "Đã có ảnh" / "Thiếu ảnh" + badge                                               | ô 6 = "Đã có ảnh"                                                                                               | Low      | S      |
| 16  | FORM-01 | `datetime-local` + `formatDeadline()` chỉ cho bảng lịch sử                      | sau khi gửi: `value` = ISO, `valid=true`; cột Hạn = `12/03 16:00`; gửi lần 2 OK                                 | Low      | S      |
| 17  | DATA-02 | Format `toFixed` qua dấu phẩy + chuỗi tĩnh                                      | KPI "92,4% / 91,7%"; C1 "90,9%"                                                                                 | Low      | S      |
| 18  | DATA-03 | `tabular-nums` + `.num` canh phải                                               | `td` computed = `tabular-nums`                                                                                  | Low      | S      |
| 19  | VIS-01  | `h1` 20px                                                                       | computed `font-size` = `20px`                                                                                   | Low      | S      |
| 20  | VIS-02  | `.content > .card:last-of-type { flex:1 }`                                      | card chạm đáy vùng nội dung                                                                                     | Low      | S      |
| 21  | COPY-03 | "Lỗi 7 ngày"                                                                    | `grep "Lỗi 7N"` = 0                                                                                             | Low      | S      |
| 22  | VIS-03  | `white-space: nowrap` cho nhóm nút (4 mock)                                     | `white-space` = `nowrap`, nút cao **24px**, 1 dòng, ô không tràn                                                | Low      | S      |

Không có Blocker. 21/22 mục đã sửa xong và đo lại trên chính 4 mock; A11Y-03 sửa một phần (chữ badge còn 4.20/4.03:1 trên nền tint).

### Lệch so với `DESIGN.md` (đã đồng bộ)

4 token đã đổi khỏi giá trị `DESIGN.md` ghi, để chữ nhỏ đạt WCAG AA. `DESIGN.md` **§2.2.1** giờ ghi đúng giá trị đang dùng và giữ giá trị gốc của `my.sepay.vn` làm lịch sử trích xuất.

| Token              | Giá trị gốc (`my.sepay.vn`)                         | Hiện hành (`mock-ui/`)                                  | Lý do                                   |
| ------------------ | --------------------------------------------------- | ------------------------------------------------------- | --------------------------------------- |
| Muted text         | `#7F838E` (3.47:1)                                  | `#94989B` (4.53:1)                                      | Chữ phụ 13.2px dưới ngưỡng AA           |
| Primary fill (nút) | `#3F80EA` (trắng trên nó 3.83:1)                    | `#3266BB` (5.59:1)                                      | Nút chữ trắng 13.2px dưới ngưỡng AA     |
| Badge ngữ nghĩa    | `#D9534F` / `#1F9BCF` trên nền tint (3.09 / 3.73:1) | `#D97E7A` / `#699BCF` (**4.20 / 4.03:1 — vẫn chưa AA**) | Badge là chữ, không phải khối trang trí |
| Badge solid        | `#D9534F` (trắng trên nó 3.96:1)                    | `#B8443F` (5.33:1)                                      | Chữ trắng trên nền đỏ đặc               |

`#7F838E` chỉ còn ở **non-text**: nét SVG `--status-not-checked` (Staff) và chấm legend; `.form-control` border thực tế dùng `var(--text-muted)` = `#94989B`. Hub `mock-ui/index.html` đã bump chữ `#7F838E` → `#94989B` (5.20:1 trên canvas, 4.53:1 trên card) và badge xanh `#3F80EA` → `#7FA9E8` (5.02:1 trên nền tint).

## 6. Cái đang tốt, và cái tôi cố ý bỏ qua

**Đang tốt.** Shell 3 dashboard giống nhau tới từng px, nên chuyển role không phải học lại giao diện. Mọi nút trong các luồng đã kiểm đều thực sự làm gì đó — kể cả đường khó như bỏ qua cảnh báo (dialog chọn lý do → dòng biến mất → toast) và tạo ca (dòng mới + toast). Empty state có câu cụ thể chứ không phải "No data". Badge dùng đúng hệ màu vận hành: xanh lá = đủ, cam = sắp hết, đỏ = trống.

**Cố ý bỏ qua.**

- **Mật độ bảng dày**: đúng cho audience expert; không giãn dòng hay giảm cột.
- **Sidebar 260px cố định**: hợp với dashboard 1440px.
- **Nền tối + card cùng họ màu**: là lựa chọn của `DESIGN.md`, và nó hoạt động — chỉ đo tương phản chữ, không đổi bảng màu.
- **Dialog chồng lên màn** (M5, A3, C4): pattern hợp lý cho tác vụ ngắn.

## 7. Câu hỏi mở

- **Ô tìm kiếm toàn cục có nên tồn tại?** Store Manager: Enter là chuyển màn + lọc live ở M2; Chain/Admin: lọc live tại chỗ. Vẫn không có tìm xuyên màn. Nếu không có kế hoạch đó, nên đặt lại nhãn thành "tìm trong bảng này" thay vì hứa quá.
- **Điểm tin cậy tính thế nào?** C5 hiển thị 92/84/61 và dialog có ghi chú 3 thành phần, nhưng không màn nào định nghĩa công thức/trọng số; nếu hội đồng hỏi, con số này chưa bảo vệ được. (Ngoài phạm vi UX.)
- **Skip-link cho sidebar?** Sidebar 8 mục đứng trước nội dung trong thứ tự Tab; người dùng bàn phím có thể phải Tab 8 lần mỗi lần đổi màn. Chưa sửa vì cần quyết định về pattern điều hướng.

## Phụ lục — nhật ký bằng chứng

**Ảnh trước:** 23 PNG + `contrast.txt` trong `.../before/` — chụp trước khi sửa.
**Ảnh sau:** 26 PNG trong `.../after/` — chụp sau khi sửa, **tất cả 1258×566** (đo từ PNG header; không phải khung desktop 1440×900 hay khung điện thoại — mock Staff thiết kế cho 390×844 nhưng ảnh chụp ở cửa sổ mặc định của Chromium). Gồm 4 trạng thái đặc biệt: keyboard focus (SM M2), dialog Thêm kệ (A2), lỗi inline (A4), ô ngày giờ (C4).

**Đã chạy (interaction, trước và sau):** mở/đóng modal, chọn cảnh báo, bỏ qua cảnh báo, chọn ô lưới, tạo ca, publish planogram, đổi cửa hàng, đánh dấu lệch, lưu chỉ tiêu, chuyển tab A1, in QR, thêm/sửa/xoá SKU, thêm kệ, lưu ngưỡng (hợp lệ + 150), tìm kiếm (có/không Enter), Escape trên 3 modal, Enter/Space trên dòng và ô, luồng châm hàng S3→S5→Back và S4→S5→Back.

**Đã đo (computed):** 10 cặp màu chữ/nền (`before/contrast.txt`) + computed style sau khi sửa (color, background, font-size, font-variant-numeric, white-space); độ dài nội dung từng route để loại trừ render crash (22 route đều > 50 ký tự).

**Đã kiểm accessibility tree (snapshot qua CDP):** dialog "Giao việc" (Store Manager) và "Thêm kệ" (Admin) xuất hiện trong cây với `role=dialog`, `aria-modal=true`, tên đọc được lấy từ heading qua `aria-labelledby`, tiêu điểm nằm trong dialog (`assignModalClose`, `shelfModalClose`). Đây là dữ liệu trình đọc màn hình thực sự nhận — nhưng **chưa chạy NVDA/Narrator thật**, nên phát ngôn của screen reader (thứ tự đọc, thông báo live region) vẫn chưa được kiểm.

**Đã đọc (code):** `store-manager/app.js`, `chain-manager/app.js`, `admin/app.js`, `staff/app.js`, 4 `styles.css`, 4 `index.html`.

---

## Phụ lục — thay đổi sau audit

**A4 tách thành 2 màn sidebar** (thực hiện sau khi audit đóng). Ngưỡng và nhật ký là hai domain khác nhau: config có ghi so với log chỉ đọc, nên thay vì gộp một trang, System Admin có **A4 — Ngưỡng phân loại** (nhóm CẤU HÌNH) và **A5 — Nhật ký thao tác** (nhóm GIÁM SÁT), mỗi màn một route riêng. Kiểm: `#a4`/`#a5` render đúng và nav active đúng màn, A4 không còn bảng log, A5 không có form; lưu ngưỡng vẫn ghi thêm 1 dòng log (6 → 7); gõ ô tìm kiếm toàn cục khi đang ở A4 tự chuyển sang A5 với bộ lọc áp dụng (tránh FBK-01: lọc mà không thấy kết quả); 0 lỗi console. Ảnh: `after/admin-a4.png`, `after/admin-a4-error.png`, `after/admin-a5.png`.

**A3 — danh mục SKU có barcode và Import CSV.** Barcode (GTIN, dữ liệu mẫu là EAN-13) là định danh hàng hoá, nhập bằng **quét** (khung quét có animation rồi tự điền), không gõ tay; mã được kiểm check digit chuẩn GS1 (8/12/13/14 số) và trùng barcode bị chặn khi lưu. Import CSV nhận `code,barcode,name,group,volume`, bỏ qua dòng sai checksum, trùng barcode hoặc trùng mã, báo số dòng thêm/bỏ qua và ghi `AuditLog`. Kiểm: 4 SKU mẫu có barcode hợp lệ, tìm theo barcode ra đúng 1 dòng; quét điền `8938503000055`; lưu thiếu barcode bị chặn kèm focus; import lần 1 thêm 1 / bỏ 2, lần 2 thêm 0 / bỏ 3; 0 lỗi console. Ảnh: `after/admin-a3.png`, `after/admin-a3-error.png`, `after/admin-a3-scan.png`.
