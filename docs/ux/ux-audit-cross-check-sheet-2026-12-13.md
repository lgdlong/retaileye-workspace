# UX audit — Sheet "Chấm ô" (Chấm chéo chất lượng)

Audit ngày 2026-12-13 trên bản deploy `https://retaileye-workspace.pages.dev/chain/quality`, sheet chi tiết mở từ nút "Xem chi tiết", viewport 1440×900, kèm ảnh chụp 693×1449 (DPR 1.5) do người dùng cung cấp và mã nguồn `dev@942d8b5`.

## 1. Scope & evidence base

**Audited:** sheet chấm một ô chấm chéo (mở từ bảng "Chấm chéo chất lượng") — phần đầu sheet, ảnh before, sơ đồ kệ, các dòng thông tin, khu vực chấm.
**Platform:** web app (dashboard Chain Manager, dark theme).
**Audience:** expert — Chain Manager vận hành chuỗi, quen thuộc thuật ngữ nội bộ (dismiss, chấm chéo, Trust Score); không cần giải thích lại khái niệm.
**Evidence:** live deploy + đo DOM (font-size, toạ độ, scrollHeight), ảnh chụp người dùng, mã nguồn. Chi tiết trong `docs/ux/evidence/2026-12-13/` (`measurements.json`, `sheet-460x900-dpr1.5.png`).
**Dates:** 2026-12-13.

**Not audited, and why:**

- Luồng chọn lý do lệch và trạng thái "đợt đã khoá" — không dựng được đợt đã đóng trong phiên đo.
- Sheet ở 390px — chưa đo; sheet rộng 460px cố định trên desktop.
- Bảng danh sách ô phía sau (cột, phân trang) — ngoài phạm vi câu hỏi.

Không đưa ra tuyên bố tuân thủ accessibility đầy đủ; đây là review lấy mẫu.

## 2. Executive summary

Sheet hiện tại gộp nhiều sự kiện độc lập vào cùng một dòng: việc cửa hàng đã làm + trạng thái ("Bỏ qua cảnh báo · Đủ"), lý do + người xử lý + giờ ("Ảnh mờ, không đọc được · Trần Minh Quân · 08:50"), trạng thái AI + độ tin cậy ("Không rõ · 47%"). Người chấm phải tự tách chuỗi bằng dấu "·" trước khi ra quyết định, trong khi nhãn và giá trị bị đẩy về hai mép của sheet 460px, có dòng cách nhau 219–250px. Nghiêm trọng hơn về nghiệp vụ: lưới ô được dán nhãn "trạng thái thật" nhưng dữ liệu là trạng thái kệ do hệ thống ghi nhận, không phải ground truth độc lập — người chấm đang được yêu cầu tin một thứ chưa được kiểm chứng. Nút chấm (Khớp/Lệch) nằm ở y=904 trong viewport cao 900px: mỗi ô đều phải cuộn mới bấm được. Tổng chiều cao nội dung 952px cho một màn chỉ để chấm một ô. Điểm tốt: ảnh before + vòng highlight ô đang chấm + hai nút Khớp/Lệch phân biệt màu rõ ràng, và tương phản chữ trắng trên các ô trạng thái đều đạt AA (đo 6.0–11.3:1).

## 3. Quick wins

| ID      | Finding                                                            | Dimension           | Severity | Effort |
| ------- | ------------------------------------------------------------------ | ------------------- | -------- | ------ |
| VIS-01  | Ba sự kiện độc lập bị gộp bằng "·" ở 3 dòng thông tin              | Visual hierarchy    | High     | S      |
| VIS-02  | Nhãn và giá trị bị đẩy về hai mép, cách 219–250px                  | Visual hierarchy    | High     | S      |
| VIS-03  | Nút Khớp/Lệch nằm dưới màn hình (y=904/900)                        | Core task flow      | High     | S      |
| COPY-01 | Lưới ô ghi "trạng thái thật" nhưng dữ liệu không phải ground truth | Content & microcopy | High     | S      |
| COPY-02 | "(mô phỏng)" xuất hiện 2 lần + "(tham khảo)" là chữ thừa           | Content & microcopy | Low      | S      |
| DATA-01 | Mốc thời gian "08:50" không có ngày                                | Data display        | Medium   | S      |

## 4. Findings

### 4.1 Visual hierarchy & layout — 4 findings

#### VIS-01 · Ba sự kiện độc lập bị gộp thành một dòng, ba lần

