# Shop Mây: khách tự huỷ đơn trên website

Khách tự huỷ được đơn trên website khi đơn chưa giao cho bên vận chuyển và phải chọn một lý do. Huỷ thành công thì hàng quay lại kho, khách nhận email xác nhận, đơn đã chuyển khoản được hoàn tiền. Nhân viên xem được danh sách đơn bị huỷ và lý do. Thời hạn hoàn tiền lấy theo tài liệu hiện hành shop-may/thanh-toan#2, còn phải xác nhận mốc tính.

## Mục tiêu, tác nhân và phạm vi

- Mục tiêu: khách tự huỷ được đơn trên website. Tác nhân: khách hàng (tự huỷ đơn) và nhân viên (xem danh sách đơn bị huỷ). _(BA1)_
- Phạm vi gồm: khách huỷ đơn, chọn lý do, hàng quay lại kho, email xác nhận, hoàn tiền, nhân viên xem danh sách. Yêu cầu gốc không nêu tính năng nào khác. _(BA8)_

## Yêu cầu và quy tắc nghiệp vụ

- Khách tự huỷ được đơn của mình trên website khi đơn chưa giao cho bên vận chuyển. Đơn đã giao cho bên vận chuyển thì khách không tự huỷ được. _(BA2, QT1)_
- Mỗi lần huỷ khách phải chọn một lý do. Chưa chọn lý do thì không được huỷ. _(BA3, QT2)_
- Đơn huỷ thành công thì hàng của đơn quay lại kho. _(BA4, QT3)_
- Đơn huỷ thành công thì khách nhận email xác nhận. _(BA5, QT4)_
- Đơn đã chuyển khoản mà bị huỷ thì khách được hoàn tiền. _(BA6, QT5)_
- Quy định đang áp dụng (tài liệu Thanh toán, shop-may/thanh-toan#2, ngày 2026-10-10): tiền được hoàn qua chuyển khoản trong 5 ngày làm việc kể từ khi shop nhận lại hàng. Cần xác nhận cách tính mốc này với đơn huỷ khi hàng chưa rời shop. _(QT6)_
- Nhân viên xem được danh sách đơn bị huỷ kèm lý do huỷ. _(BA7, QT7)_

## Tiêu chí chấp nhận

- AC-01 (ca đúng): Given đơn chưa giao cho bên vận chuyển, When khách chọn một lý do và huỷ đơn trên website, Then đơn được huỷ thành công. _(TC1)_
- AC-02 (ca từ chối): Given đơn đã giao cho bên vận chuyển, When khách yêu cầu huỷ đơn, Then hệ thống không cho huỷ; đơn không bị huỷ, không trả hàng về kho, không gửi email xác nhận huỷ, không hoàn tiền do huỷ. Câu thông báo cho khách: cần xác nhận. _(TC2)_
- AC-03 (ca biên): Given khách mở đơn khi đơn chưa giao cho bên vận chuyển nhưng đơn được giao trước lúc khách bấm xác nhận huỷ, When khách xác nhận huỷ, Then hệ thống kiểm tra trạng thái tại lúc xác nhận và từ chối huỷ. Thời điểm tính là đã giao: cần xác nhận. _(TC3)_
- AC-04 (ca lỗi): Given đơn chưa giao cho bên vận chuyển, When khách xác nhận huỷ mà chưa chọn lý do, Then đơn không được huỷ và không phát sinh trả hàng về kho, email xác nhận hay hoàn tiền. Danh sách lý do: cần xác nhận. _(TC4)_
- AC-05: Given đơn chưa giao cho bên vận chuyển và khách đã chọn lý do, When đơn được huỷ thành công, Then hàng của đơn quay lại kho và khách nhận email xác nhận. Cách ghi nhận hàng về kho, nội dung email và xử lý khi gửi email lỗi: cần xác nhận. _(TC5)_
- AC-06: Given đơn đã chuyển khoản và chưa giao cho bên vận chuyển, When đơn được huỷ thành công, Then khách được hoàn tiền qua chuyển khoản trong 5 ngày làm việc kể từ khi shop nhận lại hàng (thời hạn theo shop-may/thanh-toan#2). Cách tính mốc 'nhận lại hàng' khi hàng chưa rời shop: cần xác nhận. _(TC6)_
- AC-07 (ca không hoàn tiền): Given đơn chưa trả tiền và chưa giao cho bên vận chuyển, When đơn được huỷ thành công, Then không phát sinh hoàn tiền; đơn vẫn được huỷ, hàng quay lại kho và khách nhận email xác nhận. _(TC7)_
- AC-08: Given có đơn đã được khách huỷ thành công, When nhân viên mở danh sách đơn bị huỷ, Then danh sách có đơn đó kèm đúng lý do khách đã chọn. Quyền xem của nhân viên: cần xác nhận. _(TC8)_

## Câu hỏi còn mở

- Thời điểm và trạng thái nào được coi là đơn đã giao cho bên vận chuyển (nhân viên đổi trạng thái, bên vận chuyển nhận hàng hay mốc khác), và trạng thái này được cập nhật từ đâu?
- Đơn được giao cho bên vận chuyển đúng lúc khách bấm huỷ thì ưu tiên bên nào, và khách được báo gì?
- Đơn đã giao cho bên vận chuyển nhưng hệ thống chưa cập nhật trạng thái, khách đã huỷ thành công thì xử lý thế nào?
- Khách có cần đăng nhập để huỷ đơn không? Khách mua không đăng nhập hoặc không có tài khoản có tự huỷ được không, và xác minh đúng chủ đơn bằng cách nào?
- Khách được huỷ một phần đơn hay chỉ huỷ cả đơn?
- Danh sách lý do huỷ gồm những gì? Có lựa chọn 'Khác' cho khách tự nhập không?
- Hàng quay lại kho được cập nhật tồn kho tự động ngay khi huỷ, hay cần nhân viên kiểm tra trước?
- Mốc 5 ngày làm việc để hoàn tiền tính từ lúc nào với đơn huỷ khi hàng chưa rời shop: lúc huỷ thành công hay lúc kho xác nhận đã nhập lại hàng?
- Hoàn tiền làm tự động hay nhân viên làm thủ công?
- Tiền hoàn về tài khoản nào, và shop lấy thông tin tài khoản của khách bằng cách nào?
- Số tiền hoàn gồm những khoản nào, có gồm phí vận chuyển không, đơn có giảm giá thì có đúng là hoàn số tiền khách đã thực trả không?
- Đơn đã dùng mã giảm giá hoặc ưu đãi thì sau khi huỷ có trả lại mã cho khách không?
- Khách đã chuyển khoản nhưng shop chưa xác nhận nhận được tiền thì có cho huỷ không, và hoàn tiền thế nào nếu tiền về sau khi huỷ?
- Ngoài chuyển khoản, shop còn hình thức thanh toán nào khác không, và huỷ các đơn đó thì xử lý tiền ra sao?
- Email xác nhận cần có nội dung gì, và có cần báo riêng khi tiền đã được hoàn không?
- Nếu gửi email xác nhận thất bại hoặc chưa cập nhật được kho thì đơn có vẫn được coi là đã huỷ không?
- Khách bấm huỷ nhiều lần hoặc huỷ từ hai thiết bị cùng lúc thì có đảm bảo chỉ nhập kho, gửi email và hoàn tiền một lần không?
- Những nhân viên hoặc vai trò nào được xem danh sách đơn bị huỷ, và có cần lọc, tìm kiếm hay xuất dữ liệu không?
