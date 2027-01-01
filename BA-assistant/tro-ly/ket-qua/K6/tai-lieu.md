# Điểm danh và theo dõi số buổi

Yêu cầu ban đầu: "Anh muốn có phần mềm điểm danh bằng quét mã cho học viên."

Bản nháp do AI soạn, BA cần đọc lại. Tổng số lượt hỏi khách: 4.

## 1. Hiểu nhu cầu

Anh muốn số buổi của mỗi bé được ghi đúng, phụ huynh tự xem được, và có nhắc khi còn 2 buổi để tăng số học viên đăng ký tiếp từ khoảng 60% lên 75%.

## 2. Điều khách đã nói

**Business: vì sao làm, đo bằng gì**
- Phụ huynh hay cãi con còn buổi học trong khi sổ giáo viên ghi đã hết. (khách nói: "phụ huynh hay cãi con còn buổi học, trong khi sổ của giáo viên ghi đã hết")
- Muốn phụ huynh tự xem số buổi còn lại, để lễ tân bớt khoảng 20 cuộc gọi mỗi ngày. (khách nói: "Anh muốn phụ huynh tự xem được con còn mấy buổi, để lễ tân bớt khoảng 20 cuộc gọi mỗi ngày.")
- Hiện khoảng 60% học viên đăng ký tiếp, anh muốn lên 75%. (khách nói: "giờ chỉ khoảng 60% học viên đăng ký tiếp, anh muốn lên 75%")

**Stakeholder: ai cần gì**
- Học viên phần lớn 5 đến 12 tuổi. (khách nói: "phần lớn 5 đến 12 tuổi")
- Giáo viên hằng tháng hay thắc mắc thiếu ca. (khách nói: "tháng nào cũng có người thắc mắc thiếu ca")

**Functional: hệ thống làm gì, theo quy tắc nào**
- Điểm danh học viên bằng cách quét mã (giải pháp anh đề xuất, cần kiểm chứng). (khách nói: "phần mềm điểm danh bằng quét mã cho học viên")
- Mỗi giáo viên chỉ kèm tối đa 8 bé một ca vì an toàn. (khách nói: "mỗi giáo viên chỉ được kèm tối đa 8 bé một ca cho an toàn")
- Lương giáo viên tính theo số ca dạy thật, 150.000 đồng một ca. (khách nói: "Số ca còn dùng tính lương giáo viên, 150.000 đồng một ca dạy thật")
- Một khóa 12 buổi, học tối đa 2 tháng, quá hạn mất các buổi còn lại. (khách nói: "Một khóa có 12 buổi, học trong tối đa 2 tháng, quá hạn thì mất các buổi còn lại.")
- Nghỉ báo trước 4 tiếng được học bù, mỗi khóa tối đa 3 buổi. (khách nói: "Nghỉ mà báo trước 4 tiếng thì được học bù, mỗi khóa tối đa 3 buổi.")
- Mưa có sấm sét thì hủy ca, buổi đó không bị trừ. (khách nói: "Mưa có sấm sét thì hủy ca, buổi đó không bị trừ.")
- Bé có giấy bác sĩ được bảo lưu khóa tối đa 3 tháng. (khách nói: "Bé có giấy bác sĩ thì được bảo lưu khóa tối đa 3 tháng.")
- Nhắc khi bé còn 2 buổi. (khách nói: "Anh cũng muốn nhắc khi còn 2 buổi")

**Non-functional: nhanh, an toàn, chịu tải tới đâu**
- Quy mô: 6 giáo viên, khoảng 180 học viên. (khách nói: "Bên anh có 6 giáo viên, khoảng 180 học viên")
- Trẻ không có điện thoại và tay hay ướt, nên mã phải do lễ tân hoặc phụ huynh cầm. (khách nói: "trẻ con không có điện thoại, tay lại hay ướt, nên mã phải do lễ tân hoặc phụ huynh cầm")

**Transition: đi từ cách làm cũ sang cách mới ra sao**
- Hiện giáo viên điểm danh trên giấy, cuối tuần lễ tân nhập vào bảng tính. (khách nói: "Hiện giáo viên điểm danh trên giấy, cuối tuần lễ tân mới nhập vào bảng tính.")

## 3. User story và acceptance criteria