|                |                                                                                                 |
| -------------- | ----------------------------------------------------------------------------------------------- |
| **Severity**   | High                                                                                            |
| **Confidence** | Observed (rendered + code)                                                                      |
| **Effort**     | S                                                                                               |
| **Location**   | `quality-page.tsx` — sheet chấm ô, các dòng "Cửa hàng báo cáo", "Lý do / người xử lý", "AI đọc" |

**Evidence.** Đo trên deploy: dòng giá trị hiển thị `Bỏ qua cảnh báo · Đủ`; `Ảnh mờ, không đọc được · Trần Minh Quân · 08:50`; `Không rõ · 47%`. Code ghép bằng `.join(" · ")` và template string (`quality-page.tsx:851–874`).

**Why it matters.** Ba câu trả lời khác nhau cho ba câu hỏi khác nhau — _làm gì / lý do gì / ai làm / khi nào_ — bị nén vào một câu, nên người chấm phải đọc cả dòng rồi tách bằng mắt. Một dòng dài 291px ở cỡ 12px là đúng kiểu dòng mà người dùng bỏ qua, và đây là thông tin quyết định Khớp/Lệch.

**Recommendation.** Mỗi sự kiện một dòng, mỗi dòng một nhãn: `Việc đã làm — Bỏ qua cảnh báo`, `Trạng thái — Đủ`, `Lý do — Ảnh mờ, không đọc được`, `Người xử lý — Trần Minh Quân`, `Thời gian — 08:50`. Giữ nguyên dấu "·" chỉ cho cặp giá trị thật sự không tách được (ví dụ mã ô + cửa hàng ở phụ đề).

**Related.** COPY-02 (cắt chữ thừa cùng lúc).

#### VIS-02 · Nhãn và giá trị cách nhau 219–250px

|                |                                                                  |
| -------------- | ---------------------------------------------------------------- |
| **Severity**   | High                                                             |
| **Confidence** | Observed (measured)                                              |
| **Effort**     | S                                                                |
| **Location**   | `quality-page.tsx:843–882` — các dòng `flex ... justify-between` |

**Evidence.** Trong sheet 460px: nhãn "Cửa hàng báo cáo" ở x=1001, giá trị ở x=1295 (cách 219px); "AI đọc (tham khảo)" → giá trị cách 219px; "Kết quả hiện tại" → badge cách 250px. Giá trị dài (lý do) thì bắt đầu ở x=1129 — tức mỗi dòng giá trị bắt đầu ở một vị trí khác nhau.

**Why it matters.** Mắt phải nhảy trái–phải cho từng dòng, và vì điểm bắt đầu của giá trị thay đổi theo độ dài, không có cột để quét. Ở màn đọc nhanh để ra quyết định, đây là ma sát lặp lại trên từng ô.

**Recommendation.** Hai cột cố định: nhãn 96–110px, giá trị căn trái ngay sau nhãn; không `justify-between` trong sheet hẹp. Bỏ căn phải của giá trị.

#### VIS-03 · Nút chấm Khớp/Lệch nằm dưới màn hình

|                |                                                           |
| -------------- | --------------------------------------------------------- |
| **Severity**   | High                                                      |
| **Confidence** | Observed (measured)                                       |
| **Effort**     | S                                                         |
| **Location**   | `quality-page.tsx:884–…` — khối "Chấm ô này" ở cuối sheet |

**Evidence.** viewport 1440×900; sheet `scrollHeight` 952, `clientHeight` 900; nút "Khớp" có `y=904`, cao 28px — hoàn toàn dưới mép dưới 4px, phải cuộn mới thấy.

**Why it matters.** Hành động chính của cả sheet (chấm ô) không hiện khi mở; người chấm phải cuộn, lặp lại cho từng ô trong 36 ô mỗi đợt. Trên màn 768px chiều cao, khoảng cách còn lớn hơn.

**Recommendation.** Thanh chấm cố định đáy sheet (sticky bottom): trạng thái kết quả + Khớp/Lệch luôn hiện; nội dung phía trên cuộn dưới nó.

#### VIS-04 · Sheet cao 952px vì ảnh + lưới + 4 dòng rời không nhóm

|                |                                |
| -------------- | ------------------------------ |
| **Severity**   | Medium                         |
| **Confidence** | Observed (measured + rendered) |
| **Effort**     | M                              |
| **Location**   | sheet chấm ô, toàn bộ nội dung |

