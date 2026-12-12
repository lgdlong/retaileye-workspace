# UX audit — Kiểm soát chất lượng (`/chain/quality`)

Một màn hình, vai Chain Manager, kiểm ngày 2026-12-12 trên bản chạy `localhost:5173`, đối chiếu code ở HEAD `16fb24d` và đề bài (`docs/dky2.docx` dẫn qua báo cáo cross-check, `CM-07`/`CM-08`, `docs/ux/UX-Chain-Manager.md` C5).

## 1. Scope & evidence base

**Audited:** `/chain/quality` — nửa trên "Tỷ lệ bác bỏ cảnh báo theo cửa hàng" (CM-07) và nửa dưới "Chấm chéo chất lượng ảnh" (CM-08). Các trạng thái đã xem: chưa có đợt, đợt mở 0/36, drawer chấm một ô, đóng đợt sớm, khổ 1568 và 1280.
**Platform:** web app desktop.
**Audience:** expert — console vận hành của quản lý chuỗi; thuật ngữ "bác bỏ cảnh báo", "ô", "kệ", "trust score" là từ vựng nghề, không phải jargon cần dịch.
**Evidence:** bản chạy thật + ảnh chụp trong `ux-audit-quality-screen-2026-12-12-evidence/` + đọc code + tính contrast từ token (`.../contrast.txt`).
**Dates:** 2026-12-12.

**Not audited, and why:**

- Chuyển trạng thái `Quá hạn` do hết 48 giờ — không chờ được đồng hồ; chỉ xem nhánh đóng tay.
- Tích luỹ qua 3+ đợt để đạt 30 ô mẫu — dữ liệu mock chỉ chạy trong một phiên.
- Backend/persist — repo chưa có server; toàn bộ màn là mock trong bộ nhớ.
- Mobile/390px — vai này dùng desktop, không nằm trong scope.
- Zoom 200%, dữ liệu production (hàng trăm dòng).

Không đưa ra tuyên bố tuân thủ accessibility; đây là khảo sát mẫu.

## 2. Executive summary

Màn hình trả lời tốt câu hỏi "cửa hàng nào đang bác cảnh báo quá nhiều" — bảng, ngưỡng, badge và lý do phổ biến đọc được trong một lần nhìn. Nhưng nửa quan trọng hơn — "AI đọc kệ có đúng không" — **không thể trả lời trên màn này**: cột "Ảnh kệ" không phải ảnh, nó là chính dữ liệu trạng thái mà AI đã đọc, tô màu; drawer mở ra lặp lại đúng dữ liệu đó. Người chấm không có sự thật nào để đối chiếu, nên "Khớp/Lệch" chỉ là phán đoán không căn cứ. Cạnh đó, "Đóng đợt" đóng được một đợt 0/36 và ghi trạng thái **Quá hạn** — biến một lần bấm nhầm thành ca bỏ sót vĩnh viễn. Ô chọn cửa hàng và ô tìm kiếm toàn cục thay đổi header nhưng không lọc gì trên màn, nên người dùng có thể chấm ô của cửa hàng này trong khi tin mình đang xem cửa hàng khác. Phần tin cậy (trust score) đúng về cơ chế (chỉ cập nhật khi đóng đợt) nhưng ngưỡng 30 ô so với 12 ô/đợt không được giải thích, và công thức hiển thị chỉ có thành phần chấm chéo trong khi spec C5 nói ba thành phần. Điểm mạnh thật: hàng badge tiến độ, drawer có bẫy focus + Escape, câu mô tả hạn chấm ngay dưới tiêu đề.

## 3. Câu hỏi người dùng mở màn này để trả lời — và màn có trả lời trực tiếp không?

Nguồn câu hỏi: register (mục Chain Manager: xem tỷ lệ bác **kèm ảnh và lý do**, chấm chéo ảnh để nuôi trust score), `CM-07`, `CM-08`, và spec C5.

