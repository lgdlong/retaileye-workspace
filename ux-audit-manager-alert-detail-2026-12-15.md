# UX audit — Manager · Cảnh báo · chi tiết cảnh báo

Kiểm tra đề xuất của Long về màn chi tiết cảnh báo của Store Manager (ghép ảnh chụp + planogram, chỉnh trạng thái cảnh báo, đưa Giao việc vào cảnh báo) — đối chiếu ảnh chụp màn hình và source code ngày 2026-12-15.

## 1. Scope & evidence base

**Phạm vi:** một màn — `/manager/alerts` (Manager → Cảnh báo → panel "Chi tiết cảnh báo"), tập trung vào 3 đề xuất: lớp ảnh chụp + planogram, cụm chỉnh trạng thái cảnh báo, và luồng Giao việc từ cảnh báo. Không audit các tab khác, trang Planogram, app nhân viên hay app mobile.

**Nền tảng:** web app (desktop, mật độ dữ liệu cao).

**Người dùng:** chuyên gia nghiệp vụ — Store Manager vận hành nội bộ hằng ngày; SKU, OSA, planogram, after-photo là thuật ngữ ngành đã biết. Mật độ dày là phù hợp, không tính là lỗi.

**Mức hệ quả:** vận hành cửa hàng (kiểm kê, chấm OSA, điều phối châm hàng cho nhân viên). Không phải tiền/tài chính, y tế hay pháp lý. Tuy nhiên quyết định sai (bỏ qua cảnh báo đúng, giao nhầm kệ/việc) gây mất hàng, sai báo cáo OSA và việc bị lặp.

**Bằng chứng:**

- Ảnh chụp do người dùng cung cấp, 1568×729, trạng thái mặc định tab "Cần xử lý (8)", chọn Kệ 3 (mát) · H2·C2; bản sao ở `ux-audit-manager-alert-detail-2026-12-15-evidence/manager-alerts.png`.
- Source code repo tại commit làm việc hiện tại (working tree, có `note.txt` untracked không liên quan): `apps/web/src/features/store-manager/components/alerts-page.tsx`, `assign-task-dialog.tsx`, `dismiss-alert-dialog.tsx`, `store.ts`, `use-manager-mutations.ts`, `packages/shared/src/schemas/store-manager.ts`, `packages/shared/src/utils/alerts.ts`, `apps/web/src/mock-data/alert-resolutions.ts`, `apps/web/src/mock-data/store-manager/seed.ts`, `apps/web/tests/unit/store-manager/store-manager.test.tsx`.
- Đối chiếu màu bằng script contrast (tính từ hex token, không phải đo pixel render).

**Chưa audit được / không có bằng chứng:**

- Chưa chạy sản phẩm thật để bấm từng nút; hành vi dialog/toast và tab "Đã xử lý" suy ra từ code, không phải quan sát runtime. (Ảnh chụp chỉ cho thấy trạng thái mặc định.)
- Chưa test bàn phím / trình đọc màn hình trực tiếp.
- Chưa test viewport hẹp, zoom 200%, hay API backend thật (repo dùng mock store trong bộ nhớ).
- Chưa xem trạng thái loading/lỗi/offline (mock có `initialData` nên không bao giờ loading).

Không tuyên bố tuân thủ WCAG toàn phần; đây là đánh giá lấy mẫu.

## 2. Executive summary

**Kết luận ngắn:** trong 3 đề xuất, phần "Giao việc" đã nằm sẵn trong chi tiết cảnh báo nhưng còn lỗi dữ liệu; phần "chỉnh trạng thái" mới làm một nửa và thiếu đúng hành động Chấp nhận/Đổi loại lỗi; phần "ghép ảnh chụp + planogram" **chưa được làm thật** — khung "Ảnh chụp lúc 09:12" hiện là lưới 12 ô tạo sẵn, các ô khác luôn ghi "Đạt", và bộ chọn phiên bản Planogram chỉ đổi chữ trên nhãn.

| Đề xuất của Long                                                            | Hiện trạng                                                                                                                                                                                                   | Kết luận                                                                                                                                             |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ghép ảnh chụp + planogram làm lớp trên để manager đánh giá cảnh báo         | Không có ảnh chụp thật; panel vẽ lưới 4×3 tĩnh, mọi ô trừ ô lỗi luôn "Đạt"; bộ chọn Planogram v2/v3 không tác động dữ liệu                                                                                   | **Chưa làm** (DATA-01)                                                                                                                               |
| Có phần chấp nhận / bỏ qua / đổi cảnh báo sang trạng thái manager thấy đúng | Chỉ có "Bỏ qua" (mọi lý do đều thành trạng thái "Bỏ qua"); nút "Xác nhận" bị ẩn với toàn bộ 8 cảnh báo đang mở trong seed; không có cách đổi loại lỗi (Trống/Sắp hết/Sai SKU) hay chọn trạng thái xử lý khác | **Làm một phần** (FLOW-01, FLOW-02, FLOW-03, COPY-01)                                                                                                |
| Đưa Giao việc vào chỗ cảnh báo                                              | Nút "Giao việc" đã có trong panel chi tiết, mở dialog điền sẵn đối tượng                                                                                                                                     | **Đã có**, nhưng ghi chú bị mất khi gửi, task không liên kết ngược cảnh báo, và luồng tự tạo task cắt mất số kệ (FLOW-04, FLOW-05, FORM-01, FORM-02) |

Hệ quả lớn nhất: manager được giao một quyết định "AI có đúng không" nhưng panel đang đưa ra bằng chứng giả (lưới tĩnh ghi "Ảnh chụp", các ô khác mặc định "Đạt") nên không thể đánh giá nghiêm túc; sau khi đánh giá, không có đường ghi lại "AI đúng" hoặc "loại lỗi thực tế là X"; còn nếu giao việc thì lời hướng dẫn bị mất và task có thể mất số kệ. Phần đã tốt: hàng đợi hai tab, bộ lọc có đếm, dialog bỏ qua bắt lý do, lật lại được và bảng số liệu căn phải/tabular-nums.