**Evidence.** Ảnh before chiếm ~257px (SVG 320×196 phóng full 419px), lưới 4×3 chiếm ~330px, bốn dòng thông tin rời nhau không tiêu đề nhóm, tổng 952px.

**Why it matters.** Người chấm phải cuộn qua ảnh và lưới trùng nhau (cùng một kệ, hai cách vẽ) mới tới được thông tin quyết định; không có nhóm nào cho biết đâu là "cửa hàng khai", đâu là "máy đọc", đâu là "quyết định của tôi".

**Recommendation.** Nhóm thành hai khối có tiêu đề: `Cửa hàng báo cáo` (việc đã làm, trạng thái, lý do, người xử lý, thời gian) và `Máy đọc` (trạng thái, độ tin cậy); khối chấm tách bằng sticky bar. Cân nhắc hạ chiều cao ảnh before xuống ~180px.

### 4.2 Content & microcopy — 2 findings

#### COPY-01 · Lưới ô được gọi là "trạng thái thật" nhưng dữ liệu không phải sự thật đã kiểm chứng

|                |                                                                                                                 |
| -------------- | --------------------------------------------------------------------------------------------------------------- |
| **Severity**   | High                                                                                                            |
| **Confidence** | Observed (code + rendered)                                                                                      |
| **Effort**     | S                                                                                                               |
| **Location**   | `quality-page.tsx:822` — "Sơ đồ kệ · trạng thái thật (mô phỏng)"; dữ liệu `photoCells` tại `chain-store.ts:187` |

**Evidence.** Tiêu đề ghi "trạng thái thật"; dữ liệu là `shelf.slots.map(s => s.status)` — trạng thái kệ do hệ thống/Store Manager ghi nhận, cùng nguồn với thứ đang được đem ra kiểm tra. Không có nguồn độc lập nào (ảnh thật hoặc người chấm mù) trong sheet.

**Why it matters.** Đây là màn dùng để kết luận cửa hàng khai man; dán nhãn "thật" lên dữ liệu chưa kiểm chứng khiến người chấm neo theo lưới thay vì tự đánh giá ảnh — đúng lỗi nghiệp vụ mà tính năng này sinh ra để chống.

**Recommendation.** Đổi thành `Sơ đồ kệ` (hoặc `Trạng thái kệ ghi nhận`) và chỉ rõ nguồn khi có: `Sơ đồ kệ · dữ liệu cửa hàng báo cáo`. Không dùng từ "thật" cho tới khi có ảnh chụp thật / chấm mù.

#### COPY-02 · Chữ thừa: "(mô phỏng)" hai lần, "(tham khảo)" một lần

|                |                                  |
| -------------- | -------------------------------- |
| **Severity**   | Low                              |
| **Confidence** | Observed (rendered)              |
| **Effort**     | S                                |
| **Location**   | `quality-page.tsx:816, 821, 871` |

**Evidence.** "Ảnh before (mô phỏng)" và "Sơ đồ kệ · trạng thái thật (mô phỏng)" cùng sheet; nhãn "AI đọc (tham khảo)".

**Why it matters.** Mỗi cụm lặp làm loãng đúng những nhãn cần đọc; người dùng đã được cảnh báo "mô phỏng" một lần là đủ.

**Recommendation.** Giữ một dòng "Dữ liệu mô phỏng" ở đầu sheet (hoặc chỉ ở caption ảnh), bỏ các lần lặp; đổi "AI đọc (tham khảo)" → "AI đọc".

### 4.3 Data display — 2 findings

#### DATA-01 · Mốc thời gian chỉ có giờ

|                |                                             |
| -------------- | ------------------------------------------- |
| **Severity**   | Medium                                      |
| **Confidence** | Observed (rendered)                         |
| **Effort**     | S                                           |
| **Location**   | dòng "Lý do / người xử lý", giá trị `08:50` |

**Evidence.** Hiển thị `08:50`; dữ liệu `resolvedAt`/`time` không kèm ngày, trong khi đợt chấm kéo dài 48 giờ và cửa hàng xử lý cảnh báo nhiều ngày trước.

**Why it matters.** Khi đối chiếu "ai bác, lúc nào", 08:50 của hôm nào là câu hỏi không trả lời được trong chính màn dùng để kiểm tra trung thực.

**Recommendation.** `08:50 · 12/12` (hoặc ngày đầy đủ khi khác hôm nay); giữ giờ ở dạng 24h.

