# Tính và thu tiền trọ hằng tháng

Yêu cầu ban đầu: "Tôi muốn có cái app tính tiền trọ, chứ cuối tháng tính tay mệt quá."

Bản nháp do AI soạn, BA cần đọc lại. Tổng số lượt hỏi khách: 4.

## 1. Hiểu nhu cầu

Bạn cần một cách tính tiền trọ trên điện thoại, chữ to, giá không quá 200.000 đồng một tháng, để chốt cả 2 dãy nhanh và đúng quy tắc.

## 2. Điều khách đã nói

**Business: vì sao làm, đo bằng gì**
- Muốn giảm công sức tính tiền trọ cuối tháng vì tính tay mệt. (khách nói: "cuối tháng tính tay mệt quá")
- Hiện chốt tiền phòng mất gần 2 ngày. (khách nói: "mất gần 2 ngày")
- Muốn chốt tiền cả 2 dãy trong 1 buổi tối, tối đa 2 tiếng. (khách nói: "Tôi muốn chốt tiền cả 2 dãy xong trong 1 buổi tối, tối đa 2 tiếng.")
- Tháng trước ghi nhầm số điện 3 phòng, khách cãi, một người dọn đi. (khách nói: "Tháng trước còn ghi nhầm số điện của 3 phòng, khách cãi, một người dọn đi luôn.")
- Lúc trả phòng hay cãi về tiền cọc một tháng vì không ai nhớ đồ đạc hư sẵn lúc nhận phòng. (khách nói: "Lúc trả phòng thì hay cãi nhất là tiền cọc một tháng, vì không ai nhớ lúc nhận phòng đồ đạc hư sẵn cái gì.")
- Chỉ chịu trả tối đa 200.000 đồng một tháng. (khách nói: "chỉ chịu trả tối đa 200.000 đồng một tháng")

**Stakeholder: ai cần gì**
- Em của chủ trọ trông dãy thứ hai và thu tiền mặt ở đó. (khách nói: "Em tôi trông dãy thứ hai và thu tiền mặt ở đó")

**Functional: hệ thống làm gì, theo quy tắc nào**
- Khách muốn có app tính tiền trọ (giải pháp khách đề xuất, cần kiểm chứng). (khách nói: "Tôi muốn có cái app tính tiền trọ")
- Gần một nửa khách trả bằng chuyển khoản, hay ghi thiếu số phòng nên phải dò từng cái. (khách nói: "gần một nửa khách trả kiểu đó mà hay ghi thiếu số phòng, tôi phải dò từng cái")
- Người em không được sửa giá hay xóa khoản đã thu. (khách nói: "tôi không muốn nó sửa được giá hay xóa khoản đã thu")
- Điện 3.500 đồng một số, nước 100.000 đồng một người một tháng, rác và wifi gộp 80.000 đồng một phòng. (khách nói: "Điện 3.500 đồng một số, nước 100.000 đồng một người một tháng, rác với wifi gộp 80.000 đồng một phòng.")
- Khách vào giữa tháng: tiền phòng theo số ngày ở, điện theo số lúc nhận phòng. (khách nói: "Khách vào giữa tháng thì tiền phòng tính theo số ngày ở, điện tính theo số lúc nhận phòng.")
- Đóng từ ngày 1 đến 5, trễ thì nhắc, quá ngày 10 phạt 50.000 đồng. (khách nói: "Đóng từ ngày 1 đến ngày 5, trễ thì tôi nhắc, quá ngày 10 phạt 50.000 đồng.")
- Khoảng 6 phòng công nhân lãnh lương ngày 15 được đóng đến ngày 17, không phạt. (khách nói: "Riêng khoảng 6 phòng công nhân lãnh lương ngày 15 thì tôi cho đóng đến ngày 17, không phạt.")

**Non-functional: nhanh, an toàn, chịu tải tới đâu**
- Quy mô: 2 dãy, 32 phòng, đang ở khoảng 29 phòng. (khách nói: "Tôi có 2 dãy, 32 phòng, đang ở khoảng 29 phòng.")
- Chủ trọ chỉ dùng điện thoại. (khách nói: "Tôi chỉ dùng điện thoại")
- Mắt kém nên chữ phải to. (khách nói: "mắt kém nên chữ phải to")

**Transition: đi từ cách làm cũ sang cách mới ra sao**
- Cách hiện tại: ghi số điện nước vào sổ, bấm máy tính rồi nhắn tiền phòng cho từng người. (khách nói: "tôi ghi số điện nước vào sổ, bấm máy tính rồi nhắn tiền phòng cho từng người")

## 3. User story và acceptance criteria

### US1. Tính tiền phòng hằng tháng

**Là** chủ trọ có 2 dãy, 32 phòng, **tôi muốn** nhập số điện và có ngay số tiền của từng phòng để nhắn cho người thuê, **để** chốt tiền cả 2 dãy trong một buổi tối thay vì gần 2 ngày.

INVEST: I ✅ N ✅ V ✅ E ⚠ S ✅ T ✅. E: chưa rõ cách chia ngày khi ở giữa tháng và cách gửi tin.