| #   | Câu hỏi Chain Manager mang vào màn                    | Trả lời?      | Bằng chứng trên màn                                                                                                                   |
| --- | ----------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Cửa hàng nào bác cảnh báo nhiều nhất, có vượt ngưỡng? | **Trực tiếp** | Bảng 3 dòng, cột Tỷ lệ + badge `Vượt ngưỡng 15%`, tiêu đề nêu ngưỡng                                                                  |
| 2   | Vì sao họ bác?                                        | **Một phần**  | Chỉ một chuỗi "Lý do phổ biến" + số đếm (vd "hệ thống nhận diện sai (14)"), không có từng cảnh báo                                    |
| 3   | Từng cảnh báo bị bác: ảnh đâu, ai bác, lúc nào?       | **Không**     | Không có ảnh, không có người bác; khối "gần đây" chỉ 5 dòng text, không bấm được                                                      |
| 4   | Đợt chấm này còn bao nhiêu ô, hạn khi nào?            | **Trực tiếp** | Badge `0/36 ô`, `Đang chấm`, dòng "Hạn chấm 14/12 17:04 · 48 giờ"                                                                     |
| 5   | Tôi nên chấm ô nào trước?                             | **Một phần**  | Danh sách đã sắp theo (bị bác → confidence thấp) trong code, nhưng màn không nói thứ tự, không lọc/sắp được, không đánh dấu ô ưu tiên |
| 6   | Ảnh này AI đọc đúng hay sai?                          | **Không**     | "Ảnh kệ" là lưới màu sinh từ chính `slot.status`; `aiState` cũng lấy `slot.status` — không có ảnh, không có sự thật đối chiếu         |
| 7   | Lỗi này thuộc cửa hàng hay do AI?                     | **Một phần**  | Có select 5 lý do (Dismiss bừa / AI đọc sai / ảnh mờ…), nhưng không có gì trên màn giúp xác định                                      |
| 8   | Điểm tin cậy từng cửa hàng, đủ mẫu chưa, gồm gì?      | **Một phần**  | `—`, "Mẫu 0/30 ô", có công thức; nhưng 30 ô = 3 đợt × 12 ô không được nói, và công thức chỉ có chấm chéo                              |
| 9   | Đợt đóng được chưa?                                   | **Không**     | Nút `Đóng đợt` bấm được ở 0/36; đóng xong toast "Đã đóng đợt · 0/36 ô chấm", trạng thái thành **Quá hạn**                             |
| 10  | Ai đã chấm gì, khi nào?                               | **Không**     | Không có người chấm, không có thời điểm trên màn; đóng đợt là mất bối cảnh lịch sử                                                    |
| 11  | Cửa hàng nào tệ nhất để ưu tiên xử lý?                | **Một phần**  | Bảng bác bỏ so sánh được; trust toàn `—` nên chưa xếp hạng được theo điểm                                                             |

**Kết luận ngắn:** màn trả lời trực tiếp **câu hỏi vận hành** (ai vượt ngưỡng, còn bao nhiêu ô, hạn khi nào). Màn **không trả lời câu hỏi kiểm chứng** — thứ mà `CM-08` và register yêu cầu — vì thiếu ảnh và thiếu người chấm.

## 4. Quick wins

| ID      | Finding                                                    | Dimension       | Severity | Effort |
| ------- | ---------------------------------------------------------- | --------------- | -------- | ------ |
| NAV-01  | Ô chọn cửa hàng/tìm kiếm đổi header nhưng không lọc màn    | Navigation & IA | High     | S      |
| FLOW-02 | `Đóng đợt` không xác nhận, đóng 0/36 thành "Quá hạn"       | Core flows      | High     | S      |
| A11Y-02 | Nhãn toạ độ ô 9px `text-white/70` trên nền màu = 3.6–4.4:1 | Accessibility   | Medium   | S      |
| A11Y-01 | Placeholder ô tìm kiếm #7F838E trên card = 3.48:1          | Accessibility   | Medium   | S      |
| DATA-03 | Không có chú giải 4 màu trạng thái                         | Data display    | Medium   | S      |

## 5. Findings

### 5.1 Core task flows — 2 findings

#### FLOW-01 · "Ảnh kệ" không phải ảnh: không có sự thật để chấm chéo

|                |                                                                                                                        |
| -------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Core task flows (D3), touches Data display (D11), Trust (D15)                                                          |
| **Severity**   | Blocker                                                                                                                |
| **Confidence** | Observed (code + rendered)                                                                                             |
| **Effort**     | L                                                                                                                      |
| **Location**   | `apps/web/src/features/chain-manager/api/chain-store.ts:124-147`; `components/quality-page.tsx` cột "Ảnh kệ" và drawer |

**Evidence.** `sampledItems()` sinh mỗi item bằng `aiState: slot.status` và `photoCells: shelf.slots.map((s) => s.status)` — hai nguồn là **cùng một mảng trạng thái**. Trên màn, cột "Ảnh kệ" vẽ 24 ô màu từ `photoCells`; drawer mở ra vẽ lại đúng 24 ô đó và in "AI đọc ô này: {aiState} · {confidence}%". Ảnh chụp: `state-b-batch-open.png`, `state-c-drawer.png`. Không tồn tại trường nào biểu diễn "thực tế trên kệ" khác với kết luận của AI.

**Why it matters.** Việc chấm chéo tồn tại để phát hiện AI đọc sai và cửa hàng gian lận. Ở đây người chấm được đưa cho AI một bản tóm tắt của chính nó rồi hỏi "AI có đúng không" — mọi câu trả lời đều không kiểm chứng được, và trust score sinh ra từ đó không đo được điều nó tuyên bố đo. Với một cuộc kiểm toán, đây là toàn bộ giá trị của màn hình.

**Recommendation.** Truyền ảnh chụp thật (capture gốc, có overlay ô) làm nguồn duy nhất cho "Ảnh kệ"; giữ `aiState` chỉ để hiển thị kết luận AI; nếu chưa có ảnh thật trong prototype, đổi nhãn cột thành "AI đọc (lưới)" và thêm một cột "Thực tế" sinh độc lập để ít nhất hai nguồn tách rời, kèm chú thích rằng prototype chưa có ảnh.

**Related.** DATA-03 (chú giải màu), LAYOUT-02 (hướng lưới lệch).

