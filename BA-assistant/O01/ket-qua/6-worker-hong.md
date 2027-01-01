# Thanh toán bằng ví điện tử, Shop Mây

Bổ sung thanh toán bằng ví điện tử cho đơn từ 50.000 đồng; thanh toán không thành công thì giữ đơn 15 phút. Phần quy tắc nghiệp vụ (agent quy_tac) bị hỏng nên còn thiếu.

## Phạm vi và người dùng

- Khách hàng thanh toán đơn, Shop Mây nhận thanh toán. Thêm ví điện tử cho đơn từ 50.000 đồng; hiện shop mới nhận tiền mặt khi giao và chuyển khoản ngân hàng. _(BA1)_

## User story

- Là khách hàng, tôi muốn trả bằng ví điện tử cho đơn từ 50.000 đồng. _(BA2)_
- Là khách hàng, tôi muốn đơn được giữ 15 phút khi thanh toán bằng ví không thành công. _(BA5)_

## Luồng

- Luồng chính: khách có đơn từ 50.000 đồng, chọn ví điện tử, thực hiện thanh toán, thanh toán thành công. _(BA3)_
- Nhánh thất bại: thanh toán không thành công thì đơn được giữ 15 phút. _(BA4)_

## Acceptance criteria

- Khi thanh toán bằng ví thành công cho đơn từ 50.000 đồng, đơn được ghi nhận đã thanh toán bằng ví điện tử. _(TC1)_
- Nếu đơn đúng bằng 50.000 đồng thì dùng được ví điện tử. _(TC2)_
- Nếu đơn dưới 50.000 đồng thì không dùng được ví điện tử. _(TC3)_
- Nếu đơn dưới 50.000 đồng thì khách vẫn chọn được tiền mặt khi giao hoặc chuyển khoản. _(TC4)_
- Khi thanh toán không thành công, đơn được giữ 15 phút. _(TC5)_
- Khi chưa quá 15 phút, đơn vẫn đang được giữ. _(TC6)_
- Khi đã quá 15 phút mà chưa thanh toán được, đơn không còn được giữ. _(TC7)_

## Câu hỏi còn mở

- Shop nhận những ví điện tử nào?
- 50.000 đồng tính trên tiền hàng hay tổng đơn, trước hay sau giảm giá, có gồm phí giao hàng không?
- Đơn dưới 50.000 đồng thì lựa chọn ví hiển thị thế nào?
- Trong 15 phút giữ đơn, khách có được thử lại hoặc đổi sang tiền mặt, chuyển khoản không?
- 15 phút tính từ thời điểm nào và hết hạn thì đơn xử lý ra sao?
- Thế nào là thanh toán không thành công, kể cả khi không nhận được phản hồi từ ví?
- 15 phút giữ đơn có áp dụng cho chuyển khoản không thành công hay chỉ ví điện tử?
- Khách đã bị trừ tiền nhưng đơn báo thất bại thì ai xử lý và hoàn thế nào?
- Khách và shop nhận thông báo gì khi thanh toán thành công hoặc thất bại?

## Phần chưa có

- quy_tac (xác định quy tắc nghiệp vụ)
