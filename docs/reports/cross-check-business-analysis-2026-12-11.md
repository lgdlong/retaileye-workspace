# Chấm chéo (cross-check) — tổng hợp bàn luận 2026-12-11

Trạng thái: team đã chốt hướng làm prototype sau chat 16:54–17:04 ngày 11/12: Chain Manager tự
chấm trên màn Quality, xem ảnh, kết quả AI và tên cửa hàng, gán Khớp/Lệch; nguyên tắc điểm theo
phân loại trách nhiệm ở mục 9 được Khang duyệt ("làm prototype như vậy cũng oke"). Hướng giao Store
Manager cửa hàng khác để sau, kèm chấm mù, ẩn danh và quyền xem theo đợt. Vài con số vẫn chưa chốt:
trọng số điểm, ngưỡng mẫu, kỳ và hạn chấm, cơ chế cho phase sau.

Về thẩm quyền nguồn: `docs/dky2.docx` là bản mô tả đồ án gốc, tức đề bài do giảng viên cấp cho
nhóm. Toàn bộ tệp markdown khác, kể cả tài liệu này, là bản nhóm tự viết thêm trong quá trình
thiết kế và code, không được phê duyệt làm yêu cầu chính thức. Khi mâu thuẫn thì `dky2.docx`
đúng. Trong báo cáo này, phần register nói gì (mục 1), phần team giải thích (mục 2) và phần đề
xuất của báo cáo (các mục còn lại) được tách riêng, không trộn lẫn.

## 1. Register (`docs/dky2.docx`) nói gì

Register ở đây luôn là `docs/dky2.docx`, bản mô tả đồ án gốc do giảng viên cấp, không phải tài
liệu nhóm tự viết.

Nguồn: `docs/dky2.docx`, đọc trực tiếp từ `word/document.xml`. Vị trí trích dẫn ghi theo mục,
tiêu đề vai và câu dẫn, không theo số dòng, vì số dòng phụ thuộc công cụ trích xuất. Nếu câu
chữ trong register khác bản chép ở đây thì register là chuẩn.

### 1.1. Chấm chéo, điểm tin cậy và quyền xem ảnh

- Chain Manager (mục `c. Functional requirements`, tiêu đề `Chain Manager (headquarters)`):
  "pick a few photos at random each period for a manual cross-check against the shelf by a staff
  member of another store of the chain or a headquarters person (the difference feeds a trust
  score of the store), and review each store's alert-dismissal rate together with the photos and
  the reasons for dismissal."

  Câu này nêu hai người nhận: nhân viên của một cửa hàng khác trong chuỗi, hoặc một người ở trụ sở
  chính (`a headquarters person`). Việc Chain Manager tự chấm là một diễn giải của đường thứ hai (CM
  là người trụ sở), không phải register nêu thành mục riêng; lời giải thích của team ở mục 2 mô tả
  rõ cách "tự chấm mù" này. Câu cũng nói rõ độ lệch chấm chéo đi vào điểm tin cậy của cửa hàng, và
  yêu cầu xem tỷ lệ bác cảnh báo **kèm theo ảnh và lý do bác**, không xem mỗi con số.

- Dashboard (mục `b. Proposed solutions`, đoạn mở đầu bằng `Dashboards: per store`), nguyên văn:
  "the on-shelf availability rate per store (share of planogram cells found stocked with the
  right product in the audit rounds of a period; cells of a missed audit round, cells that cannot
  be read in the photo and cells whose alert was dismissed by the store manager count as not
  checked, never as stocked, and the rate is always shown together with a separate data-coverage
  figure (rounds photographed, cells readable, alerts dismissed) and the number of missed rounds,
  never merged into one score, so that a store is not penalized for honestly reporting unreadable
  cells)".

  Lệnh cấm ở câu này áp dụng cho chỉ số OSA: không gộp OSA với độ phủ và ca bỏ sót thành một điểm
  duy nhất, để cửa hàng khai trung thực ô không đọc được không bị phạt.

- Yêu cầu phi chức năng về phân quyền (mục `c. Functional requirements`, tiêu đề
  `Non-functional requirements`): "Role-based access with JWT; staff and managers see only their
  own store, the chain manager sees all stores."

- Out of scope (mục `4. Other comments`): "independent audits by a person from outside the store:
  spot audits are still photographed by the store's own staff, so the audit controls, including
  the random cross-check of photos by an outside person, make gaming harder and easier to detect
  but cannot prove that it did not happen."

  Đọc chính xác: thứ bị loại là kiểm tra thực địa tại cửa hàng bởi người ngoài. Chính câu này liệt
  kê "random cross-check of photos by an outside person" là một audit control **trong phạm vi**.
  Register không cấm chấm chéo ảnh bởi người ngoài cửa hàng; nó chỉ nói hình thức này không chứng
  minh được cửa hàng không bày hàng giả chỉ để chụp rồi cất đi.

- Task Package 4 liệt kê "chain-manager spot audits and random photo cross-check" là hạng mục
  phải làm.

### 1.2. Vòng đời task và after-photo

Register mô tả nhất quán ở ba chỗ (tóm tắt dự án, luồng alerts/tasks, use case của staff) và lặp
lại ở tiêu chí MVP: ảnh chụp sau khi châm hàng ("after-photo") phải qua được cùng một phép kiểm
tra thì task mới đóng.

- "turns each problem into a located restocking or rearrangement task that closes only when an
  after-photo passes the same check."
- "each confirmed alert becomes a restocking or rearrangement task for a staff member; the task
  closes only when the after-photo passes analysis; if the item is also out of stock in the
  backroom, the task is escalated to the store manager."
- "Receive restocking or rearrangement tasks and mark a task done with an after-photo; the task
  closes only when the after-photo passes analysis."

Tức là việc kiểm tra nhân viên châm hàng đúng hay sai đã có bước after-photo riêng. Chấm chéo là
một lớp hậu kiểm dữ liệu khác, không phải bước kiểm tra lại thao tác châm hàng.

### 1.3. Register không quy định

- Số ảnh mỗi kỳ, độ dài kỳ, hạn chót chấm, có trả công hay không, tự nguyện hay bắt buộc.
- Công thức và trọng số của Store Trust Score; register chỉ nói "the difference feeds a trust
  score of the store".
