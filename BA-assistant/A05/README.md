# A05. Context & memory: nhớ đúng dự án, đúng bản mới nhất

Ghi nhớ nằm trong [bo-nho.json](bo-nho.json), tách theo từng dự án. Tài liệu mẫu: [Shop Mây](../tai-lieu/shop-may), [Phòng khám Lá](../tai-lieu/phong-kham-la). Code: [bo-nho.js](bo-nho.js).

| Trạng thái | Khi nào | Được dùng thế nào |
|---|---|---|
| `da_xac_nhan` | Khách chốt rõ | Ưu tiên hơn tài liệu |
| `chua_xac_nhan` | "Chắc là", "để hỏi lại" | Chỉ nhắc kèm chữ "chưa xác nhận" |
| `da_thay_doi` | Có giá trị mới hơn | Giữ làm lịch sử, không dùng |

Ba luật do code giữ: điều chưa chốt không đè lên điều đã chốt, ghi nhớ phải có câu trích từ lời khách, mỗi lượt chỉ mở tài liệu và ghi nhớ của một dự án. Tài liệu đã bị thay thế thì không đưa vào.

## Kết quả: 5/5 tình huống đạt ([ket-qua.md](ket-qua.md))

Cuộc trao đổi 8 tin nhắn, phí giao đổi từ 20.000 sang 25.000 đồng giữa chừng.

| Tình huống | Agent trả lời |
|---|---|
| Hỏi phí giao và một ưu đãi chưa chốt | 20.000 đồng, ưu đãi "còn chưa xác nhận" |
| Hỏi lại sau khi phí đổi | 25.000 đồng |
| Hỏi huỷ lịch ở dự án kia | 24 giờ, không lẫn với Shop Mây |
| Hỏi phí giao ở dự án kia | Không có thông tin, không mượn của Shop Mây |
| Hỏi đổi trả, có cả tài liệu cũ và mới | 14 ngày, theo bản mới |

## Token trước và sau khi dọn ngữ cảnh

| | Mang theo tất cả | Chỉ nạp phần cần |
|---|---|---|
| Cả 8 lượt | 6.831 | 1.498 |
| Lượt cuối | 1.032 | 236 |

Giảm 78%. Cột đầu là tính ra từ nội dung sẽ phải gửi, không chạy model. Cột sau là nội dung đã gửi thật. Cả hai đều là ước lượng, chưa tính prompt hệ thống. Tài liệu ở đây rất ngắn nên dự án thật sẽ cho con số khác.

Giới hạn: tìm tài liệu theo từ trùng nhau, chưa hiểu từ đồng nghĩa. Mỗi tình huống mới chạy một lần.
