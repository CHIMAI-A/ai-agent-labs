# Sửa lỗi bấm Đặt hàng hai lần ra hai đơn

Khách bấm Đặt hàng hai lần thì tạo ra hai đơn giống nhau, trong khi chỉ được một đơn. Lỗi ảnh hưởng đến đặt hàng, kho, thanh toán, dữ liệu đơn và khách.

## Phần bị ảnh hưởng

- Chức năng tiếp nhận đặt hàng đang tạo hai đơn cho một lần mua khi khách bấm hai lần. _(AH1)_
- Kho: có thể giữ hoặc trừ tồn hai lần, đóng gói và giao hai lần. _(AH2)_
- Thanh toán: khách có thể bị thu hoặc yêu cầu trả cho cả hai đơn, dẫn tới phải hoàn tiền. _(AH3)_
- Đơn trùng đã tạo cần rà soát và xử lý vì số đơn, doanh thu có thể bị tính thừa. _(AH4)_
- Khách có thể nhận hai kiện hàng hoặc hai thông báo và phải liên hệ shop để huỷ. _(AH5)_

## Acceptance criteria

- Khi khách bấm Đặt hàng một lần, nếu đơn hợp lệ, thì đúng một đơn được tạo. _(TC1)_
- Khi khách bấm Đặt hàng hai lần cho cùng một đơn, thì chỉ một đơn được tạo. _(TC2)_
- Khi khách bấm nhiều hơn hai lần liên tiếp cho cùng một đơn, thì vẫn chỉ một đơn được tạo. _(TC3)_
- Khi khách bấm lại trong lúc lần trước chưa xử lý xong, thì không có đơn thứ hai. _(TC4)_

## Câu hỏi còn mở

- Đơn trùng đã tạo có bao nhiêu, trong khoảng thời gian nào, xử lý thế nào và ai xử lý?
- Shop có thanh toán trực tuyến không, đơn trùng có bị thu tiền hai lần không?
- Kho giữ hoặc trừ tồn tại thời điểm nào?
- Khách cố ý đặt thêm một đơn giống hệt thì có cho phép không, phân biệt với bấm trùng bằng cách nào?
- Nếu lần bấm đầu lỗi và không tạo được đơn thì khách bấm lại có đặt được không và thấy thông báo gì?
- Sau khi bấm lần đầu, nút Đặt hàng hiển thị thế nào?