## 3. Quick wins

| ID      | Việc                                                                                                              | Dimension       | Severity | Effort  |
| ------- | ----------------------------------------------------------------------------------------------------------------- | --------------- | -------- | ------- |
| FLOW-01 | Hiện nút "Xác nhận" cho mọi cảnh báo `needs_action`, không chỉ `pending_review`                                   | Core task flows | High     | S       |
| FORM-01 | Truyền `note` vào mutation/store hoặc bỏ ngay ô Ghi chú cho đến khi lưu được                                      | Forms & input   | High     | S       |
| FLOW-05 | Sửa `shelf.split(" ")[0]` trong tạo task tự động và `hasOpenTaskForCell` để không cắt thành "Kệ"                  | Core task flows | High     | S       |
| COPY-01 | Bỏ lý do mặc định "hệ thống nhận diện sai" trong dialog Bỏ qua; bắt buộc chọn                                     | Content & copy  | Medium   | S       |
| A11Y-02 | Thêm vòng focus cho nút đóng dialog (`focus:outline-none` đang không có thay thế)                                 | Accessibility   | Medium   | S       |
| DATA-01 | Trước khi có ảnh thật: đổi nhãn "Ảnh chụp lúc…" thành "Mô phỏng vị trí" và gỡ/disable bộ chọn phiên bản Planogram | Data display    | High     | S (tạm) |

## 4. Findings

### 4.1 Core task flows — 5 findings

#### FLOW-01 · Toàn bộ cảnh báo đang Mở không có nút Chấp nhận

|                |                                                                          |
| -------------- | ------------------------------------------------------------------------ |
| **Dimension**  | Core task flows (D3)                                                     |
| **Severity**   | High                                                                     |
| **Confidence** | Observed (code + screenshot; test `store-manager.test.tsx:52`)           |
| **Effort**     | S                                                                        |
| **Location**   | `apps/web/src/features/store-manager/components/alerts-page.tsx:433-455` |

**Evidence.** Nút "Xác nhận" chỉ render khi `selected.reviewStatus === "pending_review"` (`alerts-page.tsx:434`). 8 cảnh báo "Cần xử lý" trong seed (`al-1`, `al-2`, `al-3`, `al-4`, `al-6`, `al-7`, `al-10`, `al-11`) đều không có `reviewStatus` (chỉ có `resolutionStatus: "Mở"`). Test hiện tại còn khẳng định nút này không tồn tại: `expect(screen.queryByRole("button", { name: "Xác nhận" })).not.toBeInTheDocument()` (`store-manager.test.tsx:52`). Trong ảnh chụp, panel chi tiết chỉ có "Giao việc" và "Bỏ qua".

**Why it matters.** Manager mở cảnh báo, kiểm tra và kết luận AI đúng — nhưng không có nút nào để xác nhận điều đó. Họ buộc phải chọn Giao việc (không đánh dấu là đã xem/xác nhận) hoặc Bỏ qua (đánh dấu là bỏ qua, không tính đã kiểm trong OSA). Cảnh báo đúng bị mắc lại trong hàng đợi hoặc bị đóng với ý nghĩa sai.

**Recommendation.** Hiện nhóm hành động quyết định cho mọi cảnh báo thuộc `needs_action`: **"Chấp nhận cảnh báo"** (đặt `reviewStatus = confirmed`, giữ `resolutionStatus` là kết quả thực tế, không tự giao việc) và **"Giao việc"**, **"Bỏ qua"**. Chỉ ẩn "Chấp nhận" khi cảnh báo đã được xác nhận trước đó.

**Related.** FLOW-02 (nút Xác nhận hiện tại gộp cả tạo task).

#### FLOW-02 · "Xác nhận" âm thầm tạo task "Gấp" cho nhân viên đầu tiên

|                |                                                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Dimension**  | Core task flows (D3) · Content & copy (D8)                                                                                     |
| **Severity**   | High                                                                                                                           |
| **Confidence** | Observed (code); toast/visual Inferred                                                                                         |
| **Effort**     | S                                                                                                                              |
| **Location**   | `alerts-page.tsx:438-450`; `apps/web/src/features/store-manager/api/store.ts:98-119`; `mock-data/alert-resolutions.ts:136-150` |

**Evidence.** Khi bấm "Xác nhận", `storeManagerStore.confirmAlert` gọi `alertResolutionsStore.confirmAlert`; nếu cảnh báo không có after-photo đạt (`autoClosed`), store kiểm tra task đang mở rồi tự gọi `this.addTask({ target: …, employee: state.employees[0]?.name ?? "Nhân viên ca", deadline: SM_UI.defaultTaskDeadline, priority: "Gấp" })` (`store.ts:109-118`). Nhãn nút chỉ ghi "Xác nhận"; không có bước chọn nhân viên, hạn hay mức ưu tiên. Toast sau đó mới nói "Đã xác nhận & tạo task châm hàng mới" (`alerts-page.tsx:445`).

**Why it matters.** Manager xác nhận một cảnh báo là đúng nhưng vô tình giao việc gấp cho nhân viên đầu tiên trong danh sách, hạn mặc định 14:00. Nếu quán đông hoặc người đó đang nghỉ, việc bị giao sai người mà manager chỉ biết khi mở tab Giao việc. Đề xuất của Long tách "chấp nhận" khỏi "giao việc"; code đang trộn hai hành động.