**AC1 (thường): Tính tiền một phòng ở trọn tháng**
- **Given** Phòng ở trọn tháng, đã có tiền phòng, số điện và số người
- **When** Chủ trọ nhập số điện của tháng
- **Then** Tổng tiền gồm tiền phòng, điện 3.500 đồng một số, nước 100.000 đồng một người, rác và wifi 80.000 đồng một phòng

**AC2 (biên): Khách vào giữa tháng**
- **Given** Khách nhận phòng giữa tháng và số điện lúc nhận phòng đã được ghi
- **When** Chủ trọ tính tiền tháng đó
- **Then** Tiền phòng tính theo số ngày ở, tiền điện tính từ số lúc nhận phòng

**AC3 (thường): Số tiền để nhắn cho từng người**
- **Given** Đã tính xong tiền các phòng
- **When** Chủ trọ mở một phòng để báo tiền
- **Then** Có sẵn số tiền của phòng đó để nhắn cho người thuê

**AC4 (thường): Chốt cả 2 dãy trong một buổi tối**
- **Given** Có 2 dãy, 32 phòng, đã ghi được số điện
- **When** Chủ trọ chốt tiền tháng
- **Then** Chốt xong cả 2 dãy trong tối đa 2 tiếng

**AC5 (biên): Dùng trên điện thoại, chữ to, chi phí giới hạn**
- **Given** Chủ trọ mắt kém và chỉ dùng điện thoại
- **When** Chủ trọ dùng app hằng tháng
- **Then** Làm được mọi việc trên điện thoại với chữ to, chi phí không quá 200.000 đồng một tháng

### US2. Theo dõi đóng tiền và đóng trễ

**Là** chủ trọ thu tiền của cả 2 dãy, **tôi muốn** biết phòng nào đã đóng, còn thiếu, trễ hạn hay bị phạt, **để** nhắc đúng người, phạt đúng quy tắc và bớt dò chuyển khoản.

INVEST: I ⚠ N ✅ V ✅ E ⚠ S ✅ T ✅. I: cần số tiền phải thu từ US1. E: chưa rõ cách xử lý đóng thiếu và nhận diện chuyển khoản.

**AC6 (thường): Đóng đúng hạn**
- **Given** Phòng thường đã có số tiền phải đóng
- **When** Người thuê đóng đủ trong ngày 1 đến ngày 5
- **Then** Phòng được ghi đã đóng, không bị phạt

**AC7 (biên): Trễ nhưng chưa quá ngày 10**
- **Given** Phòng thường chưa đóng sau ngày 5
- **When** Chủ trọ xem danh sách trong ngày 6 đến ngày 10
- **Then** Phòng hiện là đóng trễ để chủ trọ nhắc, chưa bị phạt

**AC8 (biên): Quá ngày 10**
- **Given** Phòng thường vẫn chưa đóng
- **When** Đã qua ngày 10
- **Then** Phòng bị cộng tiền phạt 50.000 đồng

**AC9 (biên): Phòng công nhân đóng đến ngày 17**
- **Given** Phòng được đánh dấu là phòng công nhân lãnh lương ngày 15
- **When** Phòng đóng sau ngày 10 nhưng không quá ngày 17
- **Then** Phòng không bị phạt

**AC10 (lỗi): Chuyển khoản thiếu số phòng**
- **Given** Có khoản chuyển khoản không ghi số phòng
- **When** Chủ trọ dò ra người chuyển và chọn phòng
- **Then** Khoản tiền được ghi vào đúng phòng đó

### US3. Người em ghi thu tiền mặt

**Là** em của chủ trọ, trông và thu tiền mặt ở dãy thứ hai, **tôi muốn** ghi lại khoản tiền mặt đã thu, **để** chủ trọ biết đúng ai đã đóng mà giá và khoản đã thu không bị đổi.

INVEST: I ⚠ N ✅ V ✅ E ⚠ S ✅ T ✅. I: dùng chung sổ thu với US2. E: chưa rõ người em được xem và làm gì thêm.

**AC11 (thường): Ghi thu tiền mặt ở dãy thứ hai**
- **Given** Người em đang thu tiền ở dãy thứ hai
- **When** Người em ghi một khoản tiền mặt cho một phòng
- **Then** Khoản thu được lưu và phòng được cập nhật số đã đóng

**AC12 (lỗi): Người em không sửa được giá**
- **Given** Người em đang dùng app
- **When** Người em thử sửa giá
- **Then** Không sửa được, giá giữ nguyên

**AC13 (lỗi): Người em không xóa được khoản đã thu**
- **Given** Đã có khoản thu được ghi
- **When** Người em thử xóa khoản đó
- **Then** Không xóa được, khoản thu giữ nguyên

### US4. Ghi tình trạng phòng lúc nhận

**Là** chủ trọ cho thuê phòng có cọc một tháng, **tôi muốn** lưu lại đồ đạc hư sẵn lúc khách nhận phòng, **để** có căn cứ khi trả cọc và bớt cãi nhau.

INVEST: I ✅ N ✅ V ✅ E ⚠ S ✅ T ✅. E: đây là đề xuất từ chỗ hay cãi, chưa được xác nhận và chưa rõ cần lưu những gì.