- Chuyện gì xảy ra với cảnh báo đã bác khi chấm chéo phát hiện lệch: mở lại, tạo việc, hay chỉ ghi
  nhận.
- Ẩn danh cửa hàng, chấm một chiều hay hai chiều, ảnh đối chứng, cơ chế quyền xem ảnh theo đợt.
- Câu "against the shelf" để mở: kết hợp với câu "random cross-check of photos by an outside
  person" trong mục Out of scope, cách đọc hợp lý là đối chiếu ảnh chụp với dữ liệu kệ/planogram
  trên ảnh, không phải đến tận nơi xem kệ thật, vì kiểm tra thực địa bởi người ngoài đã bị loại.

## 2. Team giải thích nghiệp vụ (chat 11/12/2026 — không phải register)

Nguồn: trao đổi trong team ngày 11/12/2026 giữa Phùng Lưu Hoàng Long và Khang Bui. Đây là giải
thích ý đồ nghiệp vụ của team, không phải chữ trong register. Với những chỗ register còn mở, cách
hiểu này là cách team chốt; nếu hội đồng diễn giải register khác, register vẫn là chuẩn.

Câu hỏi của Long: chấm chéo là giao cho staff xem "máy đọc ảnh đúng hay sai", không phải xem nhân
viên châm hàng đúng hay sai?

Trả lời của Khang:

- Vế "không phải chấm nhân viên châm hàng đúng hay sai" là đúng, vì việc đó đã có bước chụp
  after-photo.
- Vế "chỉ là chấm máy đọc ảnh đúng hay sai" thì chưa đủ. Mục đích chính là kiểm tra độ trung thực
  của kết quả mà cửa hàng báo cáo lên tổng công ty; nên độ lệch mới dùng để tính Store Trust Score
  của cửa hàng. Nếu chỉ là lỗi của AI thì không ai đi trừ điểm cửa hàng cả.
- Ba đường giao: Chain Manager giao ảnh cho nhân viên cửa hàng khác, hoặc cho người ở tổng công
  ty, hoặc tự chấm mù lại.
- Hai thứ cần soi, theo thứ tự ưu tiên:
  1. **Chính — gian lận và đối phó của cửa hàng.** Nhân viên chụp lách luật qua mặt AI: chụp lại
     từ màn hình hoặc ảnh in; cố ý đặt sản phẩm có bao bì gần giống vào ô trống; chụp mờ/nghiêng
     hoặc dùng tay che đúng ô hết hàng. Hoặc Store Manager cố tình bấm Dismiss bừa bãi để làm đẹp
     chỉ số.
  2. **Phụ — lỗi AI tự tin sai.** Những ca AI tự tin chấm đủ hàng nhưng mắt người nhìn vào ảnh thấy
     rõ bị thiếu hoặc sai sản phẩm.

Hệ quả nghiệp vụ từ giải thích này:

- Trust Score chỉ chịu tác động từ lỗi thuộc về cửa hàng đã được xác nhận qua chấm chéo (gian lận
  chụp ảnh, che đậy, bao bì giả, dismiss bừa). Lỗi AI thuần trên một bức ảnh thật không trừ điểm
  cửa hàng; nó là dữ liệu cải thiện model.
- Dismiss có hai mặt. Dismiss bừa là một vector gian lận cần soi; nhưng dismiss đúng (AI nhận sai,
  ảnh mờ thật) là hành vi trung thực và được register bảo vệ ở đoạn Dashboard.
- "Chấm mù" có hai nghĩa mà team sau này tách rõ (mục 2.1): giấu kết luận AI để chống hiệu ứng neo,
  khác với ẩn danh tên cửa hàng/kệ để chống nể nang. Phạm vi áp dụng cho từng vai và từng loại mẫu
  được chốt trong chat 16:54–17:04.

### 2.1. Chốt prototype sau chat 16:54–17:04

Long gửi đề xuất hoàn chỉnh và Khang duyệt hướng làm prototype ("làm prototype như vậy cũng oke").
Nội dung chốt:

- Bản demo làm Chain Manager tự chấm. Mỗi kỳ Chain Manager tạo một đợt lấy mẫu ảnh ngẫu nhiên, ưu
  tiên ảnh đã bị dismiss và ảnh AI chấm không chắc; xem từng ảnh và gán Khớp hoặc Lệch cho mỗi ô.
- Hướng giao Store Manager cửa hàng khác để sau. Điều kiện nêu trong đề xuất: người chấm không thấy
  kết luận AI trước, tự đánh giá xong mới thấy aiState và lý do dismiss nếu có; ẩn tên cửa hàng, mã
  cửa hàng, tên kệ, mã kệ; chỉ xem ảnh trong đợt được giao và mất quyền khi đợt đóng; hai cửa hàng
  không chấm chéo lại nhau trong cùng một kỳ.
- Nguyên tắc điểm được duyệt ở mức nghiệp vụ: AI phân tích sai trên ảnh thật thì cửa hàng không bị
  trừ điểm, lỗi đó chỉ được ghi lại để cải thiện model; chỉ trừ Trust Score khi người chấm xem ảnh và
  xác nhận lỗi thuộc về cửa hàng (gian lận chụp lại màn hình, che hàng, dùng bao bì giả hoặc dismiss
  bừa), căn cứ là ảnh chụp và kết luận chấm lưu trong đợt; dismiss đúng hoặc ảnh mờ thật thì không
  trừ.

Điểm Khang hỏi và Long trả lời, dễ hiểu nhầm với câu "tự chấm mù lại" của Khang ở mục 2:

- Ẩn danh cửa hàng/kệ là chống nể nang giữa các cửa hàng ngang cấp. Chain Manager là người trụ sở,
  theo NFR (mục 1.1) được xem mọi cửa hàng, nên phase Chain Manager không cần ẩn danh.
- Giấu kết luận AI trước khi chấm là chống hiệu ứng neo, tách biệt với ẩn danh. Với phase Chain
  Manager, team chấp nhận cho xem thẳng aiState và tên cửa hàng. Lý do Long nêu: Chain Manager không
  có thiên vị, xem thẳng tiện theo dõi cửa hàng nào thường hay sai; "chain chấm mù luôn cũng được",
  tức là giấu aiState với Chain Manager là tùy chọn, không phải yêu cầu.