**Recommendation.** Tách hai hành động: **"Chấp nhận cảnh báo"** chỉ đổi `reviewStatus` và đóng hàng đợi (theo luật nghiệp vụ); **"Giao việc"** mở dialog như hiện tại. Nếu muốn giữ một nút gộp, đổi nhãn thành **"Xác nhận & giao việc"** và mở dialog Giao việc đã điền sẵn đối tượng để manager chọn nhân viên/hạn.

#### FLOW-03 · Không có cách đổi loại lỗi hoặc trạng thái xử lý theo ý manager

|                |                                                                                                                                                     |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Core task flows (D3) · Data display (D11)                                                                                                           |
| **Severity**   | High                                                                                                                                                |
| **Confidence** | Observed (code)                                                                                                                                     |
| **Effort**     | M                                                                                                                                                   |
| **Location**   | `packages/shared/src/schemas/store-manager.ts:32-46, 47-67`; `alerts-page.tsx:433-485`; `mock-data/alert-resolutions.ts:136-177`; `store.ts:98-129` |

**Evidence.** `AlertTypeSchema` có 3 giá trị (`Trống`, `Sắp hết`, `Sai SKU`) và `AlertResolutionStatusSchema` có 6 giá trị (`Mở`, `Đã châm`, `hệ thống nhận diện sai`, `Hết kho`, `Bỏ qua`, `Lật lại`). Các mutation của manager chỉ gồm `confirmAlert` (chỉ set `confirmed`, hoặc `Đã châm` nếu after-photo đạt), `dismissAlert` (luôn set `resolutionStatus = "Bỏ qua"` và `reviewStatus = "dismissed"`), `overturnAlert` (set `"Lật lại"`). Không có mutation/UI nào sửa `alert.type`, và không có lựa chọn trạng thái nào khác ngoài Bỏ qua/Lật lại. Lý do "hệ thống nhận diện sai" trong dialog Bỏ qua chỉ được lưu vào `resolutionReason`, còn trạng thái vẫn là `"Bỏ qua"` (`dismiss-alert-dialog.tsx:50-52`; `alert-resolutions.ts:152-161`), trong khi luồng nhân viên ghi `resolutionStatus = "hệ thống nhận diện sai"` (`staff-store.ts` + `analysis-page.tsx:557`).

**Why it matters.** Manager nhìn ảnh thấy đây là "Sai SKU" nhưng AI báo "Trống", hoặc hàng thực tế đã có sẵn — không có đường sửa. Họ phải chọn Bỏ qua, nên cảnh báo bị loại khỏi OSA (không tính đã kiểm) thay vì được ghi nhận đúng loại lỗi đã sửa. Hai đường ghi "AI sai" tạo ra hai trạng thái khác nhau cho cùng một sự việc, làm báo cáo đối soát không nhất quán.

**Recommendation.** Một cụm quyết định duy nhất trong panel chi tiết: chọn **kết luận** (Đúng — chấp nhận / Sai — AI nhận diện sai / Sai — ảnh mờ / Đã xử lý) và khi cần, chọn **loại lỗi thực tế** (`Trống` / `Sắp hết` / `Sai SKU`) để cập nhật `alert.type`; map về một bộ trạng thái chuẩn duy nhất, lưu lý do kèm người/thời gian. Bắt buộc lý do khi chọn "Khác" hoặc đổi loại lỗi.

**Related.** COPY-01 (lý do mặc định trong dialog Bỏ qua).

#### FLOW-04 · Không có liên kết giữa cảnh báo và việc đã giao

|                |                                                                                                                                                     |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Core task flows (D3) · System status & feedback (D5)                                                                                                |
| **Severity**   | Medium                                                                                                                                              |
| **Confidence** | Observed (code); giao diện sau khi giao suy ra từ code                                                                                              |
| **Effort**     | M                                                                                                                                                   |
| **Location**   | `packages/shared/src/schemas/store-manager.ts:95-100`; `assign-task-dialog.tsx:85-103`; `use-manager-mutations.ts:45-58`; `alerts-page.tsx:456-464` |

**Evidence.** `TaskSchema` không có `alertId`, `shelf`, `slot` hay `note`; task chỉ lưu chuỗi `target` tự do. `useAddTaskMutation` chỉ invalidate `storeManagerKeys.tasks()` — không invalidate `alerts`. Sau khi bấm "Giao việc" và gửi dialog, cảnh báo trong bảng vẫn hiện "Xử lý: Mở", panel chi tiết không hiện nhân viên/hạn/trạng thái task, và dialog không kiểm tra task đang mở cho cùng ô. `hasOpenTaskForCell` chỉ được gọi trong `confirmAlert` (`store.ts:109`).

**Why it matters.** Manager giao việc xong, đóng dialog, nhìn lại cảnh báo vẫn thấy y như chưa làm gì. Không có dấu hiệu "đã giao cho A · hạn 14:00" nên dễ giao trùng hoặc không biết việc có đang được xử lý. Khi quay lại sau, không thể phân biệt cảnh báo đã điều phối với cảnh báo chưa ai đụng tới.

**Recommendation.** Lưu liên kết `alertId` (hoặc `shelf` + `slot` có cấu trúc) trên task; trong panel chi tiết hiện khối **"Việc đang mở"** (nhân viên, hạn, ưu tiên, trạng thái) nếu đã giao, và nút đổi thành **"Giao thêm việc"** hoặc disable kèm giải thích. Sau khi giao, cập nhật cả hàng đợi cảnh báo (badge cột Xử lý thành "Đã giao việc" hoặc hiện chip task).

#### FLOW-05 · Task tự tạo cắt mất số kệ; kiểm tra trùng task khớp nhầm kệ khác

|                |                                                                 |
| -------------- | --------------------------------------------------------------- |
| **Dimension**  | Core task flows (D3) · Data display (D11)                       |
| **Severity**   | High                                                            |
| **Confidence** | Observed (code); hệ quả trên UI suy ra từ code                  |
| **Effort**     | S                                                               |
| **Location**   | `store.ts:112-118`; `packages/shared/src/utils/alerts.ts:45-56` |