**AC14 (thường): Xem lại tình trạng khi trả cọc**
- **Given** Lúc nhận phòng, đồ đạc hư sẵn đã được ghi lại
- **When** Khách trả phòng và chủ trọ xét tiền cọc một tháng
- **Then** Chủ trọ xem lại được những chỗ hư có sẵn

## 4. Quy trình

![Quy trình](quy-trinh.svg)

Mở bằng [bpmn.io](https://demo.bpmn.io): [quy-trinh.bpmn](quy-trinh.bpmn). Mở bằng draw.io: [quy-trinh.drawio](quy-trinh.drawio).

Script của skill báo: `xsd=skipped errors=0 warnings=0 layout=0`. Chưa kiểm theo XSD của OMG.

## 5. Lỗ hổng còn lại của quy trình

- **Đóng trong hạn?** (nghiêm trọng): Khách đóng thiếu, hoặc đã nhắc mà vẫn không đóng. Sơ đồ chỉ đi tiếp khi có tiền, nên khoản còn nợ dễ bị quên sang tháng sau. Cần hỏi: Khi nào bạn nghĩ tới chuyện này: đóng thiếu có bị phạt không, nợ có cộng vào tháng sau không?
- **Tính tiền từng phòng** (nghiêm trọng): Ghi nhầm số điện một phòng rồi nhắn tiền đi luôn. Thu sai tiền và khách cãi như tháng trước. Cần hỏi: Bạn có muốn xem lại từng phòng trước khi nhắn không, và đã nhắn sai thì báo lại khách thế nào?
- **Đến mức bị phạt?** (nghiêm trọng): Phòng công nhân vẫn chưa đóng sau ngày 17. Không biết có phạt hay không, dễ thu sai. Cần hỏi: Phòng công nhân đóng sau ngày 17 thì xử lý thế nào?
- **Thu tiền mặt và ghi khoản thu** (nghiêm trọng): Em bạn ghi nhầm phòng hoặc số tiền, mà không được xóa khoản đã thu. Sổ thu lệch với tiền thật, có phòng bị nhắc hoặc phạt oan. Cần hỏi: Em bạn ghi nhầm thì ai được sửa và sửa thế nào?
- **Trả bằng cách nào?** (nên xem): Khách ở dãy của bạn trả tiền mặt. Sơ đồ không có chỗ ghi khoản này. Cần hỏi: Khách ở dãy của bạn có trả tiền mặt không?

## 6. Câu hỏi còn mở

- **Quan trọng.** Nhập nhầm số điện, ví dụ nhỏ hơn số tháng trước hoặc cao bất thường, thì app nên làm gì? Đã nhắn tiền rồi mới phát hiện thì sửa thế nào, có giữ lại số cũ không?
- **Quan trọng.** Khách vào giữa tháng: tiền phòng một ngày tính theo 30 ngày hay số ngày thật của tháng? Nước, rác và wifi tính đủ hay theo ngày?
- **Quan trọng.** Khách trả phòng giữa tháng thì tiền phòng, điện, nước, rác, wifi chốt thế nào?
- **Quan trọng.** Bạn muốn nhắn tiền phòng bằng cách nào và tin nhắn cần ghi những gì? Có cần app tự gửi không?
- **Quan trọng.** Có thu thêm khoản nào như phí xe không? Đồng hồ điện hỏng thì tính tiền điện ra sao?
- **Quan trọng.** Phòng công nhân đóng sau ngày 17 thì có phạt 50.000 đồng không, và nhắc từ ngày nào?
- **Quan trọng.** Khách đóng thiếu hoặc còn nợ thì có phạt không, số nợ có cộng sang tháng sau không?
- Bạn có muốn app tự nhắc khi gần hạn hoặc trễ, và nhắc cho bạn hay cho người thuê?
- **Quan trọng.** Em bạn thu thiếu, thu nhầm phòng hoặc ghi sai số tiền thì ai sửa và sửa thế nào?
- **Quan trọng.** Em bạn còn được làm và xem gì, ví dụ ghi số điện, xem dãy của bạn, miễn phạt? Bạn có muốn được báo khi em thu tiền không?
- **Quan trọng.** Chỗ trọ mạng yếu hoặc mất mạng thì em bạn có cần ghi thu tiền được không?
- **Quan trọng.** Bạn có muốn app lưu tình trạng phòng lúc nhận không? Nếu có thì lưu bằng ảnh hay ghi chữ, và người thuê có cần xác nhận không?
- **Quan trọng.** Đồ hư thêm trong lúc thuê thì trừ vào tiền cọc theo cách nào?
- Lúc nhận phòng quên ghi tình trạng thì khi trả cọc xử lý ra sao?

## 7. Giả định, chưa ai xác nhận

- 200.000 đồng một tháng là tổng chi phí dùng app, gồm cả phần của người em.
- Người em cũng dùng điện thoại để ghi tiền thu.

---
Làm theo skill miễn phí của Phúc NT · BA Zone: Ask Why, User Story & AC Writer, BPMN Assistant. https://github.com/phucnt-bazone-vietnam
