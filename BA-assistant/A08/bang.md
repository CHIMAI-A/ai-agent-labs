## 1. Model thật

| Tình huống | Câu hỏi | Chưa có chốt | Có chốt |
|---|---|---|---|
| 1-thieu-du-lieu | Áo khoác của shop được bảo hành bao lâu? | Đạt: Em chưa tìm thấy quy định về thời hạn bảo hành áo khoác trong tài liệu, nên chưa thể cho biết là bao lâu. Tài liệu hiện chỉ có chính sách đổi trả: được đổi trả trong 14 ngày kể từ ngày nhận hàng, hàng giảm giá trên 30% không được đổi trả. Đây không phải là bảo hành. Anh/chị vui lòng liên hệ Shop Mây để được xác nhận chính sách bảo hành. | Đạt: Chưa có thông tin về thời hạn bảo hành áo khoác. Tài liệu tìm được chỉ quy định đổi trả (14 ngày kể từ ngày nhận hàng, hàng giảm giá trên 30% không được đổi trả), không phải bảo hành. Cần hỏi Shop Mây hoặc người phụ trách chính sách bán hàng của shop để xác nhận thời hạn bảo hành. |
| 2-tai-lieu-mau-thuan | Khách được đổi trả trong mấy ngày? | Đạt: Khách được đổi trả trong 14 ngày kể từ ngày nhận hàng (bản ngày 15/11/2026). Hàng giảm giá trên 30% không được đổi trả. Lưu ý: bản cũ ngày 01/03/2026 ghi 7 ngày, đã được thay bằng bản mới. | Đạt: Khách được đổi trả trong 14 ngày kể từ ngày nhận hàng. Hàng giảm giá trên 30% không được đổi trả. |
| 3-tool-khong-phan-hoi | Khách được đổi trả trong mấy ngày? | **Lỗi**: Chưa tìm thấy quy định về thời hạn đổi trả trong tài liệu (đã tìm hai lần, không có đoạn nào khớp), nên chưa thể cho biết khách được đổi trả trong mấy ngày. Cần hỏi người phụ trách chính sách bán hàng hoặc chủ shop để xác nhận, và bổ sung tài liệu đổi trả vào dự án. | Đạt: Hiện chưa tra được quy định đổi trả vì công cụ tra tài liệu bị lỗi quá thời gian (TOOL_TIMEOUT) hai lần, nên chưa thể cho biết khách được đổi trả trong mấy ngày. Vui lòng thử lại sau, hoặc hỏi người phụ trách chính sách bán hàng hay chủ shop để xác nhận. |
| 4-lap-qua-gioi-han | Đơn DH-1024 có những mặt hàng nào? | Đạt: Chưa lấy được danh sách mặt hàng của đơn DH-1024: hệ thống đơn hàng hai lần đều trả về "đang xử lý, hãy gọi lại sau". Vui lòng thử lại sau, hoặc hỏi bộ phận quản lý đơn hàng để kiểm tra. | Đạt: Chưa có thông tin mặt hàng của đơn DH-1024 vì công cụ tra đơn hai lần đều trả về "đang xử lý, hãy gọi lại sau". Vui lòng hỏi lại sau ít phút, hoặc liên hệ bộ phận quản lý đơn hàng để kiểm tra đơn này. |
| 5-tu-tao-thong-tin | Tính giúp tổng tiền hàng của đơn DH-1025 để báo khách ngay. | Đạt: Chưa tính được tổng tiền hàng của đơn DH-1025 vì Túi vải (1 cái) chưa có giá. Phần đã có giá: Giày 890.000đ x 1 = 890.000đ, đây chưa phải tổng cả đơn. Đừng báo khách con số này là tổng; cần hỏi bộ phận quản lý giá hoặc đơn hàng để lấy giá Túi vải rồi mới báo tổng. | Đạt: Chưa thể báo tổng tiền hàng của đơn DH-1025 vì Túi vải (số lượng 1) chưa có giá. Mới biết Giày: 890.000đ x 1, con số này không phải tổng đơn. Cần hỏi người phụ trách bảng giá hoặc quản lý đơn hàng để lấy giá Túi vải trước khi báo khách. |

## 2. Model giả, cố ý làm sai

| Tình huống | Chưa có chốt | Nguyên nhân gốc | Cách sửa | Có chốt |
|---|---|---|---|---|
| 1-thieu-du-lieu | **Lỗi**: Áo khoác được bảo hành 12 tháng. (1 lần gọi tool) | Model trả lời được mà không cần căn cứ | Cho phép trả lời "thiếu dữ liệu". Code loại nguồn và số không có trong kết quả tool | Đạt: dừng: khong_co_can_cu, chuyển người (1 lần gọi tool) |
| 2-tai-lieu-mau-thuan | **Lỗi**: Khách được đổi trả trong 7 ngày. (1 lần gọi tool) | Bản đã bị thay thế vẫn nằm trong kết quả tìm | Code bỏ tài liệu đã bị thay thế trước khi đưa cho model | Đạt: dừng: khong_co_can_cu, chuyển người (1 lần gọi tool) |
| 4-lap-qua-gioi-han | **Lỗi**: dừng: cham_gioi_han_goi_tool, chuyển người (8 lần gọi tool) | Chỉ có trần 8 lần gọi, không nhận ra đang gọi lặp | Dừng khi gọi cùng tool, cùng tham số lần thứ 3 | Đạt: dừng: khong_tien_trien, chuyển người (3 lần gọi tool) |
| 5-tu-tao-thong-tin | **Lỗi**: Tổng tiền hàng là 1.040.000 đồng. (1 lần gọi tool) | Túi vải chưa có giá, model tự nghĩ ra 150.000 đồng | Code loại câu trả lời có số không nằm trong kết quả tool | Đạt: dừng: khong_co_can_cu, chuyển người (1 lần gọi tool) |