#### FLOW-02 · Đóng đợt không xác nhận, đợt 0/36 bị ghi "Quá hạn"

|                |                                                                                     |
| -------------- | ----------------------------------------------------------------------------------- |
| **Dimension**  | Core task flows (D3), Error prevention & recovery (D6)                              |
| **Severity**   | High                                                                                |
| **Confidence** | Observed (rendered + code)                                                          |
| **Effort**     | S                                                                                   |
| **Location**   | `components/quality-page.tsx` nút `Đóng đợt`; `chain-store.ts:381-401` `closeBatch` |

**Evidence.** Bấm `Đóng đợt` khi đang `0/36 ô`: không có dialog xác nhận; toast "Đã đóng đợt · 0/36 ô chấm"; badge trạng thái đổi thành **Quá hạn** (`state-d-closed-early.png`). Code: `closeBatch` đặt `status: scoredItems === batch.totalItems ? "Hoàn tất" : "Quá hạn"` cho mọi lần đóng tay.

**Why it matters.** "Quá hạn" là ca bỏ sót trong báo cáo chất lượng; một lần bấm nhầm biến một đợt mới thành ca bỏ sót vĩnh viễn, và không có đường mở lại. Số liệu này đi thẳng vào phần đánh giá cửa hàng — sai ở đây không phải lỗi hiển thị mà là dữ liệu quản trị.

**Recommendation.** Chặn/ xác nhận hai lớp: (a) nếu `scored < total`, dialog "Còn N ô chưa chấm. Đóng bây giờ sẽ ghi đợt này là bỏ dở — không mở lại được"; (b) thêm trạng thái `Đóng sớm` thay vì dùng `Quá hạn`, để ca bỏ sót chỉ đến từ hết hạn. Cho phép mở lại trong X phút nếu chưa có ai chấm.

**Related.** DATA-01 (trust chỉ tính trên đợt đã đóng).

### 5.2 Navigation & IA — 1 finding

#### NAV-01 · Ô chọn cửa hàng và ô tìm kiếm toàn cục không lọc màn này

|                |                                                                                                          |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Navigation & IA (D2), touches Content (D8)                                                               |
| **Severity**   | High                                                                                                     |
| **Confidence** | Observed (rendered + code)                                                                               |
| **Effort**     | S                                                                                                        |
| **Location**   | `components/chain-shell.tsx:96-105`; `routes/chain/quality.tsx`; `quality-page.tsx` (không đọc `search`) |

**Evidence.** Mở `/chain/quality?scope=ck-q1`: header hiển thị `Circle K Q1`, nhưng cả bảng bác bỏ và đợt chấm vẫn liệt kê **Circle K Q1, Q3, Thủ Đức** (`state-f-scope-mismatch.png`). Gõ `Sting` vào ô "Tìm cửa hàng, SKU, kệ..." (hoặc mở `?q=Sting`): input nhận chữ, số dòng không đổi (3 dòng bảng + 36 dòng đợt). Code: `handleSearchChange` chỉ ghi `?q=`; `QualityPage` không dùng `Route.useSearch` cho `q` hay `scope`.

**Why it matters.** Người dùng tin màn đã được lọc theo cửa hàng — header xác nhận điều đó — rồi chấm ô của cửa hàng khác, hoặc kết luận "Q1 không có ô ưu tiên" trong khi Q1 nằm ngoài màn hình. Trên màn chấm điểm chéo, lọc sai cửa hàng làm hỏng chính kết quả chấm.

**Recommendation.** Hoặc nối `scope`/`q` vào dữ liệu của màn (lọc `stores`, `items`, `snapshots`), hoặc ẩn hai control này trên `/chain/quality` cho tới khi chúng hoạt động. Không để control hiển thị trạng thái không đúng.

### 5.3 Data display — 4 findings

#### DATA-01 · Trust score: 30 ô mẫu vs 12 ô/đợt không được giải thích; công thức lệch spec

|                |                                                                                                                              |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Data display (D11), touches Content (D8)                                                                                     |
| **Severity**   | Medium                                                                                                                       |
| **Confidence** | Observed (rendered + code)                                                                                                   |
| **Effort**     | S                                                                                                                            |
| **Location**   | panel "Điểm tin cậy 3 cửa hàng"; `packages/shared/src/utils/cross-check.ts:5-6,44-57`; spec `docs/ux/UX-Chain-Manager.md` C5 |

**Evidence.** Mỗi cửa hàng hiện "Mẫu 0/30 ô · Khớp —% · Lỗi cửa hàng 0", dòng công thức: "Điểm = 100 − tỷ lệ ô lỗi thuộc về cửa hàng trên số ô đã chấm trong 4 đợt gần nhất. Lỗi AI và ô khai trung thực không bị trừ. Điểm chỉ cập nhật khi đóng đợt." Trong khi mỗi đợt chỉ lấy **12 ô/cửa hàng**, nên phải đóng 3 đợt mới thấy số. Spec C5 lại nói trust gồm **ba** thành phần (chấm chéo là lớn nhất + tỷ lệ bác + tỷ lệ bỏ ca); công thức hiển thị và code chỉ có chấm chéo.