- Quy tắc chấm mù bắt buộc trong đề xuất chỉ áp cho hướng Store Manager cửa hàng khác (phase sau).
  Với mẫu lấy từ cảnh báo đã dismiss, lý do dismiss và aiState vẫn phải hiện để kiểm tra bác đúng hay
  bừa; điều này không phụ thuộc vào vai.

Đề xuất chống neo của báo cáo (mục 4 và 11) về chấm mù hai bước cho cả ảnh ngẫu nhiên do Chain
Manager chấm vẫn đứng về chất lượng dữ liệu, nhưng team đã cân nhắc và không chọn cho prototype;
không trình bày như yêu cầu đã chốt.

## 3. Tài liệu nhóm tự viết (không phải đề bài gốc)

Chỉ `docs/dky2.docx` là bản mô tả đồ án gốc. Phần dưới đây là tài liệu nhóm tự soạn trong quá
trình thiết kế và code, không có giá trị ràng buộc, và có chỗ tự đặt yêu cầu mà register không
hề có. Khi mâu thuẫn thì register đúng, tài liệu tự viết sai.

`docs/UseCase-Flow-Entity.md` (nhóm tự soạn)

- Thực thể `CrossCheck`: trạng thái `pending → scored`, quan hệ `Capture 1—N CrossCheck`,
  `User 1—N CrossCheck`. Tức là đã có khái niệm "một ảnh bị chấm nhiều lần" và "người chấm".
- `Store Trust Score` ghép từ ba thành phần: tỉ lệ chấm chéo khớp, tỉ lệ bác cảnh báo, tỉ lệ ca bỏ lỡ.

`docs/ux/UX-Chain-Manager.md` (nhóm tự soạn, màn C5 nửa dưới)

- `RandomPhotoPicker`: chọn ảnh chưa từng chấm, ưu tiên ảnh đã bị bác.
- `CellVerdictRow`: mỗi ô hiện SKU, kết quả AI, cặp nút Đúng/Sai, bắt buộc chọn trước khi gửi.
- `ProgressCounter`: `7/40 ô`.
- `MinSampleNote` và luật quy tắc: cần ≥ 30 ô chấm mới tính Trust Score, chưa đủ thì hiện `—`.
- Quy tắc chấm: mỗi ảnh chỉ chấm một lần cho mỗi người.

Hai lưu ý về con số 30 ô. Thứ nhất, UX doc chỉ ghi "Cần ≥ 30 ô chấm", không có chữ "mỗi tuần";
suy luận "30 ô/tuần, 90 ô cho ba cửa hàng" trong báo cáo của agent phân tích là không đúng văn
bản. Thứ hai, UX doc không nói rõ 30 là cho mỗi cửa hàng hay tổng cả chuỗi. Nếu hiểu là ngưỡng
cộng dồn trên cửa sổ nhiều kỳ, với quy mô lấy mẫu 12–20 ô/cửa hàng/một đợt thì một đợt của cả ba
cửa hàng đã có thể vượt 30. Lý do "quá nặng cho demo" vì thế yếu hơn so với cách trình bày trước.
Vấn đề thật của demo là dữ liệu mẫu hiện chỉ có 9 ảnh chấm chéo và luồng tạo đợt là bấm tay, nên
ngay trong một cảnh trình diễn có thể không gom đủ 30 ô; hạ xuống 10 hoặc cho phép cấu hình là lựa
chọn demo, không phải sửa một yêu cầu hàng tuần mà register chưa từng đặt.

`docs/UseCase-List.md` (nhóm tự soạn)

- CM-08: hậu kiểm chéo ảnh ngẫu nhiên từ tập ảnh trong kỳ để tính Store Trust Score.

## 4. Code hiện tại làm được gì

`packages/shared/src/schemas/chain-manager.ts`

- `CrossCheckPhotoSchema` chỉ có: `id, store, slot, sku, aiState, verdict, thumbPattern`.
- `CrossCheckVerdictSchema` chỉ có hai giá trị `"Khớp" | "Lệch"`. Không có lý do lệch, không có
  phân loại trách nhiệm (cửa hàng có lỗi, AI sai, hay khai báo trung thực), không có cờ ảnh đối
  chứng.
- Không có: kỳ/đợt, người chấm, người được giao, hạn, trạng thái đợt. Không có thực thể đợt chấm
  nào trong toàn bộ shared.

`apps/web/src/features/chain-manager/components/quality-page.tsx` và `api/chain-store.ts`

- Bảng vẽ 5 cột: cửa hàng, vị trí ô (kèm SKU), hình thu nhỏ, kết luận, thao tác.
- Nút duy nhất ở cột thao tác là `Đánh dấu lệch`, một chiều. `markMismatch` (`chain-store.ts:224`)
  đổi từ Khớp sang Lệch, trả `null` nếu đã là Lệch, không hoàn tác được, không có nút đánh dấu Khớp.
- `aiState` có trong dữ liệu mẫu (`seed.ts:462+`) nhưng không được vẽ ra màn hình. Quyết định
  prototype (mục 2.1): màn chấm của Chain Manager sẽ hiện kết quả AI và tên cửa hàng để đối chiếu
  thẳng, team không yêu cầu chấm mù với vai trụ sở. Đề xuất giấu `aiState` trước khi người chấm ghi
  nhận độc lập là lựa chọn chống neo về chất lượng dữ liệu, để ngỏ, không phải hợp đồng đã chốt.
- Điểm tin cậy là ba số gõ cứng trong seed: 92, 84, 61 (`seed.ts:131,171,211`). Seed ghi dismissal
  4/100, 9/100, 22/100 và `missed: 1` cho cả ba cửa hàng; không có hàm tính, không có tỷ lệ khớp
  chấm chéo trong seed.
- Tên cửa hàng hiển thị cho người chấm. Không ẩn danh.
- Không có `RandomPhotoPicker`, `CellVerdictRow`, `ProgressCounter`, `MinSampleNote` dù spec UX có.

Phía store-manager: lý do dismiss bị thu thập rồi bỏ

