# Đặt bánh trên web

Yêu cầu ban đầu: "Chị cần làm cái web cho khách tự đặt bánh, đỡ phải trả lời tin nhắn."

Bản nháp do AI soạn, BA cần đọc lại. Tổng số lượt hỏi khách: 4.

## 1. Hiểu nhu cầu

Chị muốn có web đặt bánh trước mùa 8 tháng 3, chi phí không quá 15 triệu, để khách tự đặt đúng quy tắc và bớt sai, sót đơn.

## 2. Điều khách đã nói

**Business: vì sao làm, đo bằng gì**
- Muốn giảm việc trả lời tin nhắn của khách đặt bánh. (khách nói: "đỡ phải trả lời tin nhắn")
- Vấn đề lớn nhất là làm sai và sót đơn. (khách nói: "Khổ nhất là sai với sót đơn.")
- Tháng rồi làm sai chữ trên bánh 2 lần, quên 1 đơn, phải đền tiền và bị chê trên mạng. (khách nói: "Tháng rồi chị làm sai chữ trên bánh 2 lần, quên mất 1 đơn, phải đền tiền rồi còn bị chê trên mạng.")
- Mong 7 trên 10 đơn được khách tự đặt trên web, không cần nhắn qua lại. (khách nói: "Chị mong 10 đơn thì được 7 đơn khách tự đặt trên web, chị khỏi phải nhắn qua lại.")
- Hay bị phàn nàn là bánh nhận về không giống ảnh mẫu. (khách nói: "Hay bị phàn nàn là bánh nhận về không giống ảnh mẫu")
- Chi phí không quá 15 triệu. (khách nói: "chi phí không quá 15 triệu")

**Stakeholder: ai cần gì**
- Việc báo giá do chị làm. (khách nói: "Báo giá thì chị làm")

**Functional: hệ thống làm gì, theo quy tắc nào**
- Khách hàng tự đặt bánh trên web (giải pháp chị đề xuất, cần kiểm chứng). (khách nói: "làm cái web cho khách tự đặt bánh")
- Khách phải cọc 50% thì mới làm bánh. (khách nói: "khách phải cọc 50% chị mới làm")
- Hủy trước giờ nhận dưới 24 tiếng thì mất cọc. (khách nói: "hủy trước giờ nhận dưới 24 tiếng là mất cọc")
- Bánh thường đặt trước ít nhất 1 ngày, bánh tạo hình 3D trước 3 ngày. (khách nói: "Bánh thường phải đặt trước ít nhất 1 ngày, bánh tạo hình 3D thì trước 3 ngày.")
- Giá tính theo cỡ và cốt bánh. (khách nói: "Giá tính theo cỡ và cốt bánh")
- Trang trí theo hình mẫu khách gửi thì phải xem ảnh mới báo giá. (khách nói: "trang trí theo hình mẫu khách gửi thì chị phải xem ảnh mới báo giá được")
- Khách quen lâu năm không phải cọc. (khách nói: "riêng khách quen lâu năm thì chị không bắt cọc")
- Khách bấm đồng ý bản mô tả trước khi làm bánh. (khách nói: "chị muốn khách bấm đồng ý bản mô tả trước khi làm")

**Non-functional: nhanh, an toàn, chịu tải tới đâu**
- Bếp có 2 thợ, làm nhiều nhất 45 bánh một ngày, quá thì ngưng nhận. (khách nói: "Bếp chị có 2 thợ, một ngày làm nhiều nhất 45 bánh, quá là phải ngưng nhận.")

**Transition: đi từ cách làm cũ sang cách mới ra sao**
- Hiện khách nhắn qua mạng xã hội hoặc gọi điện, chị chép đơn lên bảng trắng trong bếp. (khách nói: "Giờ khách nhắn qua mạng xã hội hoặc gọi điện, chị chép đơn lên tấm bảng trắng trong bếp.")
- Muốn xong trước mùa 8 tháng 3. (khách nói: "Chị muốn xong trước mùa 8 tháng 3")

## 3. User story và acceptance criteria

### US1. Khách tự đặt bánh trên web

**Là** khách muốn đặt bánh của tiệm, **tôi muốn** chọn bánh và giờ nhận rồi gửi đơn trên web, **để** đơn được ghi đúng, không sót, và chị bớt phải nhắn qua lại (mong 7 trên 10 đơn đặt trên web).