**Evidence.** `confirmAlert` lấy `const shelfCode = res.alert.shelf.split(" ")[0] ?? res.alert.shelf` rồi tạo target `${shelfCode} — ${res.alert.slot} (${res.alert.sku})`. Với shelf `"Kệ 3 (mát)"`, `shelfCode` là `"Kệ"` — target thành `"Kệ — H2·C2 (Sting 330ml)"`, mất số kệ và toàn bộ tên kệ. `hasOpenTaskForCell` cũng dùng `shelf.split(" ")[0]`, nên với shelf bất kỳ của manager đều thành `"Kệ"`; check chỉ còn `t.target.includes(slot) && t.target.includes("Kệ")`. Seed đã có `t-1` (`Kệ 3 (mát) · H2·C2`) và `t-4` (`Kệ 1 (mát) · H2·C2`), nên xác nhận cảnh báo ở Kệ 1 cũng bị coi là "đã có task H2·C2" và gắn nhầm vào task của Kệ 3.

**Why it matters.** Nhân viên nhận việc ghi "Kệ — H2·C2" không biết phải ra kệ nào. Ở chiều ngược lại, manager xác nhận một cảnh báo hợp lệ nhưng hệ thống báo "gắn vào task đang mở của ô" trong khi task đó nằm ở kệ khác — việc không bao giờ được tạo, ô đó vẫn trống. Lỗi này nằm ngay trên luồng "giao việc từ cảnh báo" mà Long đề xuất.

**Recommendation.** Không suy ra kệ từ chuỗi target. Thêm trường có cấu trúc cho task (`shelf`, `slot`, `sku` và `alertId` nếu có), hoặc tối thiểu dùng nguyên `alert.shelf` khi tạo target và so khớp `t.target.includes(alert.shelf)` + `slot`. Dùng cùng một định dạng target với dialog Giao việc (`Kệ 3 (mát) · H2·C2 — Sting 330ml`).

### 4.2 Data display — 1 finding

#### DATA-01 · Panel bằng chứng là lưới tĩnh, không phải ảnh chụp + planogram; bộ chọn phiên bản vô tác dụng

|                |                                                                                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Dimension**  | Data display (D11) · Trust & safety (D15) · Visual hierarchy (D9)                                                                                |
| **Severity**   | High                                                                                                                                             |
| **Confidence** | Observed (code + screenshot)                                                                                                                     |
| **Effort**     | M/L (L nếu phải nối ảnh chụp thật/API)                                                                                                           |
| **Location**   | `alerts-page.tsx:194-205, 322-366`; `mock-data/store-manager/seed.ts:67-284, 662-675`; `features/chain-manager/components/shelf-photo.tsx:14-15` |

**Evidence.** Ảnh chụp cho thấy khối đầu tiên của panel chi tiết ghi "Ảnh chụp lúc 09:12 · 12/03" và "Planogram v3" phía trên một lưới 4×3 các ô H1·C1…H3·C4. Trong code, đây không phải ảnh: `alerts-page.tsx:329-365` render 12 `<div>` từ vòng lặp; mọi ô không phải `slotIdx` được render cứng với chữ **"Đạt"** và màu xanh (dòng 355-363), bất kể dữ liệu thực tế hay planogram. Không có `<img>`, không import `ShelfPhoto` (component mô phỏng ảnh before nằm ở `chain-manager/components/shelf-photo.tsx` và cũng ghi rõ "dùng thay ảnh chụp khi prototype chưa có ảnh"). `AlertSchema` có `sourceCaptureId` nhưng 15 cảnh báo seed không có giá trị này. Chọn phiên bản Planogram ở dropdown (dòng 194-205) chỉ thay biến `version` được dùng duy nhất một lần ở dòng 327 (`Planogram {version}`); lưới không đọc `INITIAL_M7_GRID` hay `usePlanogramQuery`, không hiển thị SKU/min/cap của từng ô. Ngoài ra panel ghi "Số lượng hiện tại / chuẩn: 0/4" cho H2·C2 trong khi planogram seed của H2·C2 là `min: 4, cap: 6` (`seed.ts:668`).

**Why it matters.** Manager được yêu cầu đánh giá AI dựa trên "ảnh chụp" — nhưng thứ họ nhìn là sơ đồ do UI tự vẽ, và 11 ô còn lại mặc nhiên được chấm "Đạt" dù hệ thống không hề kiểm tra. Họ có thể tin rằng các ô khác đã ổn, hoặc tin rằng đang xem ảnh thật; cả hai đều dẫn tới kết luận sai. Bộ chọn "Planogram v2/v3" tạo cảm giác đã đối chiếu phiên bản nhưng thực tế không đổi gì. Đây đúng là phần Long đề xuất làm lớp trên để đánh giá cảnh báo, và hiện chưa có nền để làm.

**Recommendation.** Dựng panel bằng chứng theo dữ liệu thật: (1) vùng ảnh chụp thật (hoặc `ShelfPhoto` mô phỏng kèm nhãn **"Ảnh mô phỏng"** nếu prototype chưa có ảnh — tuyệt đối không ghi "Ảnh chụp lúc…" khi chưa có ảnh); (2) lớp planogram vẽ từ published version của đúng kệ, mỗi ô hiện SKU + số lượng hiện tại/chuẩn (`facing` đối chiếu `min/max`), ô đang cảnh báo khoanh rõ; (3) bộ chọn phiên bản chỉ tồn tại khi thực sự đổi dữ liệu — nếu không, đổi thành nhãn tĩnh hoặc gỡ. Với 12 ô, chỉ đánh dấu "Đạt" cho ô có dữ liệu chấm; ô chưa chấm ghi "Chưa chấm".