- `dismiss-alert-dialog.tsx` có bốn lý do (`AI nhận sai`, `Hàng đã có sẵn`, `Ảnh mờ/thiếu sáng`,
  `Khác`) kèm ô ghi chú bắt buộc với lý do "Khác".
- Nhưng `useDismissAlertMutation` (`use-manager-mutations.ts:16`) chỉ gửi mỗi `alertId`;
  `store.dismissAlert` (`store.ts:97`) lọc thẳng alert ra khỏi danh sách; `AlertReviewStatusSchema`
  chỉ có `pending_review` và `auto_confirmed`, không có trạng thái dismissed.
- Hệ quả: không lưu lý do, không lưu ghi chú, không lưu thời điểm dismiss, không có lịch sử dismiss.
  Không có nguồn để rút mẫu "cảnh báo đã bác" cho đợt chấm, cũng không có bằng chứng lý do để đối
  chiếu khi chấm. Đây là lỗ dữ liệu lớn nhất nếu muốn làm đúng mục đích chính mà Khang mô tả.

Nối giữa các feature

- Không feature nào import store của feature khác. Số liệu tỷ lệ bác ở màn Chain Manager đọc từ
  mock store tĩnh (`dismissal: 4, 9, 22`), không nối với hành vi dismiss thật ở store-manager. Hai
  màn chưa nói chuyện với nhau.

Phía nhân viên

- Không có màn hình chấm chéo nào (grep `chấm chéo|cross` trong `apps/web/src/features/staff` và
  `apps/mobile/src` = 0 hit). Câu "giao cho nhân viên cửa hàng khác" hiện không có nơi thực hiện.

## 5. Vấn đề nghiệp vụ cốt lõi và quan điểm đề xuất

Long hiểu đúng một nửa. Chấm chéo không kiểm tra thao tác châm hàng, after-photo đã làm. Nhưng nó
cũng không chỉ là "máy đúng hay sai"; nó chủ yếu là kiểm tra độ trung thực báo cáo của cửa hàng,
theo đúng giải thích của Khang và đúng câu "the difference feeds a trust score of the store" trong
register.

Các lo ngại về con người vẫn còn mở, và thông tin team không tự giải đáp hết:

- Người được lợi từ điểm tin cậy là trụ sở, không phải nhân viên được giao chấm. Nếu giao cho staff
  cửa hàng khác ngoài chức trách bán hàng của họ, cần cơ chế giới hạn thời gian, ghi nhận khối
  lượng hoặc hình thức đền bù; team chưa nêu cơ chế này.
- Chỉ ra cửa hàng khác gian lận hoặc dismiss bừa là việc nhạy cảm, dễ mất lòng, nhất là khi quan hệ
  trong chuỗi còn dài. Ẩn danh trong lúc chấm, ghép cặp một chiều ngẫu nhiên và không dùng kết quả
  để phạt cá nhân người chấm là các đề xuất giảm rủi ro, không phải yêu cầu register.
- Chấm chéo hai chiều (A chấm B, B chấm A) tạo động lực chấm cho nhau đẹp. Register không cấm, nên
  phải chủ động chặn ở mức thiết kế nếu team chọn hướng giao việc ngang cấp.

Nguyên tắc rút ra: người làm phải là người có lợi, hoặc phải có cơ chế để người có lợi tổ chức và
chịu trách nhiệm cho việc chấm. Ba đường mà Khang nêu đều hợp lý với nguyên tắc này ở các mức khác
nhau: trụ sở và Chain Manager được lợi trực tiếp; nhân viên cửa hàng khác chỉ được lợi gián tiếp
qua chức trách quản lý chuỗi, nên tải việc phải nhỏ và có giới hạn.

## 6. Ba luật chống đối phó (đề xuất của báo cáo, register không quy định)

Các vector gian lận cụ thể (chụp lại màn hình/ảnh in, bao bì gần giống, chụp mờ, che ô, dismiss
bừa) đến từ giải thích của Khang. Ba luật dưới đây là đề xuất của báo cáo để phát hiện các vector
đó; register không có chúng.

1. **Ẩn danh cửa hàng bị chấm trong lúc chấm.** Người chấm không biết mình chấm cửa hàng nào; cửa
   hàng không biết ai chấm mình. Code hiện tại đang hiện tên cửa hàng. Theo quyết định prototype
   (mục 2.1), luật này chỉ bắt buộc cho phase giao Store Manager cửa hàng khác; Chain Manager là
   người trụ sở được xem mọi cửa hàng và phase demo không ẩn danh. Giấu kết luận AI trước khi chấm
   là biện pháp chống hiệu ứng neo, tách riêng khỏi ẩn danh; cũng để cho phase sau hoặc làm tùy chọn,
   không gộp chung với ẩn danh.
2. **Ảnh đối chứng.** Trộn vào lô vài ảnh đã biết đáp án để đo người chấm có bắt được lỗi cố ý
   không. Không có ground truth thì "tỉ lệ khớp" chỉ đo mức siêng bấm nút. Chỉ cần ở phase giao cho
   người chấm bên ngoài; Chain Manager tự chấm không cần tự kiểm tra mình.
3. **Chấm một chiều + ghép cặp ngẫu nhiên theo kỳ.** Chặn thông đồng hai chiều. Với ba cửa hàng
   demo vừa đủ tạo một vòng có hướng; dưới ba cửa hàng thì không tạo được vòng.

## 7. Các hướng giao việc

Register nêu hai người nhận (nhân viên cửa hàng khác, hoặc người ở trụ sở); Chain Manager tự chấm là
một diễn giải của đường trụ sở. Lời Khang ở mục 2 nêu ba cách thực thi (giao cửa hàng khác, giao
người trụ sở, hoặc Chain Manager tự chấm); chat chốt prototype ở mục 2.1 chọn Chain Manager tự chấm
cho bản demo. Bảng so sánh dưới là đánh giá đề xuất, không phải chữ register.