### US1. Điểm danh bằng quét mã

**Là** lễ tân trung tâm, **tôi muốn** quét mã của bé để ghi có mặt trong ca, **để** số buổi và số ca được ghi ngay, không phải đợi cuối tuần nhập lại.

INVEST: I ✅ N ✅ V ✅ E ⚠ S ✅ T ✅. E: chưa rõ thiết bị quét, mạng và cách xử lý trục trặc.

**AC1 (thường): Quét mã ghi có mặt**
- **Given** Bé đến ca học, mã do lễ tân hoặc phụ huynh cầm
- **When** Lễ tân quét mã của bé
- **Then** Bé được ghi có mặt trong ca đó

**AC2 (biên): Ca đã đủ 8 bé**
- **Given** Ca của một giáo viên đã có 8 bé
- **When** Thêm một bé vào ca đó
- **Then** Bé thứ 9 không được xếp vào giáo viên đó

### US2. Tính số buổi còn lại theo quy tắc khóa

**Là** quản lý trung tâm, **tôi muốn** số buổi của mỗi bé được trừ, học bù và bảo lưu đúng quy tắc, **để** không còn cãi nhau về số buổi.

INVEST: I ⚠ N ✅ V ✅ E ⚠ S ✅ T ✅. I: cần dữ liệu điểm danh từ US1. E: chưa rõ ai duyệt và một số trường hợp biên.

**AC3 (thường): Khóa 12 buổi**
- **Given** Bé đăng ký một khóa
- **When** Bé học một buổi
- **Then** Số buổi còn lại của khóa 12 buổi giảm 1

**AC4 (biên): Quá hạn 2 tháng**
- **Given** Khóa còn buổi chưa học và không được bảo lưu
- **When** Đã quá 2 tháng
- **Then** Các buổi còn lại bị mất

**AC5 (thường): Nghỉ có báo trước được học bù**
- **Given** Bé dùng chưa đủ 3 buổi học bù trong khóa
- **When** Phụ huynh báo nghỉ trước giờ học 4 tiếng
- **Then** Bé được học bù buổi đó

**AC6 (lỗi): Hết lượt học bù**
- **Given** Bé đã dùng đủ 3 buổi học bù trong khóa
- **When** Phụ huynh báo nghỉ thêm
- **Then** Không được thêm buổi học bù

**AC7 (biên): Hủy ca do sấm sét**
- **Given** Trời mưa có sấm sét
- **When** Ca học bị hủy
- **Then** Các bé trong ca không bị trừ buổi

**AC8 (biên): Bảo lưu có giấy bác sĩ**
- **Given** Bé có giấy bác sĩ
- **When** Trung tâm bảo lưu khóa
- **Then** Khóa được bảo lưu tối đa 3 tháng

### US3. Phụ huynh xem buổi và được nhắc

**Là** phụ huynh của học viên, **tôi muốn** tự xem con còn mấy buổi và được nhắc khi gần hết, **để** khỏi phải gọi lễ tân và kịp đăng ký khóa tiếp.

INVEST: I ⚠ N ✅ V ✅ E ⚠ S ✅ T ✅. I: cần số buổi từ US2. E: chưa rõ cách phụ huynh truy cập và nhận nhắc.

**AC9 (thường): Xem số buổi còn lại**
- **Given** Phụ huynh có con đang học
- **When** Phụ huynh mở xem
- **Then** Thấy con còn mấy buổi

**AC10 (biên): Nhắc khi còn 2 buổi**
- **Given** Bé đang còn nhiều hơn 2 buổi
- **When** Số buổi giảm còn 2
- **Then** Có nhắc để đăng ký khóa tiếp, nhằm nâng tỷ lệ đăng ký tiếp từ khoảng 60% lên 75%

### US4. Đếm ca dạy để tính lương

**Là** người tính lương của trung tâm, **tôi muốn** có số ca dạy thật của từng giáo viên, **để** tính đúng lương và bớt thắc mắc thiếu ca.

INVEST: I ⚠ N ✅ V ✅ E ⚠ S ✅ T ✅. I: cần dữ liệu điểm danh. E: chưa định nghĩa thế nào là ca dạy thật.

