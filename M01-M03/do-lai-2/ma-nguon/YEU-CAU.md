# Yêu cầu

**khuyen-mai.js.** Mã không phân biệt hoa thường và khoảng trắng hai đầu, ở mọi chỗ dùng mã. Mã có hiệu lực từ 00:00 ngày bắt đầu đến hết ngày kết thúc. Các mã áp lần lượt theo thứ tự nhập, mã sau tính phần trăm trên số tiền còn lại. Đơn tối thiểu xét trên tiền hàng ban đầu. Tổng giảm của mọi mã không quá 50% tiền hàng ban đầu. Mỗi nhóm chỉ dùng một mã, là mã hợp lệ đầu tiên.

**thanh-toan.js.** Cùng khoá và cùng nội dung thì trả lại kết quả cũ. Cùng khoá mà khác nội dung (đơn, số tiền hoặc loại tiền) thì báo lỗi. Giao dịch thất bại thì khoá đó được dùng lại. Hoàn được nhiều lần, tổng không quá số đã trả. Phí 1,5%, làm tròn lên đến đồng, ít nhất 2000. Chỉ huỷ được khi đang chờ.

**dat-lich.js.** Hai lịch cùng phòng cách nhau ít nhất 15 phút, cả trước và sau. Huỷ trước giờ bắt đầu từ 24 giờ trở lên thì miễn phí. Lịch lặp hằng tháng đặt ngày 31 thì tháng ngắn lấy ngày cuối tháng, tháng dài lại về ngày 31. Khung trống đề xuất phải nằm trọn trong giờ mở cửa.

**csv.js.** Trường trong nháy kép được chứa dấu phẩy, xuống dòng và nháy kép viết đôi. Dòng kết thúc bằng LF hoặc CRLF. Bỏ dòng trống. Số viết kiểu Việt Nam: 1.234.567,5. Lỗi báo theo số dòng dữ liệu tính cả dòng tiêu đề, tiêu đề là dòng 1. Khi xuất, ô chữ bắt đầu bằng =, +, - hoặc @ được thêm dấu ' ở trước.

**han-muc.js.** Mỗi người tối đa N lượt trong 60 giây gần nhất, lượt cách đúng 60 giây không còn tính. Lượt bị từ chối không tính. Khi từ chối, trả số giây ngắn nhất phải chờ, làm tròn lên. Dọn người không có lượt nào trong 60 giây gần nhất. Gói pro có hạn mức gấp 5.

**cache.js.** Đầy thì bỏ mục hết hạn trước, không có thì bỏ mục lâu nhất chưa đọc. Đọc làm mới thứ tự nhưng không kéo dài hạn. Ghi lại khoá đang có thì không bỏ khoá khác. Số 0, chuỗi rỗng, false và null là giá trị hợp lệ. Nhiều lời gọi cùng lúc cho một khoá chỉ tạo một lần, tạo lỗi thì lần sau được tạo lại.

**bao-cao.js.** Ngày tính theo giờ Việt Nam (UTC+7), dù máy chủ đặt ở đâu. Tiền hoàn trừ vào ngày hoàn. Ngày không có đơn vẫn hiện số 0. Kỳ trước bằng 0 thì mức tăng là null. Bảng top N lấy đủ mọi người đồng hạng với người thứ N. Trung vị của số phần tử chẵn là trung bình hai số giữa.

**thong-bao.js.** Gửi lần đầu, lỗi thì gửi lại tối đa 3 lần, chờ 1, 2, 4 giây. Lỗi 4xx không gửi lại, trừ 429. Từ 22:00 đến trước 07:00 thì hoãn đến 07:00 gần nhất sắp tới, tin khẩn vẫn gửi ngay. Tin trùng cả người nhận lẫn loại trong 10 phút thì chỉ gửi một. Người đã tắt kênh thì không nhận, trừ tin bảo mật.