INVEST: I ✅ N ✅ V ✅ E ⚠ S ✅ T ✅. E: chưa rõ khách có cần đăng nhập và cách báo tin.

**AC1 (thường): Đặt bánh thường đúng hạn**
- **Given** Ngày nhận còn nhận đơn được
- **When** Khách đặt bánh thường trước giờ nhận ít nhất 1 ngày
- **Then** Web nhận đơn, kể cả đơn gấp đúng mức 1 ngày

**AC2 (lỗi): Đặt quá sát ngày nhận**
- **Given** Khách đang đặt bánh
- **When** Khách chọn bánh thường cách dưới 1 ngày hoặc bánh 3D cách dưới 3 ngày
- **Then** Web không nhận đơn với giờ nhận đó

**AC3 (biên): Đủ số bánh trong ngày**
- **Given** Một ngày đã đủ 45 bánh
- **When** Khách đặt thêm bánh cho ngày đó
- **Then** Web ngưng nhận cho ngày đó

**AC4 (thường): Giá theo cỡ và cốt bánh**
- **Given** Khách đang chọn bánh không theo hình mẫu riêng
- **When** Khách chọn cỡ và cốt bánh
- **Then** Giá được tính theo cỡ và cốt bánh đã chọn

**AC5 (biên): Thời hạn và chi phí làm web**
- **Given** Chị đặt làm web đặt bánh
- **When** Web được bàn giao
- **Then** Web xong trước mùa 8 tháng 3 với chi phí không quá 15 triệu

### US2. Báo giá và duyệt bản mô tả

**Là** chủ tiệm bánh, **tôi muốn** xem ảnh mẫu, báo giá và để khách đồng ý bản mô tả trước khi làm, **để** bớt làm sai và bớt bị phàn nàn bánh không giống ảnh mẫu.

INVEST: I ⚠ N ✅ V ✅ E ⚠ S ✅ T ✅. I: cần đơn từ US1. E: chưa rõ cách báo giá cho khách.

**AC6 (thường): Báo giá theo ảnh mẫu**
- **Given** Đơn có ảnh hình mẫu khách gửi
- **When** Chị xem ảnh và nhập giá
- **Then** Đơn có giá do chị báo

**AC7 (thường): Khách đồng ý bản mô tả**
- **Given** Đơn đã có bản mô tả bánh
- **When** Khách bấm đồng ý
- **Then** Đơn được ghi là đã đồng ý và được phép làm khi đủ điều kiện cọc

**AC8 (lỗi): Chưa đồng ý thì chưa làm**
- **Given** Khách chưa bấm đồng ý bản mô tả
- **When** Xem đơn để làm bánh
- **Then** Đơn chưa được đưa vào làm

### US3. Đặt cọc và hủy đơn

**Là** chủ tiệm bánh, **tôi muốn** chỉ làm bánh khi đơn đã đủ điều kiện cọc và xử lý hủy muộn theo quy tắc, **để** không mất tiền vì đơn bỏ ngang.

INVEST: I ⚠ N ✅ V ✅ E ⚠ S ✅ T ✅. I: cần giá từ US1 hoặc US2. E: chưa rõ cách nhận cọc.

**AC9 (thường): Cọc 50% rồi mới làm**
- **Given** Đơn của khách thường đã có giá
- **When** Khách cọc 50%
- **Then** Đơn được ghi đã cọc và được làm

**AC10 (lỗi): Chưa cọc thì không làm**
- **Given** Đơn của khách thường chưa cọc
- **When** Xem đơn để làm bánh
- **Then** Đơn chưa được làm

**AC11 (biên): Khách quen được miễn cọc**
- **Given** Đơn của khách quen lâu năm
- **When** Chị nhận đơn
- **Then** Đơn được làm mà không bắt cọc

**AC12 (biên): Hủy muộn**
- **Given** Đơn đã cọc
- **When** Khách hủy khi còn dưới 24 tiếng trước giờ nhận
- **Then** Khách mất cọc

## 4. Quy trình

![Quy trình](quy-trinh.svg)