**AC11 (thường): Đếm ca và tính lương**
- **Given** Giáo viên đã dạy các ca trong tháng
- **When** Xem số ca để tính lương
- **Then** Có số ca dạy thật, mỗi ca 150.000 đồng

## 4. Quy trình

![Quy trình](quy-trinh.svg)

Mở bằng [bpmn.io](https://demo.bpmn.io): [quy-trinh.bpmn](quy-trinh.bpmn). Mở bằng draw.io: [quy-trinh.drawio](quy-trinh.drawio).

Script của skill báo: `xsd=skipped errors=0 warnings=0 layout=0`. Chưa kiểm theo XSD của OMG.

## 5. Lỗ hổng còn lại của quy trình

- **Ghi có mặt và trừ buổi** (nghiêm trọng): Bé đã hết buổi hoặc quá 2 tháng mà vẫn đến và được quét mã. Số buổi sai, phụ huynh và trung tâm lại cãi nhau. Cần hỏi: Bé hết buổi hoặc quá hạn mà vẫn đến thì cho học hay không?
- **Quét mã của bé** (nghiêm trọng): Quên mã, mất mạng, quét hai lần hoặc quét nhầm bé. Thiếu buổi hoặc trừ hai lần, số ca tính lương cũng lệch. Cần hỏi: Khi quét trục trặc thì ghi bằng cách nào và ai được sửa?
- **Bé có đến?** (nghiêm trọng): Bé nghỉ không báo, báo trễ dưới 4 tiếng hoặc hết lượt học bù. Sơ đồ dừng ở không được học bù, không rõ có trừ buổi và có đếm ca cho giáo viên không. Cần hỏi: Bé nghỉ mà không được học bù thì có bị trừ buổi không?
- **Đếm ca dạy của giáo viên** (nghiêm trọng): Ca không bé nào đến hoặc có giáo viên dạy thay. Ca bị đếm thiếu hoặc đếm sai người, sai lương. Cần hỏi: Thế nào là một ca dạy thật và ai xác nhận giáo viên đã dạy?
- **Mưa có sấm sét?** (nên xem): Ca bị hủy nhưng phụ huynh chưa biết, vẫn đưa bé tới. Phụ huynh gọi hỏi, lễ tân thêm việc. Cần hỏi: Ai quyết định hủy ca và báo phụ huynh bằng cách nào?

## 6. Câu hỏi còn mở

- **Quan trọng.** Quên mang mã, quét hai lần hoặc mất mạng thì điểm danh thế nào?
- **Quan trọng.** Bé đã hết buổi hoặc quá hạn mà vẫn đến thì cho học hay không?
- **Quan trọng.** Ai được sửa điểm danh sai, sửa trong bao lâu, có cần ghi lý do không?
- **Quan trọng.** Nghỉ không báo, báo trễ dưới 4 tiếng hoặc đến trễ thì có bị trừ buổi không?
- **Quan trọng.** Buổi học bù phải học trong hạn nào, thời gian bảo lưu có cộng thêm vào hạn 2 tháng không?
- **Quan trọng.** Ai duyệt học bù, bảo lưu và ai hủy ca vì mưa sấm sét?
- **Quan trọng.** Phụ huynh xem bằng cách nào, đăng nhập ra sao, và làm sao để chỉ thấy con mình?
- **Quan trọng.** Nhắc còn 2 buổi gửi cho ai, bằng cách nào? Có cần báo khi sắp hết hạn 2 tháng không?
- **Quan trọng.** Phụ huynh cho rằng số buổi hiển thị sai thì khiếu nại và xử lý thế nào?
- **Quan trọng.** Thế nào là một ca dạy thật, ví dụ ca bị hủy vì sấm sét, ca không có bé nào đến hay dạy thay có được tính không?
- **Quan trọng.** Giáo viên thắc mắc thiếu ca thì ai kiểm tra, sửa thế nào? Giáo viên có được xem số ca của mình không?

## 7. Giả định, chưa ai xác nhận

- Lời nhắc khi còn 2 buổi gửi cho phụ huynh.
- Mỗi bé có một mã riêng do trung tâm cấp.

---
Làm theo skill miễn phí của Phúc NT · BA Zone: Ask Why, User Story & AC Writer, BPMN Assistant. https://github.com/phucnt-bazone-vietnam