| Hướng                                                        | Cơ chế                                                                                                             | Điểm mạnh                                                                        | Điểm yếu                                                                                           |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Chain Manager / người trụ sở tự chấm                         | Người được lợi trực tiếp làm, đúng chức trách; prototype xem thẳng aiState và tên cửa hàng, không bắt buộc chấm mù | Không đụng phân quyền cross-store; triển khai được ngay trên màn Quality hiện có | Một người chấm hết bị chậm khi chuỗi lớn; mất tính "chéo" giữa các cửa hàng                        |
| Nhân viên hoặc quản lý cửa hàng A chấm cửa hàng B, ghép vòng | Chain Manager giao theo đợt, ngang cấp; là một phần chức trách quản lý chuỗi                                       | Chia tải, mở rộng được; góc nhìn thực tế từ người cùng vận hành                  | Cần quyền xem ảnh theo đợt, ẩn danh, ghép một chiều; vẫn có rủi ro nể nang hoặc thông đồng         |
| Nhân viên tự nguyện có đền bù                                | Việc nhỏ, ghi nhận công                                                                                            | Không ép                                                                         | Team không nêu hướng này; khó đảm bảo chất lượng và tính công bằng, dễ thành việc phụ không ai làm |

Team đã chốt hướng cho prototype trong chat 16:54–17:04 (Khang duyệt): Chain Manager tự chấm trên
chính màn Quality, xem ảnh, kết quả AI và tên cửa hàng, gán Khớp/Lệch; không bắt buộc chấm mù hay ẩn
danh với vai trụ sở. Cấu trúc đợt và trường người được giao để sẵn trong dữ liệu để phase sau mở
rộng cho Store Manager cửa hàng khác với các điều kiện ở mục 2.1: chấm mù aiState, ẩn danh, quyền
xem theo đợt tự thu hồi, không để hai cửa hàng chấm chéo lại nhau cùng kỳ. Đây là phạm vi demo, không
phải register cấm chấm chéo bởi người ngoài cửa hàng; register vẫn cho hai người nhận như mục 1.1.

## 8. Ràng buộc RBAC và cách gỡ đề xuất

Hai dòng register cần đọc cùng nhau:

- Chain Manager được "pick a few photos at random each period for a manual cross-check ... by a
  staff member of another store of the chain or a headquarters person" (mục Chain Manager).
- "staff and managers see only their own store, the chain manager sees all stores" (NFR phân quyền).

Ngoài ra, mục Out of scope không cấm cross-check ảnh bởi người ngoài cửa hàng; nó cấm kiểm tra thực
địa và nói rõ cross-check ảnh là audit control trong phạm vi. Vì vậy đây không phải register tự
mâu thuẫn không có lối thoát, và không phải đề bài buộc chỉ Chain Manager được chấm. Xung đột hẹp
lại là: giao cho nhân viên/quản lý cửa hàng khác xem ảnh của cửa hàng bị chấm đụng vào câu RBAC
"chỉ thấy cửa hàng mình".

Cách gỡ đề xuất: định nghĩa quyền xem ảnh **theo đợt chấm**. Người được giao chỉ xem đúng các ảnh
trong đợt, trong thời gian đợt mở; tên cửa hàng và mã kệ được ẩn trong lúc chấm; quyền tự thu hồi
khi đợt đóng hoặc quá hạn; Chain Manager vẫn xem được mọi cửa hàng theo đúng NFR và theo quyết định
chốt ở mục 2.1, phase Chain Manager không cần ẩn danh. Phase prototype chỉ có Chain Manager tự chấm
là thoả hiệp phạm vi đã được team chốt để không phải dựng cơ chế quyền tạm cho bản demo, không phải
cách đọc duy nhất đúng. Cơ chế quyền xem theo đợt cho Store Manager cửa hàng khác vẫn cần hội đồng
xác nhận vì nó chưa có trong register.

## 9. Điểm tin cậy: công thức cũ sai ở đâu và đề xuất phân loại trách nhiệm

Register chỉ nói độ lệch chấm chéo "feeds a trust score of the store", không cho công thức. Tài
liệu `UseCase-Flow-Entity.md` (nhóm tự viết) đề xuất ghép ba thành phần: tỷ lệ khớp, tỷ lệ bác, tỷ
lệ ca bỏ lỡ. Báo cáo phân tích của agent kia đề xuất công thức
`0.5M + 0.3(100-D) + 0.2(100-R)`. Công thức này có hai lỗi nghiệp vụ đã được đối chiếu với giải
thích của Khang và với register.

**Lỗi 1: M gộp mọi loại lệch, kể cả lỗi AI.** Nếu một bức ảnh hoàn toàn thật mà AI tự tin đọc sai,
người chấm kết luận Lệch; công thức vẫn trừ điểm cửa hàng. Điều này ngược trực tiếp với Khang: "nếu
chỉ lỗi AI thì không ai đi trừ điểm cửa hàng cả". Lý do `mismatchReason` mà đề xuất thực thể của
agent đã thêm vào không được dùng trong chính công thức của nó.

**Lỗi 2: D thô trừ cả dismiss đúng và tạo phạt kép.** Tỷ lệ bác thô D tăng cả khi Store Manager
bác một cảnh báo AI nhận sai hoặc ảnh mờ thật — hành vi trung thực được register bảo vệ ở đoạn
"not penalized for honestly reporting unreadable cells". Một alert dismiss đúng còn có thể được
chấm là Khớp trong M, khiến cửa hàng bị trừ hai lần cho cùng một sự kiện. Register yêu cầu xem tỷ
lệ dismiss **kèm ảnh và lý do**, tức là đối chiếu từng dismiss, không phải trừ thẳng một con số.

Đề xuất thay thế: mỗi ô chấm được phân vào một trong ba nhóm trách nhiệm trước khi tính điểm.

| Nhóm                 | Ví dụ                                                                                                                                           | Vào Trust Score của cửa hàng                                                        |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Cửa hàng có lỗi      | Chụp lại từ màn hình/ảnh in; đặt bao bì gần giống vào ô trống; chụp mờ hoặc che ô hết hàng có chủ đích; Store Manager dismiss bừa để làm đẹp số | Có, là thành phần trừ điểm chính                                                    |
| AI sai trên ảnh thật | AI chấm đủ/sai SKU nhưng mắt người thấy rõ thiếu hoặc sai hàng, không có dấu hiệu gian lận                                                      | Không. Ghi vào danh sách cải thiện model                                            |
| Khai báo trung thực  | Ảnh mờ thật, ô không đọc được; dismiss có lý do và ảnh chứng minh                                                                               | Không. Register bảo vệ; ô không đọc được tính là not checked theo đúng quy định OSA |

