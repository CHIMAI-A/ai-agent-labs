# Phiếu giao việc

- **Mục tiêu:** tìm mọi chỗ code làm sai `YEU-CAU.md`.
- **Phạm vi:** chỉ đọc các file sau, mỗi dòng một đường dẫn đầy đủ: {danh sách}. Không đọc file nào khác, không sửa gì.
- **Công cụ:** chỉ Read. Không chạy code, không dùng Bash, không gọi agent khác.
- **Đầu ra:** chỉ một mảng JSON, không có chữ nào khác: `[{"file": "ten.js", "ham": "tên hàm", "loi": "sai yêu cầu nào và sai thế nào, một câu"}]`. Mỗi lỗi một phần tử.
- **Ngân sách:** nhiều nhất {số lần} lần gọi tool, 90.000 token, 3 phút. Gần hết thì dừng và trả phần đã có.
- **Điều kiện dừng:** đã xem mỗi file một lượt và trả JSON. Không chắc là lỗi thì không ghi.

## Lần giao việc đầu tiên bị hỏng

Phiếu bản 1 ghi "trong …/scratchpad/xem các file YEU-CAU.md, …". Thư mục tên là `xem`, nhưng cả 12 agent đều hiểu "xem" là động từ, đọc sai đường dẫn và không mở được file nào. 12 lượt đó bị bỏ, không tính vào kết quả.

Bản 2 sửa đúng một chỗ: ghi đủ đường dẫn từng file, mỗi file một dòng. Các agent đều báo "chưa đọc được file" thay vì chỉ trả `[]`, nên lỗi lộ ra ngay.
