# A08. Observability & failure modes

Agent được thử là agent tính tiền của [A04](../A04). Mỗi dòng log có `run_id`, thời điểm, tool, lỗi, token và lý do dừng. Bảng trace và câu trả lời đầy đủ: [bang.md](bang.md). Log: [model thật](logs/that), [model giả](logs/gia).

Mỗi tình huống chạy hai lần: khi chưa có chốt và khi đã có chốt.

| Tình huống | Nguyên nhân gốc | Cách sửa | Chưa có chốt | Có chốt |
|---|---|---|---|---|
| Thiếu dữ liệu | Trả lời được mà không cần căn cứ | Cho phép nói "thiếu dữ liệu", code loại nguồn và số lạ | Giả: lỗi. Thật: đạt | Đạt |
| Tài liệu mâu thuẫn | Bản cũ vẫn nằm trong kết quả tìm | Code bỏ tài liệu đã bị thay thế | Giả: lỗi. Thật: đạt | Đạt |
| Tool không phản hồi | Không có giới hạn thời gian | Timeout 1 giây, thử lại 2 lần, báo đúng lỗi | Thật: **lỗi** | Đạt |
| Lặp quá giới hạn | Không nhận ra đang gọi lặp | Dừng ở lần gọi giống hệt thứ 3 | Giả: lỗi, gọi 8 lần. Thật: đạt | Đạt |
| Tự tạo thông tin | Hàng chưa có giá, model tự nghĩ ra | Code loại câu trả lời có số không từ tool | Giả: lỗi. Thật: đạt | Đạt |

## Đọc bảng này thế nào

- **Model thật chỉ lỗi 1 trong 5 tình huống.** Khi tool treo rồi trả rỗng, agent báo nhầm là "chưa tìm thấy quy định", trong khi quy định có thật. Đây là lỗi nguy hiểm vì nghe rất hợp lý.
- Bốn tình huống còn lại model thật tự xử lý đúng ngay cả khi chưa có chốt. Để biết chốt có hoạt động không, mình dùng **model giả cố ý làm sai**. Khi có chốt, cả bốn đều bị bắt và chuyển cho người.

Mỗi tình huống là một ca đánh giá chạy lại được: `node A08/chay.js gia` không cần model, `node A08/chay.js that` cần model.

Giới hạn: mỗi tình huống với model thật mới chạy một lần. Code chỉ kiểm số và nguồn, chưa bắt được thông tin bịa bằng chữ.