### 4.3 Input & forms — 2 findings

#### FORM-01 · Ô "Ghi chú" khi Giao việc bị bỏ khi gửi

|                |                                                                                                                                                                                                          |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dimension**  | Input & forms (D4)                                                                                                                                                                                       |
| **Severity**   | High                                                                                                                                                                                                     |
| **Confidence** | Observed (code)                                                                                                                                                                                          |
| **Effort**     | S                                                                                                                                                                                                        |
| **Location**   | `apps/web/src/features/store-manager/components/assign-task-dialog.tsx:76, 85-103, 171-184`; `use-manager-mutations.ts:45-58`; `store.ts:143-157`; `packages/shared/src/schemas/store-manager.ts:95-100` |

**Evidence.** Dialog có state `note`, textarea "Ghi chú" với placeholder "Nhập hướng dẫn châm hàng hoặc kiểm tra lại...". `handleSubmit` gọi `addTask.mutate({ target, employee: selectedEmp, deadline, priority })` — không có `note`. Kiểu input của `useAddTaskMutation`, `storeManagerStore.addTask` và `TaskSchema` đều không có trường ghi chú. Sau khi bấm "Giao", dialog đóng và toast "Đã giao việc cho …" hiện ra, không có cảnh báo nào về việc ghi chú bị bỏ.

**Why it matters.** Manager gõ hướng dẫn cụ thể ("lấy thêm 2 thùng từ kho sau, kiểm tra hạn dùng") rồi bấm Giao; họ tin nhân viên sẽ đọc được hướng dẫn đó, nhưng nó biến mất ngay lúc gửi. Nhân viên nhận task không có chỉ dẫn, manager không biết mình đã mất dữ liệu — mất thời gian làm lại hoặc làm sai.

**Recommendation.** Thêm `note` vào `TaskSchema`, `addTask`, `useAddTaskMutation` và input dialog; hiển thị ghi chú trong danh sách việc của manager và màn việc của nhân viên. Nếu chưa muốn đổi schema ngay, **tạm ẩn ô Ghi chú** thay vì để nó nhận chữ rồi bỏ.

#### FORM-02 · Hạn hoàn thành là ô text tự do, không kiểm định dạng

|                |                                                      |
| -------------- | ---------------------------------------------------- |
| **Dimension**  | Input & forms (D4)                                   |
| **Severity**   | Medium                                               |
| **Confidence** | Observed (code)                                      |
| **Effort**     | S/M                                                  |
| **Location**   | `assign-task-dialog.tsx:74, 141-153`; `store.ts:150` |

**Evidence.** Trường "Hạn hoàn thành" là `<Input type="text">` với giá trị mặc định `"12/03 14:00"`; không có placeholder định dạng, không validation, không picker; store chỉ trim rồi lưu nguyên chuỗi (`deadline: input.deadline.trim() || SM_UI.defaultTaskDeadline`).

**Why it matters.** Manager gõ "chiều nay", "14h", hoặc xoá nhầm sẽ tạo task có hạn không đọc được/không sắp xếp được với các task khác. Vì hạn là thông tin nhân viên dùng để ưu tiên việc trong ca, dữ liệu rác ở đây khiến việc bị trễ mà không ai phát hiện.

**Recommendation.** Dùng control chọn ngày/giờ (hoặc `datetime-local` với hiển thị `dd/mm HH:mm`) và validate trước khi gửi; nếu chỉ có vài mốc trong ca, dùng Select các mốc (11:30, 14:00, 16:30, cuối ca). Ghi rõ định dạng cạnh nhãn.

### 4.4 Content & microcopy — 1 finding

#### COPY-01 · Dialog Bỏ qua chọn sẵn lý do "hệ thống nhận diện sai"

|                |                                                                                            |
| -------------- | ------------------------------------------------------------------------------------------ |
| **Dimension**  | Content & copy (D8) · Error prevention & recovery (D6)                                     |
| **Severity**   | Medium                                                                                     |
| **Confidence** | Observed (code)                                                                            |
| **Effort**     | S                                                                                          |
| **Location**   | `apps/web/src/features/store-manager/components/dismiss-alert-dialog.tsx:16-21, 31, 42-60` |

**Evidence.** `useState<string>("hệ thống nhận diện sai")` chọn sẵn radio đầu tiên; nút "Xác nhận bỏ qua" gửi được ngay mà không bắt manager chọn lý do hay nhập ghi chú (chỉ chặn khi chọn "Khác" và ghi chú trống). Mọi lựa chọn đều ghi cùng một `resolutionStatus = "Bỏ qua"`, khác nhau chỉ ở chuỗi `resolutionReason` (`"hệ thống nhận diện sai"`, `"Hàng đã có sẵn: …"`, `"Ảnh mờ: …"`). Ngoài ra giá trị/label lệch casing: value `"hệ thống nhận diện sai"` viết thường, các nhãn khác viết hoa đầu câu.

**Why it matters.** Manager mở dialog rồi bấm xác nhận cho nhanh — hệ thống ghi nhận AI nhận diện sai dù thực tế có thể chỉ là hàng đã có sẵn hoặc ảnh mờ. Dữ liệu lý do dùng để đánh giá chất lượng AI và đối soát sẽ bị bẩn ngay từ thao tác mặc định; manager cũng không có cơ hội dừng lại để xác nhận mình đang bỏ qua cảnh báo nào (dòng mô tả có tên cảnh báo, nhưng thao tác thì không cần đọc).

**Recommendation.** Không chọn sẵn lý do nào; nút "Xác nhận bỏ qua" disabled kèm chữ giải thích khi chưa chọn ("Chọn lý do bỏ qua để tiếp tục") hoặc validate on submit. Chuẩn hoá nhãn: **"AI nhận diện sai"**, **"Hàng đã có sẵn trên kệ"**, **"Ảnh mờ / thiếu sáng"**, **"Khác"**; lưu cùng một mã lý do chuẩn và hiển thị đúng nhãn ở cột Xử lý/chi tiết (xem FLOW-03).

