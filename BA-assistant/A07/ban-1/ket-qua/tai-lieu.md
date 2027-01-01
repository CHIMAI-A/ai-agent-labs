# Khách tự huỷ đơn trên website Shop Mây

Khách tự huỷ được đơn trên website khi đơn chưa giao cho bên vận chuyển và phải chọn lý do. Huỷ xong thì hàng quay lại kho, khách nhận email xác nhận, đơn đã chuyển khoản được hoàn tiền. Nhân viên xem được đơn bị huỷ và lý do.

## Phạm vi và bên liên quan

- Phạm vi: khách tự huỷ đơn trên website (chọn lý do, hàng quay lại kho, email xác nhận, hoàn tiền đơn đã chuyển khoản) và nhân viên xem đơn bị huỷ kèm lý do. _(BA8)_
- Bên liên quan: Shop Mây, khách hàng, nhân viên, bên vận chuyển. _(BA1)_

## User story

- Là khách hàng, tôi muốn tự huỷ đơn trên website khi đơn chưa giao cho bên vận chuyển và chọn một lý do. _(BA2)_
- Là khách hàng đã chuyển khoản, tôi muốn được hoàn tiền khi huỷ đơn. _(BA5)_
- Là khách hàng, tôi muốn nhận email xác nhận sau khi huỷ đơn. _(BA6)_
- Là nhân viên, tôi muốn xem danh sách đơn bị huỷ kèm lý do. _(BA7)_

## Luồng

- Luồng chính: khách yêu cầu huỷ; hệ thống kiểm tra đơn chưa giao cho bên vận chuyển; khách chọn lý do; đơn được huỷ; hàng quay lại kho; khách nhận email xác nhận; đơn đã chuyển khoản thì hoàn tiền. _(BA3)_
- Nhánh không huỷ được: đơn đã giao cho bên vận chuyển, hoặc khách không chọn lý do. _(BA4)_

## Quy tắc nghiệp vụ

- Đơn chưa giao cho bên vận chuyển thì khách được tự huỷ. _(QT1)_
- Đơn đã giao cho bên vận chuyển thì khách không huỷ được. _(QT2)_
- Mỗi lần huỷ khách phải chọn một lý do. _(QT3)_
- Đơn được huỷ thì hàng quay lại kho. _(QT4)_
- Đơn được huỷ thì khách nhận email xác nhận. _(QT5)_
- Đơn bị huỷ đã chuyển khoản thì khách được hoàn tiền. _(QT6)_
- Nhân viên xem được danh sách đơn bị huỷ và lý do. _(QT8)_
- Chưa xác nhận (không có trong yêu cầu): hoàn tiền qua chuyển khoản trong 5 ngày làm việc kể từ khi shop nhận lại hàng. _(QT7)_

## Acceptance criteria

- Khi khách yêu cầu huỷ, nếu đơn chưa giao cho bên vận chuyển và đã chọn lý do, thì đơn được huỷ. _(TC1)_
- Khi khách yêu cầu huỷ, nếu đơn đã giao cho bên vận chuyển, thì đơn không được huỷ. _(TC2)_
- Khi khách xác nhận huỷ, nếu không chọn lý do, thì đơn không được huỷ. _(TC3)_
- Khi huỷ thành công, hàng quay lại kho. _(TC4)_
- Khi huỷ thành công, khách nhận email xác nhận. _(TC5)_
- Khi huỷ thành công, nếu đơn đã chuyển khoản, thì khách được hoàn tiền. _(TC6)_
- Khi huỷ thành công, nếu đơn chưa chuyển khoản, thì không phát sinh hoàn tiền. _(TC7)_
- Khi nhân viên mở danh sách đơn bị huỷ, nếu có đơn đã huỷ, thì thấy các đơn đó kèm lý do. _(TC8)_

## Câu hỏi còn mở

- Quy tắc hoàn tiền trong 5 ngày làm việc kể từ khi shop nhận lại hàng không có trong yêu cầu: nguồn ở đâu, có áp dụng không? Nếu áp dụng thì mốc 'nhận lại hàng' là lúc nào khi hàng chưa rời shop?
- Hoàn tiền tự động hay nhân viên làm tay, ai làm, thời hạn bao lâu, hoàn bao nhiêu và về đâu?
- Hệ thống xác định đơn đã giao cho bên vận chuyển dựa vào trạng thái nào, tại thời điểm nào?
- Danh sách lý do huỷ gồm những gì, có cho khách tự nhập lý do khác không?
- Khi không huỷ được (đơn đã giao hoặc chưa chọn lý do), website hiển thị gì và khách có cách xử lý nào khác?
- Còn hình thức thanh toán nào ngoài chuyển khoản, các đơn đó xử lý hoàn tiền thế nào?
- Đơn đã dùng khuyến mãi khi huỷ thì số tiền hoàn và mã giảm giá xử lý thế nào?
- Hàng quay lại kho được cập nhật tự động hay cần nhân viên xác nhận, tồn kho cập nhật thế nào khi hàng chưa xuất kho?
- Khách có được huỷ một phần đơn không?
- Khách chưa đăng nhập có tự huỷ được không, xác nhận chủ đơn bằng cách nào?
- Nhân viên nào được xem danh sách đơn bị huỷ, có cần lọc hay tìm kiếm không?