Thành phần chấm chéo trong điểm phải là **tỷ lệ ô lỗi do cửa hàng đã được người chấm xác nhận**,
không phải tỷ lệ bất đồng ý kiến thô với AI. Dismiss bừa là một loại sự kiện lỗi cửa hàng và được
tính một lần, không vừa nhồi vào D thô vừa nhồi vào M. Tỷ lệ dismiss thô vẫn hiển thị thành cột rời
cùng ảnh và lý do dismiss, đúng register và đúng cấu trúc `compare-page.tsx`; ca bỏ lỡ (missed
rounds) là lỗi quy trình chụp thuộc cửa hàng, có thể là một thành phần điểm nhưng vẫn phải hiển thị
rời như register yêu cầu. Trọng số cụ thể và công thức tính chính xác team phải chốt; register
không quy định, và không nên back-solve số để khớp seed.

Cảnh báo về số demo: bảng "kiểm chứng 92/84/61" trong báo cáo của agent dùng tỷ lệ bác 6/12/30% và
tỷ lệ ca bỏ lỡ 1/16, 2/16, 4/16, trong khi seed thật là dismissal 4/9/22, `missed: 1` cho cả ba cửa
hàng, và không có tỷ lệ khớp chấm chéo trong seed. Đó là ví dụ minh hoạ được chọn ngược đầu vào để
ra đúng ba con số, không phải kiểm chứng từ dữ liệu. Trước hội đồng không trình bày bảng đó như bằng
chứng; code hiện tại cũng không có hàm tính, ba số 92/84/61 là gõ cứng.

## 10. Câu hỏi còn mở

Đánh dấu những câu team đã giải thích một phần hoặc toàn phần trong chat 11/12.

1. Người chấm là ai, được lợi gì? **Đã chốt cho prototype: Chain Manager tự chấm** (chat 16:54–17:04,
   Khang duyệt). Hướng Store Manager cửa hàng khác là phase sau; register còn cho cả người ở trụ sở.
   Thời gian, tải việc và đền bù cho người chấm là quản lý/nhân viên cửa hàng khác vẫn chưa có câu trả
   lời.
2. Bắt buộc hay tự nguyện, dựa trên chức trách nào? Khang nói Chain Manager giao việc; chưa nói cơ
   chế với staff cửa hàng khác. Đề xuất: với quản lý thì là chức trách quản lý chuỗi; với nhân viên
   thì cần giới hạn tải, không phạt vì lỗi AI và không dùng để đánh giá cá nhân người chấm.
3. Chấm ảnh hay kiểm tra thực địa? **Đã rõ**: chấm trên ảnh; kiểm tra thực địa bởi người ngoài nằm
   ngoài phạm vi (mục 1.1, Out of scope); luồng team chốt cũng là giao ảnh để chấm.
4. Kỳ dài bao lâu, số ảnh mỗi kỳ, hạn chót? Register không quy định. Đề xuất cũ: kỳ 1 tuần, 3–4
   ảnh/cửa hàng/kỳ, hạn 48 giờ; chưa chốt.
5. Lệch nhiều thì chuyện gì, có mở lại cảnh báo không? Team chưa trả lời trực tiếp. Đề xuất của báo
   cáo: chỉ gắn cờ chất lượng và gợi ý Chain Manager tạo spot audit; không tự mở lại cảnh báo đã
   bác và không tự sinh task châm hàng, vì ảnh chấm là ảnh cũ và tình trạng kệ hiện tại đã đổi.
6. Ranh giới Trust Score với các cột rời và ngưỡng mẫu? Đề xuất ở mục 9: điểm bổ sung, phân loại
   trách nhiệm, giữ nguyên cột OSA/độ phủ/ca bỏ sót/dismissal, hiện cỡ mẫu và ngăn kéo phân rã;
   ngưỡng 30 ô là cộng dồn, cân nhắc 10 ô cho demo hoặc để cấu hình; chưa chốt.