### 4.5 Visual hierarchy & layout — 1 finding

#### VIS-01 · Cụm hành động nằm cuối panel cuộn, dễ trôi khỏi màn hình

|                |                                                                 |
| -------------- | --------------------------------------------------------------- |
| **Dimension**  | Visual hierarchy & layout (D9)                                  |
| **Severity**   | Medium                                                          |
| **Confidence** | Observed (code + screenshot); tràn ở cảnh báo đã xử lý Inferred |
| **Effort**     | S                                                               |
| **Location**   | `alerts-page.tsx:309-311, 433-485`                              |

**Evidence.** `<aside>` có `max-h-[calc(100vh-150px)] overflow-y-auto p-5`; cụm nút "Xác nhận / Giao việc / Bỏ qua / Lật lại" là phần tử cuối cùng trong luồng nội dung, sau khối ảnh, 5-7 dòng thông tin, thanh độ tin cậy. Trong ảnh chụp 729px, cụm nút nằm sát mép dưới panel. Tab "Đã xử lý" bổ sung thêm các dòng "Người xử lý", "Lý do", banner cảnh báo `!countsAsChecked` (dòng 383-404) nữa, nên với panel cao cố định, cụm nút chắc chắn nằm dưới vùng nhìn thấy.

**Why it matters.** Trên màn hình thấp (laptop 1366×768 có taskbar/address bar, cửa sổ chia đôi), manager phải cuộn bên trong panel mới thấy nút quyết định; người dùng mới dễ tưởng panel chỉ để xem và bỏ qua thao tác. Đây cũng là lý do nút Chấp nhận/đổi trạng thái khó được tìm thấy khi bổ sung.

**Recommendation.** Ghim cụm hành động ở đáy panel (`sticky bottom-0` với nền card và viền trên) hoặc đưa nó lên ngay dưới tiêu đề cảnh báo (trên khối bằng chứng) để manager thấy quyết định trước khi cuộn đọc. Đặt nút chính "Chấp nhận cảnh báo" lên đầu, "Bỏ qua" tách nhóm hoặc dùng menu phụ có xác nhận.

### 4.6 Accessibility — 2 findings

#### A11Y-01 · Hàng bảng dùng `role="button"` trên `<tr>`, trạng thái chọn chỉ là màu nền, không được công bố

|                |                                                      |
| -------------- | ---------------------------------------------------- |
| **Dimension**  | Accessibility (D12) · Semantics (2.4.7/4.1.2)        |
| **Severity**   | Medium                                               |
| **Confidence** | Observed (code); hành vi trình đọc màn hình Inferred |
| **Effort**     | S/M                                                  |
| **Location**   | `alerts-page.tsx:263-273`                            |

**Evidence.** Mỗi dòng cảnh báo là `<tr tabIndex={0} role="button" onClick=… onKeyDown=…>`. Gán `role="button"` lên `<tr>` xoá ngữ nghĩa hàng/cột của bảng; trình đọc màn hình đọc cả dòng như một nút gộp, mất quan hệ với tiêu đề cột (Vị trí/SKU/Loại lỗi/Tin cậy/Xử lý). Dòng đang chọn chỉ thể hiện bằng `bg-primary/10`, không có `aria-selected`/`aria-current`, và khi chọn dòng khác thì panel chi tiết đổi nội dung không có thông báo (live region) hay chuyển focus.

**Why it matters.** Người dùng bàn phím/trình đọc màn hình không biết dòng nào đang được chọn và mất ngữ cảnh cột khi nghe từng hàng — trong khi đây đúng là màn dùng để so sánh vị trí, loại lỗi và độ tin cậy. Việc Enter chọn dòng cũng không báo cho họ biết chi tiết đã đổi.

**Recommendation.** Giữ `<tr>` là dòng bảng; đặt một nút/link thực trong ô đầu ("Kệ 3 (mát) · H2·C2") hoặc dùng pattern grid với `role="row"`/`aria-selected`; đánh dấu dòng chọn bằng cả viền/icon bên cạnh nền màu. Khi đổi `selected`, đặt focus vào tiêu đề panel chi tiết hoặc dùng `aria-live="polite"` thông báo "Đang xem cảnh báo Kệ 3 H2·C2". Giữ `Enter`/`Space` hoạt động.

#### A11Y-02 · Nút đóng dialog xoá focus outline không có thay thế

|                |                                                |
| -------------- | ---------------------------------------------- |
| **Dimension**  | Accessibility (D12) · Focus visible (2.4.7)    |
| **Severity**   | Medium                                         |
| **Confidence** | Observed (code); hiển thị thực tế Inferred     |
| **Effort**     | S                                              |
| **Location**   | `apps/web/src/components/ui/dialog.tsx:94-100` |

**Evidence.** `DialogPrimitive.Close` có class `focus:outline-none` và không có `focus-visible:ring-*` (các `Button` khác có `focus-visible:ring-2 focus-visible:ring-ring` ở `button.tsx:7`). Nút này xuất hiện trong cả dialog Bỏ qua cảnh báo và Giao việc mở từ panel chi tiết.

**Why it matters.** Người dùng bàn phím tab tới nút X trong dialog không thấy mình đang ở đâu, dễ bấm nhầm hoặc tưởng dialog bị kẹt.

**Recommendation.** Thay `focus:outline-none` bằng `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`; thêm `aria-label="Đóng"` đã có sẵn.

### 4.7 Dimensions checked with no findings