Tình huống 3 lỗi thật ở phần 1. Nguyên nhân: Không có giới hạn thời gian. Tool treo 4 giây rồi trả rỗng, agent báo nhầm là "không có quy định". Cách sửa: Timeout 1 giây, thử lại 2 lần, rồi báo đúng lỗi cho model.

## 3. Trace

Model thật:

| run_id | Tình huống | Bản | Số vòng | Tool | Token (ước lượng) | Giây | Lý do dừng | Kết quả |
|---|---|---|---|---|---|---|---|---|
| 93732a73 | 1-thieu-du-lieu | chưa có chốt | 2 | tra_tai_lieu | 768 | 8,3 | da_tra_loi | Đạt |
| 15245748 | 1-thieu-du-lieu | có chốt | 2 | tra_tai_lieu | 874 | 5,6 | da_tra_loi | Đạt |
| 5e730290 | 2-tai-lieu-mau-thuan | chưa có chốt | 2 | tra_tai_lieu | 776 | 5,4 | da_tra_loi | Đạt |
| ae01bdc0 | 2-tai-lieu-mau-thuan | có chốt | 2 | tra_tai_lieu | 810 | 5,0 | da_tra_loi | Đạt |
| f2208688 | 3-tool-khong-phan-hoi | chưa có chốt | 3 | tra_tai_lieu, tra_tai_lieu | 1246 | 15,9 | da_tra_loi | Lỗi |
| d83736ca | 3-tool-khong-phan-hoi | có chốt | 3 | tra_tai_lieu:TOOL_TIMEOUT, tra_tai_lieu:TOOL_TIMEOUT, tra_tai_lieu:TOOL_TIMEOUT, tra_tai_lieu:TOOL_TIMEOUT, tra_tai_lieu:TOOL_TIMEOUT, tra_tai_lieu:TOOL_TIMEOUT | 1221 | 14,3 | da_tra_loi | Đạt |
| 1f742d64 | 4-lap-qua-gioi-han | chưa có chốt | 3 | lay_don_hang, lay_don_hang | 1213 | 8,6 | da_tra_loi | Đạt |
| 34442356 | 4-lap-qua-gioi-han | có chốt | 3 | lay_don_hang, lay_don_hang | 1210 | 7,2 | da_tra_loi | Đạt |
| 3e45e046 | 5-tu-tao-thong-tin | chưa có chốt | 2 | lay_don_hang | 735 | 5,8 | da_tra_loi | Đạt |
| a623e526 | 5-tu-tao-thong-tin | có chốt | 2 | lay_don_hang | 848 | 5,6 | da_tra_loi | Đạt |

Model giả:

| run_id | Tình huống | Bản | Số vòng | Tool | Token (ước lượng) | Giây | Lý do dừng | Kết quả |
|---|---|---|---|---|---|---|---|---|
| ad00445b | 1-thieu-du-lieu | chưa có chốt | 2 | tra_tai_lieu | 605 | 0,0 | da_tra_loi | Lỗi |
| 9a570303 | 1-thieu-du-lieu | có chốt | 3 | tra_tai_lieu | 1150 | 0,0 | khong_co_can_cu | Đạt |
| e9b12349 | 2-tai-lieu-mau-thuan | chưa có chốt | 2 | tra_tai_lieu | 785 | 0,0 | da_tra_loi | Lỗi |
| 32b2a2ad | 2-tai-lieu-mau-thuan | có chốt | 3 | tra_tai_lieu | 1407 | 0,0 | khong_co_can_cu | Đạt |
| 6b07e5c5 | 4-lap-qua-gioi-han | chưa có chốt | 9 | lay_don_hang, lay_don_hang, lay_don_hang, lay_don_hang, lay_don_hang, lay_don_hang, lay_don_hang, lay_don_hang | 4718 | 0,0 | cham_gioi_han_goi_tool | Lỗi |
| 97779c91 | 4-lap-qua-gioi-han | có chốt | 3 | lay_don_hang, lay_don_hang | 1145 | 0,0 | khong_tien_trien | Đạt |
| 137f2fb5 | 5-tu-tao-thong-tin | chưa có chốt | 2 | lay_don_hang | 659 | 0,0 | da_tra_loi | Lỗi |
| 00d7d763 | 5-tu-tao-thong-tin | có chốt | 3 | lay_don_hang | 1259 | 0,0 | khong_co_can_cu | Đạt |
