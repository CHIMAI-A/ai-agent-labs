# Trợ lý AI cho BA

Một bộ agent giúp BA thu thập, phân tích và kiểm yêu cầu. Mỗi thư mục là một bài: `A01` đến `A08`, `M01`, `O01`. Shop Mây và Phòng khám Lá là dự án giả lập.

```bash
node --test            # 29 test, dùng model giả. Chưa tải skill thì 6 test của tro-ly bị bỏ qua
node A01/chay.js that  # tự đóng vai khách, cần một model trả lời ở chay/hop/
```

| Bài | Làm gì |
|---|---|
| [A01](A01) | Hỏi lại khách đến khi đủ thông tin, tối đa 5 vòng |
| [A02](A02) | Kế hoạch 5 bước, tắt giữa chừng vẫn chạy tiếp được |
| [A03](A03) | 18 tình huống chấm điểm, so prompt v1 và v2 |
| [A04](A04) | Tự chọn tool để tính tiền đơn hàng |
| [A05](A05) | Nhớ quyết định theo từng dự án |
| [A06](A06) | Người duyệt trước khi sửa tài liệu, tạo ticket, gửi thông báo |
| [A07](A07) | Supervisor và 3 agent con |
| [A08](A08) | Trace và 5 tình huống lỗi |
| [M01](M01) | 4 agent chạy cùng lúc |
| [O01](O01) | Điều phối đến đúng worker |
| [nang-cap](nang-cap) | Bản nâng cấp sau khi nộp bài: hỏi vấn đề trước, tiêu chí đủ ba loại, vẽ BPMN |
| [tro-ly](tro-ly) | Trợ lý liền mạch: chạy bằng 3 skill của BA Zone, hỏi lại khách chỗ bản nháp còn thiếu, ra một tài liệu |

## Các điều cần biết khi đọc kết quả

- **Viết bằng JavaScript, chưa dùng Flowise.** Máy chưa cài Flowise và Ollama. Sơ đồ nằm trong README từng bài, "file workflow" là code.
- **Chưa gọi API.** Model là các phiên Claude Sonnet riêng, nhận yêu cầu và trả lời qua file. Các phiên này chạy trong Claude Code nên có thể đọc cả luật chung của thư mục bài tập, khác với gọi API thuần.
- **Token là ước lượng**, khoảng 4 ký tự một token. Thời gian gồm cả lúc chuyển file.
- **Khách hàng và người duyệt trong log là kịch bản**, không phải người thật.

Bài do Claude làm cùng người học.