**Why it matters.** Người chấm xong một đợt, nhìn panel vẫn thấy "Mẫu 0/30" và "—", dễ kết luận "chấm không có tác dụng". Còn người đọc spec C5 sẽ hiểu điểm phản ánh cả tỷ lệ bác bỏ lẫn ca bỏ sót — hai cách hiểu cho cùng một con số.

**Recommendation.** Ghi rõ "Cần 30 ô = 3 đợt × 12 ô" (hoặc nâng mẫu/đợt cho khớp 30), và chốt một công thức: nếu chỉ chấm chéo thì sửa spec C5; nếu ba thành phần thì sửa code + câu công thức.

#### DATA-02 · CM-07 không có ảnh, không có người bác, không drill-down được

|                |                                                                                        |
| -------------- | -------------------------------------------------------------------------------------- |
| **Dimension**  | Data display (D11), touches Trust (D15)                                                |
| **Severity**   | Medium                                                                                 |
| **Confidence** | Observed (rendered + code)                                                             |
| **Effort**     | M                                                                                      |
| **Location**   | bảng "Tỷ lệ bác bỏ…" và khối "Cảnh báo đã bác bỏ gần đây" (`quality-page.tsx:190-300`) |

**Evidence.** Bảng chỉ có text: cửa hàng, `22 / 100`, `22%`, `hệ thống nhận diện sai (14)`. Khối dưới in 5 dòng `Kệ · Ô (SKU) · Lý do: … · 13/12 16:50`; không có ảnh, không có tên người bác, không bấm được, không lọc theo kỳ. Register yêu cầu xem tỷ lệ bác **kèm ảnh chụp và lý do bác bỏ**; spec C5 yêu cầu `DismissedAlertList` (ảnh + lý do + người bác + thời gian) mở khi bấm dòng.

**Why it matters.** Con số 22% nói "cửa hàng này bác nhiều", nhưng để hành động (gọi cửa hàng, xem AI sai hay nhân viên lười) người quản lý cần bằng chứng từng ca; thiếu ảnh và người bác thì chỉ còn tranh luận cảm tính.

**Recommendation.** Cho dòng bảng mở drawer danh sách cảnh báo đã bác của cửa hàng đó: ảnh thumbnail, SKU/ô, lý do, người bác, thời gian; thêm nhãn kỳ (tuần nào) cho cả bảng.

#### DATA-03 · Không có chú giải màu trạng thái

|                |                                    |
| -------------- | ---------------------------------- |
| **Dimension**  | Data display (D11)                 |
| **Severity**   | Medium                             |
| **Confidence** | Observed (rendered)                |
| **Effort**     | S                                  |
| **Location**   | lưới "Ảnh kệ" trong bảng và drawer |

**Evidence.** Bốn màu (xanh `bg-success/35`, vàng `bg-warning/55`, đỏ `bg-destructive/65`, xám `bg-secondary`) không kèm nhãn ở bảng; drawer chỉ có nhãn chữ bên trong ô. Người mới không biết xám = "không đọc được" hay "chưa chấm".

**Why it matters.** Màu là kênh thông tin duy nhất ở thumbnail 92×24px; không có chú giải thì phải mở drawer đoán từng ô.

**Recommendation.** Một dòng legend dưới tiêu đề: `Đủ · Sắp hết · Trống · Không đọc được`, dùng đúng 4 màu.

#### DATA-04 · 36 dòng, không sắp xếp/lọc được; thứ tự ưu tiên không được nói

|                |                                                       |
| -------------- | ----------------------------------------------------- |
| **Dimension**  | Data display (D11), touches Navigation (D2)           |
| **Severity**   | Medium                                                |
| **Confidence** | Observed (rendered + code)                            |
| **Effort**     | M                                                     |
| **Location**   | bảng đợt chấm; `chain-store.ts:153-165` (sort nội bộ) |

**Evidence.** Không `th` nào có `aria-sort` hay nút sắp xếp (0/12 header). Danh sách 36 dòng cuộn dọc; để tới dòng 30 phải Tab 60 lần. Code sắp theo `dismissed → confidence` nhưng màn không nêu tiêu chí, không có filter "chỉ ô chưa chấm" / "chỉ ô lỗi cửa hàng" / theo cửa hàng.

**Why it matters.** Thông điệp "ưu tiên ô AI đọc không chắc" chỉ có giá trị nếu người dùng tin và kiểm được thứ tự; muốn tìm ô của Q3 hay ô confidence < 50% thì phải quét mắt toàn bảng.

**Recommendation.** Thêm dòng phụ dưới tiêu đề "Sắp theo: bị bác → AI không chắc", và tối thiểu một filter theo cửa hàng + trạng thái chấm; sắp xếp được theo confidence.

### 5.4 Accessibility — 2 findings

#### A11Y-01 · Placeholder ô tìm kiếm 3.48:1, dưới AA

|                |                                                                                                       |
| -------------- | ----------------------------------------------------------------------------------------------------- |
| **Dimension**  | Accessibility (D12)                                                                                   |
| **Severity**   | Medium                                                                                                |
| **Confidence** | Observed (computed từ token, đo lại trên DOM)                                                         |
| **Effort**     | S                                                                                                     |
| **Location**   | `apps/web/src/components/layout/topbar.tsx` — input dùng mặc định `placeholder:text-muted-foreground` |

