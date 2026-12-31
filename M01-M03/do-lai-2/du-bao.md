# Lần đo thứ hai: dự báo, viết trước khi chạy (31/12/2026)

Lần đầu (`../do-lai`), cả hai cách đều tìm đủ 24/24 lỗi. Bài quá dễ nên không còn chỗ để nhiều agent hơn được. Lần này đổi sang bài khó hơn: 8 file, 32 lỗi, nhiều lỗi chỉ lộ khi gọi hai lần, chạy song song, hoặc ở đúng giá trị biên.

**So:** một agent xem cả 8 file, và 4 agent song song mỗi agent 2 file. Cùng model (Haiku), cùng phiếu giao việc với lần đầu, mỗi bên 3 lượt.

**Dự báo token:** dùng lại F khoảng 59.400 (phần cố định mỗi agent) và W khoảng 10.000 (nhiều file hơn): (4F + W) / (F + W) = **khoảng 3,6 lần**.

**Dự báo chất lượng:** bốn agent tìm thêm 2 đến 5 lỗi trên 32.

**Mức đáng dùng:** thêm được ít nhất 2 lỗi, tính trung bình 3 lượt.

**Luật dừng:** chạy một agent 3 lượt trước. Nếu trung bình đã từ 31/32 trở lên thì không còn chỗ để hơn, dừng và ghi đúng như vậy. Không đổi đề hay đáp án sau khi đã thấy kết quả.