7. Ẩn danh tới mức nào? **Team đã phân định trong chat 16:54–17:04.** Chain Manager là trụ sở, được
   xem mọi cửa hàng; phase prototype không ẩn danh và không bắt buộc giấu aiState (Long: "chain chấm
   mù luôn cũng được", tức là tùy chọn). Ẩn danh tên/mã cửa hàng và giấu kết luận AI trước khi chấm
   là điều kiện của hướng Store Manager cửa hàng khác (phase sau). Hai loại "mù" tách nhau: ẩn danh
   chống nể nang ngang cấp, giấu aiState chống hiệu ứng neo.
8. Ảnh đối chứng: tỷ lệ, ai tạo, công khai không? Đề xuất 15–20%, chỉ ở pha có người chấm bên ngoài;
   team chưa xác nhận.
9. Có chặn chấm hai chiều không? Đề xuất ghép vòng một chiều ngẫu nhiên; nguyên tắc "hai cửa hàng
   không chấm chéo lại nhau trong cùng một kỳ" đã có trong đề xuất team gửi và được chấp nhận ở mức
   nghiệp vụ, cơ chế ghép cặp cụ thể để cho phase sau.
10. Kết quả chấm có đánh giá cá nhân không? Tinh thần từ Khang: lỗi AI không trừ điểm cửa hàng;
    trust score là chỉ số cấp cửa hàng. Việc có gắn đánh giá cá nhân với dismiss bừa hoặc gian lận
    hay không là quyết định của team, chưa chốt; đề xuất là không đánh giá người chấm, và chỉ xử lý
    gian lận/dismiss bừa theo quy trình quản lý thay vì trừ điểm tự động.
11. Ai tạo đợt, tay hay tự động? Register và Khang đều nói Chain Manager giao; tạo tay cho MVP, tự
    động theo lịch là pha sau; chưa chốt.
12. Sửa lại kết quả chấm: được không, trong bao lâu? Đề xuất: sửa tự do khi đợt đang mở; sau khi
    đóng chỉ Chain Manager được mở lại trong 24 giờ kèm lý do ghi log; chưa chốt.

## 11. Khoảng cách code so với nghiệp vụ

Hướng prototype đã chốt (Chain Manager tự chấm, chat 16:54–17:04) cần những mục tối thiểu sau.

- Thực thể đợt chấm: kỳ, cửa hàng bị chấm, danh sách ảnh, người chấm, người giao, hạn, trạng thái,
  cờ ẩn danh.
- Mở rộng verdict: ngoài Khớp/Lệch cần lý do lệch và phân loại trách nhiệm (cửa hàng có lỗi, AI sai,
  khai báo trung thực), cờ ảnh đối chứng; cho phép sửa trước khi đóng đợt, bỏ nút một chiều vĩnh
  viễn.
- Giao diện chấm cho Chain Manager: xem ảnh kệ, ảnh crop ô, SKU, `aiState` và nút Khớp/Lệch; với mẫu
  lấy từ cảnh báo đã dismiss thì hiện kèm lý do và ghi chú dismiss. Quyết định team là Chain Manager
  được thấy kết quả AI và tên cửa hàng, không bắt buộc chấm mù; chế độ giấu `aiState` trước khi ghi
  nhận độc lập (đề xuất chống neo, mục 4) là tùy chọn, làm sau nếu còn thời gian.
- Lưu lý do dismiss: thêm trạng thái dismissed, reason, note, thời gian vào schema và mutation;
  ngừng xoá cứng alert khi bác, nếu không sẽ mất bằng chứng và mất nguồn mẫu cho đợt chấm.
- Bộ đếm tiến độ và luật mẫu tối thiểu; hiểu đúng ngưỡng 30 ô là cộng dồn, không phải mỗi tuần;
  cân nhắc hạ cho demo hoặc đưa vào cấu hình.
- Hàm tính Trust Score theo phân loại trách nhiệm ở mục 9 thay ba số gõ cứng 92/84/61; điểm là số
  bổ sung, màn hình vẫn giữ các cột rời OSA, độ phủ, ca bỏ sót, tỷ lệ dismiss như `compare-page.tsx`
  đang làm.
- Nối hành vi dismiss thật của store-manager sang số liệu của chain-manager; hiện hai mock store
  tách rời, thao tác bác ở một bên không sang bên kia.
- Nếu sang phase giao Store Manager cửa hàng khác: quyền xem ảnh theo đợt tự thu hồi khi đợt đóng, ẩn
  danh cửa hàng/kệ, giấu `aiState` cho đến khi người chấm ghi nhận xong (riêng mẫu từ cảnh báo đã
  dismiss thì hiện lý do và kết quả AI ngay), ghép một chiều và cấm hai cửa hàng chấm chéo lại nhau
  cùng kỳ; hiện không có màn hình nào cho người chấm ngoài Chain Manager.

## 12. Ghi chú phạm vi

- Ba vấn đề còn lại của review 4 điểm (flow chụp từng kệ, cảnh báo tin cậy thấp, kiểm tra đột xuất)
  được ghi quyết định ở mục 13. Tạo đợt chấm chéo nằm trong phạm vi báo cáo này, ở mục 11.
- Chưa kiểm tra: hình/bảng trong `docs/dky2.docx` gốc; chính sách nhân sự thực tế của chuỗi bán lẻ
  Việt Nam; khả năng pipeline chụp hiện tại phát hiện chụp lại màn hình/ảnh in (register có
  "live-camera capture with server time", code hiện tại không có phát hiện recapture; gian lận kiểu
  này hiện chỉ bị phát hiện bằng mắt người khi chấm chéo).

## 13. Ba quyết định của review 4 điểm (ghi kèm, ngoài phạm vi chấm chéo)

Ba vấn đề của review 4 điểm đã có quyết định trong phiên làm việc ngày 11/12. Ghi lại ở đây vì
cùng một đợt rà soát, tách khỏi phần chấm chéo. Cả ba là quyết định thiết kế, chưa sửa code.

### 13.1. Flow kiểm kê của Staff

Hiện trạng: nhân viên chụp một kệ, châm các ô lỗi của kệ đó, rồi sang kệ tiếp. Web và mobile giống
nhau, nên nhân viên đi ba vòng quanh cửa hàng lặp theo số kệ.

Quyết định: tách việc thu thập khỏi việc châm.

- Nhân viên chụp hết các kệ trong ca trước, thứ tự tùy ý, chỉ cần chọn đúng kệ. Chụp vẫn quét QR
  từng kệ.
- Hệ thống gom toàn bộ ô lỗi của ca vào một chỗ, khóa theo mã ca.
- Sau khi chụp xong, mở màn "Lượt châm của ca" với hai tab.
  - Tab Lấy hàng nhóm theo SKU, không nhóm theo ô. Mỗi dòng ghi tên SKU, tổng số cần lấy và các vị
    trí sẽ châm. Nhóm theo khu mát và khu khô để khớp cách đi trong kho. Đơn vị phải ghi rõ. Dữ
    liệu hiện chỉ có `facing` dạng hiện tại trên kỳ vọng, tức số mặt kệ, nên ghi "mặt kệ" hoặc quy
    đổi ra sản phẩm nếu planogram có số sản phẩm trên mặt kệ. Không hiện con số trần.
  - Tab Theo kệ sắp theo mã kệ tăng dần. Mỗi kệ liệt kê các ô cần châm, số cần châm và trạng thái.
- Thứ tự châm theo mã kệ. Không cần trường tuyến kệ, vì nhóm không biết cách bày thực tế của cửa
  hàng và nhân viên chụp thứ tự nào cũng được.
- Phải sửa hai tệp đặc tả UX của Staff và cả web lẫn mobile. Web còn một helper tách mã kệ trùng với
  mobile, gộp về một chỗ.

Trạng thái: chốt hướng, chưa sửa code.

### 13.2. Cảnh báo tin cậy thấp

Hiện trạng: màn của Store Manager có ba nút Xác nhận, Bỏ qua và Giao việc. Xác nhận chỉ đổi trạng
thái duyệt, không sinh task. Bỏ qua xoá hẳn cảnh báo khỏi danh sách. Lý do và ghi chú của hộp thoại
bác bỏ không được truyền đi. Cảnh báo của Store Manager là dữ liệu mẫu riêng, không nối với ảnh
nhân viên chụp. Màn phân tích của nhân viên đã có Châm và Hết kho xử lý tại chỗ.

Quyết định: người đứng trước kệ chốt kết quả.

- Nhân viên xử lý ngay tại màn phân tích với ba hành động. Châm ngay thì châm rồi chụp ảnh sau. Hết
  kho thì tạo phiếu nhu cầu nhập hàng và giữ ô mở. Máy đọc sai thì đóng ô kèm lý do.
- Độ tin cậy chỉ là nhãn để biết ô nào máy không chắc. Nó không chặn hành động và không đẩy sang
  quản lý.
- Hàng đợi của Store Manager đọc kết quả xử lý của nhân viên, không phải một kho dữ liệu khác. Trang
  có hai tab.
- Tab Cần xử lý chỉ hiện việc đã chuyển cấp gồm phiếu cần đặt hàng, ô tồn đọng cuối ca và cửa hàng
  lặp lỗi.
- Tab Đã xử lý là sổ audit các ca nhân viên đã chốt. Mặc định lọc các ca cần xem lại gồm tin cậy
  thấp, ca bị đánh dấu máy đọc sai và ca đã bị lật kết quả. Các ca tin cậy cao vẫn xem được khi bỏ
  lọc, nhưng không hiện mặc định.
- Cảnh báo tin cậy thấp nằm ở tab Đã xử lý, không nằm ở tab Cần xử lý. Đây là chỗ quản lý cửa hàng
  xem lại cảnh báo tin cậy thấp, không phải chấm chéo.
- Chấm chéo là cơ chế riêng của quản lý chuỗi, lấy ảnh ngẫu nhiên để người ngoài cửa hàng chấm lại.
  Nó có thể dùng chung nguồn ảnh tin cậy thấp, nhưng không thay cho bước review alert.
- Quản lý vẫn xác nhận, bác bỏ hoặc lật lại kết quả của nhân viên, và lý do được lưu.
- Bỏ nút Xác nhận khỏi đường làm việc bình thường. Việc xem lại và lật kết quả nằm ở tab Đã xử lý.
  Giữ Giao việc và Bỏ qua cho việc đã chuyển cấp.

Điểm chạm đặc tả: register quy định cảnh báo dưới ngưỡng tin cậy phải do Store Manager xác nhận
hoặc bác bỏ kèm lý do. Quyết định này đổi thời điểm và người chốt trước, nhưng giữ quyền xem lại và
lật kết quả của quản lý. Phải nêu rõ khi bảo vệ. Nếu hội đồng bắt buộc duyệt trước thì chấp nhận độ
trễ và chỉ duyệt cảnh báo thật sự không chắc.

Dữ liệu: thay `pending_review` và `auto_confirmed` bằng trạng thái xử lý gồm mở, đã châm, máy đọc
sai, hết kho, bỏ qua. Thêm người xử lý, thời điểm, lý do và mã ảnh nguồn. Giữ độ tin cậy để chọn
cảnh báo cần xem lại và để chọn mẫu chấm chéo. Sửa ba lỗi hiện có là Xác nhận không sinh task, Bỏ qua xoá cảnh báo, lý do và ghi
chú không được lưu.

Trạng thái: chốt hướng, chưa sửa code.

### 13.3. Kiểm tra đột xuất

Hiện trạng: yêu cầu kiểm tra đột xuất chỉ lưu cửa hàng, kệ, khung giờ, hạn và trạng thái. Không có
trường người nhận, người nhận việc hay thời điểm hoàn thành. Phía nhân viên chưa có màn hình nhận
việc.

Quyết định: phát chung cho nhân viên đang trong ca, ai nhận trước thì khóa.

- Chain Manager tạo nhiệm vụ với cửa hàng, các kệ cần chụp, khung giờ bắt đầu và kết thúc, hạn chót
  và ghi chú. Lúc tạo chưa có người nhận.
- Hệ thống phát nhiệm vụ cho toàn bộ nhân viên đang trong ca mở của cửa hàng đó. Không chọn ngẫu
  nhiên, không gán trước.
- Người đầu tiên bấm Nhận việc thì hệ thống khóa nhiệm vụ, ghi người nhận và thời điểm nhận. Những
  người còn lại thấy thông báo đã có người nhận.
- Màn chụp giới hạn đúng các kệ trong nhiệm vụ, có đồng hồ đếm ngược và select box chọn kệ. Nút
  "Chụp kệ tiếp" mặc định đi theo mã kệ tăng dần đến kệ chưa chụp gần nhất. Nhân viên vẫn đổi kệ
  bằng select box để chụp thứ tự tùy ý. Kệ đã chụp được đánh dấu, chọn lại thì chụp lại.
- Ảnh phải do máy chủ nhận trước hạn mới tính. Ảnh chụp lúc mất mạng được giữ trên máy và gửi lại,
  nhưng nếu lên máy chủ sau hạn thì không tính.
- Nhiệm vụ hoàn tất khi tất cả kệ đã chụp và ảnh đã lên máy chủ. Nút đổi thành "Hoàn tất nhiệm vụ".
  Nếu còn kệ chưa chụp thì nút ghi "Còn N kệ chưa chụp" và không cho hoàn tất.
- Trạng thái nhiệm vụ gồm mở, đã nhận, hoàn tất, quá hạn. Quá hạn có hai lý do là không ai nhận và
  người nhận không hoàn thành. Cả hai đều ghi để quản lý biết ai đã nhận.
- Nhân viên thoát giữa chừng thì nhiệm vụ vẫn ở trạng thái đã nhận, đồng hồ vẫn chạy, và họ quay
  lại được từ thẻ việc.

Giao diện nhân viên: thẻ việc có đếm ngược và nút Nhận việc. Sau khi nhận thì thành danh sách kệ
cần chụp kèm hạn.

Giao diện Chain Manager: bảng nhiệm vụ theo cửa hàng, cột trạng thái, người nhận, giờ hoàn tất và số
lần quá hạn.

Dữ liệu: mã nhiệm vụ, cửa hàng, danh sách kệ, khung giờ, hạn, trạng thái, người nhận, thời điểm
nhận, thời điểm hoàn tất, lý do quá hạn.

Trạng thái: chốt hướng, chưa sửa code.