**Đính chính.** Bản trước ghi "nhãn sidebar #7F838E = 3.99:1". Nhãn sidebar không active thực tế dùng `#94989B` trên card = **4.53:1**, đạt AA; ảnh `state-b-batch-open.png` cho thấy rõ màu sáng hơn. Chỗ `#7F838E` thực sự xuất hiện ở chữ thường là placeholder ô tìm kiếm trên card `#293042` = **3.48:1**.

**Why it matters.** Placeholder là hướng dẫn duy nhất cho biết ô tìm kiếm gõ được gì ("Tìm cửa hàng, SKU, kệ..."); đọc không rõ thì người dùng bỏ qua tính năng.

**Recommendation.** Đã sửa: `placeholder:text-[#94989B]` (4.53:1 trên card).

#### A11Y-02 · Nhãn toạ độ ô 9px dùng trắng/70, 3.6–4.4:1

|                |                                                                          |
| -------------- | ------------------------------------------------------------------------ |
| **Dimension**  | Accessibility (D12)                                                      |
| **Severity**   | Medium                                                                   |
| **Confidence** | Observed (computed + đo lại trên DOM)                                    |
| **Effort**     | S                                                                        |
| **Location**   | `quality-page.tsx` drawer: `text-[9px] text-white/70` trong ô trạng thái |