Mở bằng [bpmn.io](https://demo.bpmn.io): [quy-trinh.bpmn](quy-trinh.bpmn). Mở bằng draw.io: [quy-trinh.drawio](quy-trinh.drawio).

Script của skill báo: `xsd=skipped errors=0 warnings=0 layout=0`. Chưa kiểm theo XSD của OMG.

## 5. Lỗ hổng còn lại của quy trình

- **Chờ khách đồng ý bản mô tả** (nghiêm trọng): Khách không đồng ý hoặc không trả lời. Đơn đứng mãi, chị không biết có nên giữ chỗ hay làm. Cần hỏi: Khi chị nghĩ xong: chờ khách bao lâu, quá hạn thì hủy đơn hay nhắc lại?
- **Nhận cọc 50%** (nghiêm trọng): Khách đã đồng ý nhưng không chuyển cọc. Đơn treo và có thể chiếm chỗ trong 45 bánh của ngày. Cần hỏi: Ai xác nhận tiền cọc và khách phải cọc trong bao lâu?
- **Làm bánh** (nghiêm trọng): Khách hủy khi bánh chưa bắt đầu làm, ví dụ đang chờ cọc. Sơ đồ chỉ nhận hủy lúc đang làm, nên đơn đã hủy vẫn có thể được làm. Cần hỏi: Khách hủy sớm hơn 24 tiếng thì cọc trả lại thế nào?
- **Bánh đã làm xong** (nghiêm trọng): Khách không đến nhận bánh. Không rõ phần tiền còn lại và tiền cọc, chị dễ bị thiệt. Cần hỏi: Khách trả phần còn lại lúc nào, không đến nhận thì xử lý sao?
- **Xem ảnh mẫu và báo giá** (nên xem): Có đơn cần báo giá mà chị chưa thấy, nhất là đơn đặt trước 1 ngày. Báo giá trễ, khách không kịp chốt, dễ sót đơn. Cần hỏi: Chị muốn được báo bằng cách nào và báo giá trong bao lâu?

## 6. Câu hỏi còn mở

- **Quan trọng.** Chị cần xem đơn thế nào để không sót, ví dụ danh sách bánh theo ngày nhận? Báo cho chị khi có đơn mới bằng cách nào?
- **Quan trọng.** Khách gõ sai chữ ghi trên bánh thì chị muốn chặn hay cho sửa bằng cách nào?
- **Quan trọng.** 45 bánh tính theo ngày nhận hay ngày làm? Đơn nhận qua điện thoại, tin nhắn có tính chung vào 45 bánh không?
- **Quan trọng.** Khách đặt trên web có cần đăng nhập không, và cần để lại thông tin gì?
- **Quan trọng.** Khách không đồng ý giá hoặc bản mô tả, hoặc không trả lời, thì đơn xử lý thế nào và giữ chỗ bao lâu?
- **Quan trọng.** Khách muốn đổi chữ, mẫu, cỡ hay giờ nhận sau khi đã đồng ý thì cho đổi tới lúc nào, có phải đồng ý lại và tính tiền chênh không?
- **Quan trọng.** Bánh theo mẫu chờ báo giá có được giữ chỗ trong 45 bánh của ngày không?
- **Quan trọng.** Khách chuyển cọc bằng cách nào, phải cọc trong bao lâu, và ai xác nhận đã nhận tiền?
- **Quan trọng.** Khách hủy sớm hơn 24 tiếng thì cọc trả lại thế nào? Khách quen không cọc mà hủy muộn thì sao?
- **Quan trọng.** Khách không đến nhận, hoặc chị hết nguyên liệu không làm được, thì tiền cọc và phần còn lại xử lý ra sao?
- **Quan trọng.** Ai quyết định và đánh dấu khách nào là khách quen lâu năm?
- **Quan trọng.** 2 thợ được xem hay sửa gì trên đơn, và trong bếp xem bằng máy gì?

## 7. Giả định, chưa ai xác nhận

- 15 triệu là chi phí làm web, chưa rõ có gồm phí duy trì hằng tháng.
- Đơn qua điện thoại và mạng xã hội vẫn còn sau khi có web.

---
Làm theo skill miễn phí của Phúc NT · BA Zone: Ask Why, User Story & AC Writer, BPMN Assistant. https://github.com/phucnt-bazone-vietnam
