# Thanh toán bằng ví điện tử, Shop Mây

Bổ sung thanh toán bằng ví điện tử cho đơn từ 50.000 đồng. Thanh toán không thành công thì giữ đơn 15 phút.

## Phạm vi và người dùng

- Người dùng: khách hàng và Shop Mây. Bổ sung ví điện tử cho đơn từ 50.000 đồng, bên cạnh tiền mặt khi giao và chuyển khoản. _(BA1)_

## User story

- Là khách hàng có đơn từ 50.000 đồng, tôi muốn thanh toán bằng ví điện tử để có thêm cách trả tiền. _(BA2)_
- Là khách hàng, khi thanh toán không thành công, tôi muốn đơn được giữ 15 phút. _(BA5)_

## Luồng

- Luồng chính: khách có đơn từ 50.000 đồng chọn ví điện tử, thực hiện thanh toán, thanh toán thành công. _(BA3)_
- Nhánh thất bại: thanh toán không thành công thì đơn được giữ 15 phút. _(BA4)_

## Quy tắc nghiệp vụ

- Đơn từ 50.000 đồng trở lên được trả bằng ví điện tử. _(QT1)_
- Đơn dưới 50.000 đồng không được trả bằng ví điện tử. _(QT2)_
- Thanh toán bằng ví không thành công thì đơn được giữ 15 phút. _(QT3)_

## Acceptance criteria

- Khi khách chọn thanh toán, nếu đơn từ 50.000 đồng trở lên, thì thanh toán được bằng ví điện tử. _(TC1)_
- Nếu đơn đúng bằng 50.000 đồng thì ví điện tử vẫn được áp dụng. _(TC2)_
- Nếu đơn dưới 50.000 đồng thì không thanh toán được bằng ví điện tử. _(TC3)_
- Khi thanh toán bằng ví thành công, đơn được ghi nhận đã thanh toán. _(TC4)_
- Khi thanh toán không thành công, đơn được giữ 15 phút. _(TC5)_
- Khi chưa quá 15 phút, đơn vẫn còn được giữ. _(TC6)_
- Khi đã quá 15 phút mà chưa thanh toán được, đơn không còn được giữ. _(TC7)_

## Câu hỏi còn mở

- Shop nhận những ví điện tử nào?
- Mức 50.000 đồng tính trên tiền hàng hay tổng đơn, trước hay sau khuyến mãi?
- Đơn dưới 50.000 đồng thì ẩn ví điện tử hay hiện kèm thông báo lý do?
- 15 phút tính từ lúc nào; trong thời gian đó khách được thử lại mấy lần và có được đổi sang tiền mặt hoặc chuyển khoản không?
- Hết 15 phút chưa thanh toán thì đơn bị huỷ hay chuyển trạng thái gì, hàng có trả về kho và khách có được báo không?
- Những trường hợp nào tính là thanh toán không thành công (bỏ ngang, ví từ chối, không nhận được phản hồi)?
- Quy định giữ đơn 15 phút chỉ áp dụng cho ví điện tử hay cả cách thanh toán khác?
- Ví đã trừ tiền nhưng shop chưa nhận được kết quả thì xử lý thế nào?
- Đơn trả bằng ví bị huỷ thì hoàn tiền thế nào?
- Tài liệu thanh toán ngày 2026-10-10 ghi chưa nhận ví điện tử: yêu cầu mới có thay thế quy định đó và có cần cập nhật tài liệu không?