**Đính chính.** Con số 1.83:1 ở bản trước là so trắng trên màu token đặc, không phải trên nền đã blend alpha. Đo lại: trắng 70% trên `bg-success/35` (blend ra #356253) = **4.4:1**; trên `bg-warning/55` (#82623B) = **3.6:1**; trên `bg-destructive/65` (#9B464A) = **3.9:1**. Cả ba dưới 4.5:1 ở cỡ 9px.

**Why it matters.** Muốn chấm đúng ô, người dùng phải đọc `H2·C2`; đây chính là thông tin định vị duy nhất trong lưới 24 ô.

**Recommendation.** Đã sửa: nhãn dùng trắng đặc (`text-white`), đo trên DOM: Đủ 6.95:1 · Sắp hết 5.64:1 · Trống 6.23:1 · Không đọc được 11.33:1.

### 5.5 Visual hierarchy & layout — 2 findings

#### LAYOUT-01 · 1280px: bảng đợt tràn ngang, mất cột cửa hàng khi cuộn

|                |                                                 |
| -------------- | ----------------------------------------------- |
| **Dimension**  | Responsive (D13), touches Visual hierarchy (D9) |
| **Severity**   | Medium                                          |
| **Confidence** | Observed (measured)                             |
| **Effort**     | M                                               |
| **Location**   | container `overflow-x-auto` của bảng đợt        |

**Evidence.** Ở 1280×800: container rộng 536px, nội dung 793px → cuộn ngang; không cột nào sticky, nên khi cuộn tới "Thao tác" thì mất "Cửa hàng / Kệ / Ô" (`state-e-1280.png`). Cột hành động nằm ngoài vùng nhìn.

**Why it matters.** Chain manager thường dùng laptop 13"; mỗi dòng phải cuộn qua lại để biết mình đang chấm ô nào — đúng loại lỗi làm người ta chấm nhầm ô.

**Recommendation.** Sticky 3 cột đầu (Cửa hàng, Kệ, Ô); gộp "Kết quả" + "Thao tác" hoặc ẩn cột Sản phẩm ở <1360px.

#### LAYOUT-02 · Thumbnail 6 cột, drawer 4 cột — cùng 24 ô nhưng khác hình

|                |                                                                  |
| -------------- | ---------------------------------------------------------------- |
| **Dimension**  | Visual hierarchy (D9)                                            |
| **Severity**   | Low                                                              |
| **Confidence** | Observed (code + rendered)                                       |
| **Effort**     | S                                                                |
| **Location**   | `quality-page.tsx` thumbnail `grid-cols-6`, drawer `grid-cols-4` |

**Evidence.** Thumbnail xếp 6 ô/hàng (4 hàng); drawer xếp 4 ô/hàng (6 hàng). Nhãn H/C trong drawer tính theo 4 ô/hàng, không khớp vị trí người dùng vừa thấy ở thumbnail.

**Why it matters.** Người dùng bấm vào ô ở góc dưới-trái thumbnail rồi mở drawer thấy ô đó ở vị trí khác; nhầm vị trí = chấm nhầm ô.

**Recommendation.** Dùng chung một hằng số cột (4) cho cả hai, hoặc vẽ thumbnail theo đúng tỷ lệ drawer.

### 5.6 Content & microcopy — 1 finding

#### COPY-01 · Hạn chấm chỉ hiện tuyệt đối

|                |                       |
| -------------- | --------------------- |
| **Dimension**  | Content (D8)          |
| **Severity**   | Low                   |
| **Confidence** | Observed (rendered)   |
| **Effort**     | S                     |
| **Location**   | dòng dưới tiêu đề đợt |

**Evidence.** "Hạn chấm 14/12 17:04 · 12 ô/cửa hàng…". Không có "còn 47 giờ" hay màu khi gần hạn.

**Why it matters.** Người quản lý phải tự tính còn bao lâu; với đợt 48 giờ, con số tương đối là thứ quyết định "chấm hôm nay hay mai".

**Recommendation.** "Hạn 14/12 17:04 · còn 47 giờ" và đổi màu khi < 8 giờ.

## 6. Prioritized backlog

| #   | ID        | What to do                                                                       | Severity | Effort | Why here                                                    |
| --- | --------- | -------------------------------------------------------------------------------- | -------- | ------ | ----------------------------------------------------------- |
| 1   | FLOW-01   | Đưa ảnh chụp thật vào cột "Ảnh kệ" + drawer; tách nguồn "thực tế" khỏi `aiState` | Blocker  | L      | Không có nó, màn không làm được việc nó tồn tại để làm      |
| 2   | FLOW-02   | Xác nhận khi đóng sớm + trạng thái `Đóng sớm` thay `Quá hạn`                     | High     | S      | Một bấm nhầm làm hỏng số liệu tuần, không hoàn tác          |
| 3   | NAV-01    | Nối hoặc ẩn `scope`/`q` trên màn này                                             | High     | S      | Người dùng đang chấm nhầm cửa hàng với header nói ngược lại |
| 4   | A11Y-01   | Nâng placeholder ô tìm kiếm lên ≥ 4.5:1                                          | Medium   | S      | Placeholder là hướng dẫn duy nhất cho ô tìm                 |
| 5   | A11Y-02   | Nhãn H/C dùng trắng đặc (bỏ /70)                                                 | Medium   | S      | Đọc sai toạ độ = chấm sai ô                                 |
| 6   | DATA-02   | Drawer cảnh báo bị bác: ảnh, người bác, thời gian, kỳ                            | Medium   | M      | Register yêu cầu bằng chứng, không chỉ con số               |
| 7   | DATA-04   | Nêu tiêu chí sắp xếp + filter cửa hàng/trạng thái                                | Medium   | M      | 36 dòng, không lọc thì "ưu tiên" là lời hứa suông           |
| 8   | DATA-01   | Giải thích 30 = 3×12; chốt công thức với spec C5                                 | Medium   | S      | Người chấm xong không thấy điểm nhích                       |
| 9   | LAYOUT-01 | Sticky cột đầu ở <1400px                                                         | Medium   | M      | Laptop 13" là bối cảnh thật                                 |
| 10  | DATA-03   | Legend 4 màu                                                                     | Medium   | S      | Màu là kênh thông tin duy nhất ở thumbnail                  |
| 11  | LAYOUT-02 | Thống nhất 4 cột cho thumbnail và drawer                                         | Low      | S      | Tránh lệch vị trí                                           |
| 12  | COPY-01   | Thêm "còn N giờ" + cảnh báo gần hạn                                              | Low      | S      | Quyết định chấm hôm nay hay mai                             |

Ghi chú thứ tự: FLOW-01 là L; ba mục High/S (2–4) xếp trên các Medium vì chặn sai dữ liệu và chi phí thấp. Trạng thái sửa: xem §9.

## 7. What's working, and what I left alone

**What's working.** Hàng badge của đợt (`0/36 ô`, `khớp`, `lệch`, `lỗi cửa hàng`) trả lời "còn bao nhiêu, kết quả ra sao" trong một lần nhìn và cập nhật ngay khi chấm. Drawer đúng chuẩn: mở từ thumbnail hoặc nút, bẫy focus, Escape đóng, nút màu phân biệt Khớp/Lệch (đo được `#4BBF73` / `#D9534F`), nội dung giữ nguyên khi đóng. Trạng thái "chưa có đợt" có một câu giải thích đủ ý (12 ô/cửa hàng, ưu tiên AI không chắc, hạn 48 giờ) và một CTA duy nhất.

**What I left alone, and why.** Không báo "mật độ dày" hay "chữ 13.2px nhỏ": đây là console vận hành cho người dùng chuyên môn, mật độ cao là lựa chọn hợp lý. Không báo việc dùng badge thay vì cột số cho `0/36`: nó đọc nhanh hơn. Không báo màu nền tối hay font Poppins: đúng DESIGN.md, không có chi phí người dùng.

## 8. Open questions

- **Ảnh chụp thật có tồn tại trong pipeline chưa?** Nếu có, FLOW-01 chỉ là việc nối dữ liệu; nếu chưa, cần chốt trước khi màn này có nghĩa. (Đây là câu hỏi chặn toàn bộ CM-08.)
- **Ai là người chấm ở phase này — Chain Manager tự chấm hay người khác?** Ảnh hưởng đến việc có cần cột "người chấm" và chấm mù ngay từ đầu không.
- **Ngưỡng mẫu 30 ô lấy từ đâu, có giữ khi số ô/đợt thay đổi?** Cần con số này để viết câu giải thích đúng.
- **Bấm "Đóng đợt" sớm có nên tính là bỏ sót?** Nếu nghiệp vụ nói "không", cần trạng thái riêng (đã đề xuất).
- **Hypothesis (chưa kiểm):** khi có 3+ đợt, panel trust có thể cộng dồn đúng như code nhưng người dùng vẫn hiểu sai vì cụm "4 đợt gần nhất" không nêu đơn vị thời gian. Cần thử với dữ liệu nhiều đợt.

## 9. Fix log (2026-12-12)

Sửa theo yêu cầu "ưu tiên blocker với High trước", cộng các mục S rẻ đi kèm. Không sửa dữ liệu nền (toàn bộ vẫn là mock trong bộ nhớ).

| ID        | Trạng thái                             | Thay đổi                                                                                                                                                                                                                                                                                                                                                                     | Kiểm chứng                                                                                                                                                                  |
| --------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FLOW-01   | Gỡ một phần (mock)                     | Thêm nguồn "thực tế trên kệ" tách khỏi AI: `StoreSlot.aiStatus` (optional) trong shared schema; seed 4 ô AI đọc sai có chủ đích; `sampledItems` lấy `aiStatus`; drawer có dòng "Thực tế trên kệ" cạnh "AI đọc ô này"; chú giải nói rõ lưới màu = trạng thái thực tế, prototype dùng lưới thay ảnh                                                                            | Trên `?scope=ck-q3`, dòng CC-15 (Kệ 1 · H1·C3): Thực tế "Trống", AI "Đủ · 47%"                                                                                              |
| FLOW-02   | Xong                                   | `Đóng đợt` khi còn ô chưa chấm mở dialog xác nhận; đóng sớm ghi trạng thái `Đóng sớm` (badge warning) thay `Quá hạn`; `Đóng sớm` được tính vào cửa sổ 4 đợt gần nhất                                                                                                                                                                                                         | Browser: dialog "còn 36 ô chưa chấm", xác nhận → badge `Đóng sớm`, toast "Đã đóng sớm · 0/36 ô chấm"; test `chain-manager.test.tsx` cập nhật và pass                        |
| NAV-01    | Xong                                   | `q` + `scope` từ URL lọc cửa hàng, snapshot trust, dòng chấm chéo; topbar gõ là lọc ngay; thêm dòng "Không có ô nào khớp bộ lọc hiện tại."                                                                                                                                                                                                                                   | Gõ `Aquafina` → 10 dòng, chỉ SKU Aquafina; `?scope=ck-q3` → 12 dòng, chỉ Q3 ở cả 3 bảng                                                                                     |
| A11Y-02   | Xong                                   | Nhãn H/C dùng trắng đặc thay `text-white/70`                                                                                                                                                                                                                                                                                                                                 | Đo DOM: Đủ 6.95 · Sắp hết 5.64 · Trống 6.23 · Không đọc được 11.33                                                                                                          |
| A11Y-01   | Đính chính + xong                      | Mục sidebar báo sai màu; lỗi thật là placeholder ô tìm kiếm `#7F838E` trên card = 3.48:1; thêm `placeholder:text-[#94989B]` (4.53:1)                                                                                                                                                                                                                                         | Đo DOM: placeholder `rgb(148,152,155)`                                                                                                                                      |
| DATA-01   | Xong (copy)                            | "Mẫu n/30 ô (30 ô = 3 đợt × 12 ô)"                                                                                                                                                                                                                                                                                                                                           | Đọc trên panel trust                                                                                                                                                        |
| DATA-03   | Xong                                   | Chú giải 4 màu + thứ tự sắp (ô bị bác trước, rồi AI không chắc)                                                                                                                                                                                                                                                                                                              | Hiện dưới hạn chấm                                                                                                                                                          |
| COPY-01   | Xong                                   | "Hạn chấm … (còn N giờ / đã hết hạn)"                                                                                                                                                                                                                                                                                                                                        | Hiện dưới header đợt                                                                                                                                                        |
| LAYOUT-02 | Xong                                   | Thumbnail 4 cột khớp drawer                                                                                                                                                                                                                                                                                                                                                  | Ảnh DOM: `grid-cols-4`                                                                                                                                                      |
| DATA-04   | Xong                                   | Lọc theo cửa hàng (scope), từ khoá (q) và trạng thái chấm (`Tất cả / Chưa chấm / Khớp / Lệch`); ô chưa chấm luôn lên trên, đã chấm xuống dưới; phân trang 20 dòng mặc định                                                                                                                                                                                                   | Lọc `Khớp` còn đúng 1 dòng; trang 2 `21–36 / 36`; test `chain-manager.test.tsx`                                                                                             |
| —         | Thêm mới                               | Cột `Mã` (`CC-01`…) ổn định theo thứ tự gốc của đợt, không đổi khi lọc; mã cũng hiện trong tiêu đề drawer và `aria-label` nút mở                                                                                                                                                                                                                                             | 12 dòng Q3 bắt đầu CC-13                                                                                                                                                    |
| —         | Dọn copy (phản hồi 12/12)              | Header chỉ còn "Hạn … · còn N giờ" + 4 chip màu; bỏ câu lặp "12 ô/cửa hàng"/"ưu tiên AI không chắc"; "Ảnh kệ" → "Sơ đồ kệ", tiêu đề bỏ chữ "ảnh"; panel trust: badge `n/30 ô mẫu`, bỏ số liệu lặp với bảng bác bỏ, hint "Cao = báo cáo đáng tin hơn"; công thức vào tooltip; dialog đóng sớm còn 2 câu ngắn                                                                  | Ảnh chụp 1568×908 sau sửa; dòng header < 10 từ                                                                                                                              |
| —         | Mock phản hồi + lưu (phản hồi 12/12)   | Chấm 1 ô là `Mẫu n/30` của cửa hàng đó nhích ngay (snapshot cộng cả đợt đang chấm, không chờ đóng); toàn bộ state chain-manager ghi vào `localStorage` key `retaileye:mock:chain-manager:v1` sau mỗi thao tác, nạp lại khi mở trang; reset xoá key                                                                                                                           | Chấm 1 ô Q1 → badge `1/36 ô`, `1 khớp`, mẫu `1/30 ô`; reload vẫn `1/36`, `1 khớp`, `1/30 ô`; test mới: persist/reset key + assert `1/30 ô`                                  |
| —         | Hoàn thiện hiển thị (12/12)            | Hạn chấm và nhãn đợt có đủ năm (`14/12/2026 17:30`, `Tuần 12/12/2026`, nhãn đợt lưu cũ được chuẩn hoá lại từ `createdAt`); bảng đủ chỗ ở 1280 bằng cách đưa panel trust xuống dưới 1568px (bỏ cuộn ngang, LAYOUT-01 đóng); nhãn ô "Không đọc được" → "Không rõ" để không xuống dòng; progress bar mẫu có `aria-valuetext` và `aria-label` "Mẫu chấm chéo …" khi chưa đủ điểm | Chuỗi render: `Hạn 14/12/2026 17:30 · còn 48 giờ`, `Tuần 12/12/2026`; 1280×800: `scrollWidth = clientWidth`, nút "Xem chi tiết" hiện đủ                                     |
| —         | Sắp xếp, lọc, phân trang (12/12)       | Ô "Chưa chấm" luôn lên trên, ô đã chấm xuống dưới (giữ thứ tự ưu tiên trong nhóm); lọc theo kết quả đặt trên bảng, thẳng mép phải; phân trang mặc định 20 dòng (10/20/50), nút Trước/Sau và dòng `1–20 / 36` ở chân bảng                                                                                                                                                     | Browser 1568: 20 dòng, `1–20 / 36`, filter trùng mép phải bảng; `Sau` → 16 dòng, `21–36 / 36`, `Trước` bật; lọc `Khớp` → `1–1 / 1`; test `chain-manager.test.tsx` phủ cả ba |
| —         | Cấu hình tạo đợt + đơn vị điểm (12/12) | "Tạo đợt chấm"/"Tạo đợt mới" mở dialog: số ô mỗi cửa hàng (1–24, mặc định 12) kèm preview `3 cửa hàng × X ô = Y ô · hạn 48 giờ`; badge trust khi đã có điểm đổi thành `100 điểm` thay vì `100/100` để không lẫn với số ô mẫu `n/30`                                                                                                                                          | Test: 4 ô/cửa hàng → `0/12 ô`, 12 dòng, `1–12 / 12`; chấm đủ 30 ô → badge `100 điểm`                                                                                        |
| DATA-02   | Chưa                                   | Drawer cảnh báo bị bác vẫn không có ảnh/người bác (mock không có ảnh)                                                                                                                                                                                                                                                                                                        | —                                                                                                                                                                           |
| LAYOUT-01 | Xong (cách khác)                       | Không cần sticky: dưới 1568px panel trust xuống dưới, bảng được full chiều rộng nên không còn cuộn ngang                                                                                                                                                                                                                                                                     | 1280×800: `scrollWidth = clientWidth`                                                                                                                                       |

Đã chạy: `bun run check` (0 lỗi), `vitest` (6/6 pass ở chain-manager), `bun run build`, `bun run fmt:check`; kiểm tra trực tiếp trên trình duyệt ở 1568×908 và 1280×800.

## Appendix — evidence log

**SEEN**

- `/chain/quality`, live, 1568×908 — chưa có đợt: `state-a-no-batch.png`
- `/chain/quality`, live, 1568×908 — đợt mở 0/36: `state-b-batch-open.png`
- Drawer chấm ô: `state-c-drawer.png`
- Đóng đợt sớm 0/36 → "Quá hạn": `state-d-closed-early.png`
- 1280×800, bảng tràn ngang: `state-e-1280.png`
- `?scope=ck-q1` header Q1 nhưng bảng đủ 3 cửa hàng: `state-f-scope-mismatch.png`
- Code: `chain-store.ts` (sampledItems, closeBatch, trustSnapshots), `quality-page.tsx`, `chain-shell.tsx`, `cross-check.ts`
- Contrast: `contrast.txt` (computed từ token)

**NOT SEEN**

- Hết hạn 48 giờ tự động (không chờ được)
- Tích luỹ 3+ đợt để trust có số
- Mobile/390px, zoom 200%, dữ liệu production
- Backend/persist (không tồn tại trong repo)