- **Navigation & IA:** panel chi tiết cùng màn với hàng đợi là đúng; nút "Giao việc" trong cảnh báo đã tồn tại, không cần thêm mục điều hướng mới. Lưu ý: nếu bỏ tab "Giao việc" khỏi sidebar, mất danh sách việc toàn cục — xem §7.
- **Design system consistency:** `#94989B` là token `--text-muted` có chủ đích trong `DESIGN.md`; font weight/heading/badge dùng đúng quy ước (th `font-bold`, body `font-normal`, nút/badge `font-medium`). Không thấy drift cần báo.
- **Error prevention & recovery:** Bỏ qua có dialog xác nhận kèm tên cảnh báo, có thể lật lại (`Lật lại` bắt buộc lý do); không phải hành động không thể hoàn tác. (Ngoài COPY-01.)
- **Trust & dark patterns:** không thấy dark pattern; vấn đề "ảnh chụp" giả đã gộp vào DATA-01 vì bản chất là thiếu dữ liệu bằng chứng, không phải dark pattern.
- **Responsive:** không có bằng chứng viewport hẹp; chưa đánh giá.
- **Perceived performance:** mock store trả `initialData` đồng bộ, không có trạng thái chờ để đánh giá.

## 5. Prioritized backlog

| #   | ID      | Việc cần làm                                                                                                                                   | Severity | Effort | Vì sao xếp ở đây                                                                          |
| --- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------ | ----------------------------------------------------------------------------------------- |
| 1   | DATA-01 | Dựng bằng chứng thật: ảnh chụp (hoặc nhãn "mô phỏng") + lớp planogram theo đúng kệ/phiên bản, hiển thị SKU và số lượng; bỏ bộ chọn vô tác dụng | High     | M/L    | Manager đang ra quyết định dựa trên lưới tự bịa; sửa xong mới có thể đánh giá status đúng |
| 2   | FLOW-03 | Cụm quyết định: Chấp nhận / AI sai / Ảnh mờ / Đổi loại lỗi; một bộ trạng thái chuẩn lưu lý do + người + giờ                                    | High     | M      | Đúng lõi đề xuất của Long; không có thì manager chỉ có Bỏ qua                             |
| 3   | FLOW-01 | Hiện "Chấp nhận cảnh báo" cho mọi cảnh báo Cần xử lý                                                                                           | High     | S      | Quick win, chặn 8/8 cảnh báo seed khỏi được chấp nhận                                     |
| 4   | FLOW-02 | Tách Chấp nhận khỏi tự tạo task; không tự giao cho `employees[0]`                                                                              | High     | S/M    | Tránh giao việc gấp sai người khi chỉ muốn xác nhận                                       |
| 5   | FORM-01 | Lưu `note` vào task (schema + mutation + store + hiển thị) hoặc tạm ẩn ô Ghi chú                                                               | High     | S/M    | Mất dữ liệu người dùng nhập mà vẫn báo thành công                                         |
| 6   | FLOW-05 | Sửa cắt tên kệ `split(" ")[0]` và kiểm tra trùng task theo shelf+slot                                                                          | High     | S      | Task mất số kệ / gắn nhầm kệ khác trên luồng tự tạo task                                  |
| 7   | COPY-01 | Bỏ lý do mặc định; bắt buộc chọn lý do; chuẩn hoá nhãn lý do                                                                                   | Medium   | S      | Ngăn dữ liệu đối soát bị gán sai "AI nhận diện sai"                                       |
| 8   | FORM-02 | Hạn hoàn thành dùng picker/select + validate                                                                                                   | Medium   | S/M    | Tránh hạn rác làm nhân viên ưu tiên sai                                                   |
| 9   | FLOW-04 | Liên kết task–cảnh báo (`alertId` hoặc shelf+slot) và hiện việc đang mở trong panel + cột Xử lý                                                | Medium   | M      | Manager không biết đã giao hay chưa; dễ giao trùng                                        |
| 10  | A11Y-01 | Bỏ `role="button"` trên `<tr>`; trạng thái chọn có kênh thứ hai; thông báo đổi chi tiết                                                        | Medium   | S/M    | Mất ngữ nghĩa bảng và trạng thái chọn cho trình đọc màn hình                              |
| 11  | VIS-01  | Ghim cụm hành động ở đáy/đầu panel                                                                                                             | Medium   | S      | Nút quyết định bị cuộn khuất trên màn hình thấp/tab Đã xử lý                              |
| 12  | A11Y-02 | Thêm focus-visible ring cho nút đóng dialog                                                                                                    | Medium   | S      | Quick win accessibility                                                                   |

Điều chỉnh so với công thức severity × frequency ÷ effort: DATA-01 và FLOW-03 được đẩy lên đầu vì chúng là hai đề xuất trung tâm của Long và chặn cách manager đánh giá cảnh báo; các quick win S khác (FLOW-01, FORM-01, FLOW-05, COPY-01, A11Y-02) có thể ship trước trong cùng đợt mà không chờ DATA-01.

## 6. What's working, and what I left alone

**What's working.**

- Nút **"Giao việc"** đã nằm trong panel chi tiết cảnh báo và mở `AssignTaskDialog` với đối tượng điền sẵn (`Kệ 3 (mát) · H2·C2 — Sting 330ml`), đúng định dạng target với seed; phần "đưa Giao việc vào cảnh báo" của Long thực tế đã có sẵn. Dialog hiển thị số việc đang mở của từng nhân viên (`(Ca sáng · 2 việc đang mở)`) — chi tiết hữu ích để cân tải.
- Luồng **Bỏ qua** có dialog riêng nêu rõ cảnh báo nào và lý do; cảnh báo không bị xoá, chuyển sang tab "Đã xử lý"; **"Lật lại"** yêu cầu lý do và đưa ô về "Cần xử lý" / không tính đã kiểm. Có thể sửa sai.
- Hàng đợi hai tab có đếm, filter pill có đếm, tìm kiếm qua URL (`?q=`), có empty state "Không có cảnh báo nào phù hợp bộ lọc hiện tại.", tab Đã xử lý mặc định lọc "Cần xem lại" — đúng trọng tâm đối soát.
- Bảng dùng `tabular-nums`, cột Tin cậy căn phải; màu chữ phụ `#94989B` trên card `#293042` đo bằng script cho 4.53:1 (đạt AA sát ngưỡng); dialog dùng Radix nên có focus trap và trả focus về nút mở.

