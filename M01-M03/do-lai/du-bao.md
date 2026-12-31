# Dự báo, viết trước khi chạy (31/12/2026)

**Việc:** tìm chỗ code làm sai yêu cầu trong 6 file nhỏ, 24 lỗi đã biết trước đáp án.

**So:** một agent xem cả 6 file, và 3 agent song song mỗi agent 2 file. Cùng model (Haiku), cùng phiếu, mỗi bên 3 lượt.

**Cách phối hợp chọn thử:** một người điều phối và 3 worker, vì 6 file không phụ thuộc nhau và chỉ cần gộp danh sách. Không chọn nhiều tầng (quá ít việc), không chọn chuyển tay (không có giai đoạn cần quyền khác nhau).

**Dự báo token:** ở lần đo trước, một agent tốn 66.116 token và ba agent 184.997. Gọi F là phần cố định mỗi agent phải mang theo, W là phần việc: F + W = 66.116 và 3F + W = 184.997, nên F khoảng 59.400 và W khoảng 6.700. Áp vào việc này: (3F + W) / (F + W) = **khoảng 2,8 lần**. Chấp nhận từ 2,3 đến 3,2.

**Dự báo chất lượng:** nhiều agent tìm thêm 1 đến 3 lỗi, vì mỗi agent đọc ít file hơn nên xem kỹ hơn.

**Khi nào thì đáng dùng nhiều agent:** tìm thêm được ít nhất 2 lỗi trên 24 ở trung bình 3 lượt. Dưới mức đó thì dùng một agent.