#### DATA-02 · Chữ trong ô lưới 10px/9px

|                |                            |
| -------------- | -------------------------- |
| **Severity**   | Medium                     |
| **Confidence** | Observed (measured)        |
| **Effort**     | S                          |
| **Location**   | `quality-page.tsx:829–837` |

**Evidence.** Trạng thái trong ô 10px, mã ô `H1·C1` 9px; trong khi phần còn lại của sheet dùng 11–12px.

**Why it matters.** Đây là thông tin duy nhất cho biết từng ô đang ở trạng thái gì; 9–10px ở màn 1440 làm người chấm phải nhìn sát hoặc đoán theo màu.

**Recommendation.** Nâng lên 11px/10px; nếu không đủ chỗ, giảm số ô hiển thị mỗi hàng hoặc tăng khoảng cách thay vì giữ cỡ chữ.

### 4.4 Accessibility — no findings

Tương phản chữ trắng trên nền ô (đo pixel từ ảnh chụp): success 7.6:1, warning 6.0:1, destructive 6.5:1, secondary 11.3:1 — đều đạt AA. Nhãn `#A9ACB3` trên nền card `#293042` ~6.7:1. Không thấy vấn đề tương phản; ghi nhận cỡ chữ nhỏ ở DATA-02.

## 5. Prioritized backlog

| #   | ID      | What to do                               | Severity | Effort | Why it's here                                     |
| --- | ------- | ---------------------------------------- | -------- | ------ | ------------------------------------------------- |
| 1   | VIS-01  | Tách mỗi sự kiện một dòng, một nhãn      | High     | S      | Sửa trực tiếp khiếu nại "gom vào một dòng"        |
| 2   | VIS-02  | Nhãn 96–110px + giá trị căn trái         | High     | S      | Bỏ nhảy mắt trái–phải                             |
| 3   | VIS-03  | Sticky bar chứa kết quả + Khớp/Lệch      | High     | S      | Hành động chính không còn dưới màn                |
| 4   | COPY-01 | Bỏ nhãn "trạng thái thật"                | High     | S      | Tránh neo sai trong nghiệp vụ kiểm tra trung thực |
| 5   | COPY-02 | Bỏ "(tham khảo)", gộp "mô phỏng" một chỗ | Low      | S      | Ít chữ hơn, nhãn rõ hơn                           |
| 6   | DATA-01 | Thêm ngày vào thời gian xử lý            | Medium   | S      | Đối chiếu được ai-lúc nào                         |
| 7   | DATA-02 | Tăng cỡ chữ trong ô lưới                 | Medium   | S      | Đọc được trạng thái từng ô                        |
| 8   | VIS-04  | Nhóm 2 khối có tiêu đề; cân nhắc hạ ảnh  | Medium   | M      | Giảm chiều cao, rõ cấu trúc                       |

## 6. What's working, and what I left alone

**What's working.** Vòng highlight trắng quanh ô đang chấm là cách duy nhất đúng để nối tiêu đề "H3·C3" với lưới 12 ô; hai nút Khớp/Lệch phân biệt bằng màu + nhãn chữ, không chỉ màu; ảnh before và lưới dùng cùng thứ tự H1·C1 → H3·C4 nên đối chiếu được; tương phản ô trạng thái đạt AA.

**What I left alone, and why.** Không đụng màu trạng thái (xanh/vàng/đỏ) hay thứ tự lưới — chúng khớp bảng "Sơ đồ kệ" ở danh sách và các màn khác. Không đề xuất bỏ ảnh before dù nó lặp lưới: nghiệp vụ yêu cầu người chấm nhìn ảnh; chỉ đề nghị hạ chiều cao. Không coi mật độ dày là lỗi — audience là Chain Manager, màn vận hành.

## 7. Open questions

- **Ai là người chấm?** Sheet không nói người chấm là ai hay đợt được giao cho ai (`assigneeId` có trong dữ liệu nhưng không hiển thị). Nếu chấm chéo là việc được giao, thiếu người nhận là thiếu ngữ cảnh trách nhiệm.
- **Hypothesis:** Ảnh before thật (khi có camera) sẽ thay thế toàn bộ lưới mô phỏng, hay lưới vẫn giữ làm lớp phủ? Câu trả lời đổi cách nhóm thông tin (ảnh là bằng chứng chính hay chỉ minh hoạ).