**What I left alone, and why.**

- **Không đề xuất xoá tab "Giao việc" khỏi sidebar.** Đề xuất của Long nói "cái tab giao việc có thể để vào chỗ cảnh báo đó luôn"; nút giao việc đã ở trong cảnh báo, còn tab sidebar là nơi duy nhất xem toàn bộ việc đang mở và trạng thái theo dõi. Xoá tab sẽ mất bức tranh điều phối chung; nên giữ tab làm danh sách, còn tạo việc từ cảnh báo là đường tắt.
- **Mật độ chữ nhỏ 11–13.2px và layout tối** — đúng `DESIGN.md` cho dashboard vận hành chuyên gia, không phải lỗi dễ đọc cho đối tượng này.
- **Định dạng ngày `12/03` không có năm** — nhất quán trong toàn bộ prototype một ngày làm việc, một cửa hàng; chưa gây nhầm trong bối cảnh hiện tại. Chỉ cần xem lại khi dữ liệu kéo dài nhiều năm.
- **Thanh độ tin cậy không có `role="progressbar"`** — giá trị phần trăm được in bằng chữ ngay cạnh ("72%") nên trình đọc màn hình vẫn có số; không tách thành finding để tránh nhiễu.
- **Thời gian chờ/loading** — mock trả đồng bộ, không có trạng thái để đánh giá; không bịa finding.

## 7. Open questions

- **Trạng thái chuẩn mà manager được phép đặt là gì?** `AlertResolutionStatusSchema` đang trộn kết quả xử lý (`Đã châm`, `Hết kho`, `Bỏ qua`, `Lật lại`) với kết luận về AI (`hệ thống nhận diện sai`), còn `AlertTypeSchema` là loại lỗi. Cần chốt: manager sửa `type`, sửa `resolutionStatus`, hay cả hai, và giá trị nào thì tính vào OSA / bị gắn cờ "Cần xem lại" (`isAuditAttentionAlert`)?
- **"Chấp nhận cảnh báo" có nên tạo task châm hàng không?** Nếu nghiệp vụ muốn một cú bấm vừa xác nhận vừa giao việc thì đổi nhãn và mở dialog; nếu không thì phải tách như FLOW-02. Câu trả lời quyết định schema task có cần `alertId` hay không.
- **Có ảnh chụp thật và lịch sử planogram v2/v3 trong backend/mock chưa?** Alerts chỉ có `sourceCaptureId` (seed để trống); `ShelfPhoto` hiện là ảnh mô phỏng. Nếu buổi demo chỉ có mock, cần thống nhất nhãn "Mô phỏng" thay vì "Ảnh chụp".
- **Có giữ tab "Giao việc" ở sidebar không?** Nếu giữ, cần thống nhất vai trò: tab = danh sách theo dõi việc, cảnh báo = điểm tạo việc. Nếu bỏ, phải có nơi khác xem toàn bộ việc và trạng thái hoàn thành.
- **Hypothesis (chưa kiểm chứng):** Trên tab "Đã xử lý" hoặc viewport 1366×768, cụm nút hành động có thực sự nằm ngoài vùng nhìn thấy ban đầu không? Cần chạy app và đo vị trí cuộn để xác nhận (ảnh chụp hiện tại chỉ chứng minh nút nằm sát đáy ở trạng thái Cần xử lý).
- **Hypothesis (chưa kiểm chứng):** Trình đọc màn hình thực tế có đọc nổi nội dung panel sau khi chọn dòng bằng Enter không? Cần một lượt test screen reader.

## Appendix — evidence log

```
SEEN
  Manager → Cảnh báo, ảnh chụp 1568×729, tab Cần xử lý (8), chọn Kệ 3 (mát) H2·C2   2026-12-15
  alerts-page.tsx toàn bộ (57-550)
  assign-task-dialog.tsx toàn bộ (38-197)
  dismiss-alert-dialog.tsx toàn bộ (29-118)
  store.ts (alert/task/planogram methods, 96-185)
  use-manager-mutations.ts toàn bộ
  use-manager-queries.ts phần alerts/tasks/employees/planogram
  packages/shared/src/schemas/store-manager.ts (32-131)
  packages/shared/src/utils/alerts.ts toàn bộ
  mock-data/alert-resolutions.ts toàn bộ
  mock-data/store-manager/seed.ts INITIAL_ALERTS + INITIAL_TASKS + INITIAL_M7_GRID + ui.ts
  features/chain-manager/components/shelf-photo.tsx toàn bộ
  components/ui/dialog.tsx + button.tsx focus styles
  tests/unit/store-manager/store-manager.test.tsx (1-140)
  Contrast script: #94989B/#293042 = 4.53:1; #A9ACB3/#293042 = 5.79:1; #3F80EA/#293042 = 3.44:1 (computed, token hex)

NOT SEEN
  App chạy thật — chưa bấm nút/dialog, chưa quan sát toast hay chuyển tab
  Tab "Đã xử lý" và trạng thái Lật lại/lý do trên UI thật
  Viewport hẹp / mobile / zoom 200% / prefers-reduced-motion
  Keyboard-only và screen reader thực tế
  Backend thật, trạng thái loading/error/offline (mock initialData đồng bộ)
  Các tab khác (Tổng quan, Phân tích kệ, Planogram, Giao việc, Ca & tuần thủ) và app staff/mobile
```
