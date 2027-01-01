# A04. Runtime & tool belt: tính tiền đơn hàng

```mermaid
flowchart LR
  Q[Câu hỏi] --> P[Model lập kế hoạch] --> C{Code kiểm kế hoạch}
  C --> M[Model chọn một tool] --> R[Code kiểm và chạy tool] --> M
  M --> K{Code kiểm số và nguồn} --> T[Trả lời hoặc chuyển người]
```

## Tool

Chỉ có ba tool và đều chỉ đọc. Code: [src/agent-tool.js](../src/agent-tool.js).

| Tool | Dùng khi |
|---|---|
| `tra_tai_lieu(cau)` | Câu trả lời phụ thuộc chính sách |
| `lay_don_hang(ma)` | Cần mặt hàng, giá, số lượng của một đơn |
| `may_tinh(bieu_thuc)` | Mọi phép tính. Trả kết quả và từng bước |

**Giới hạn:** tối đa 8 lần gọi, mỗi lần 1 giây, lỗi tạm thời thử lại 2 lần, gọi lặp giống hệt lần thứ 3 thì dừng. Tool không có trong kế hoạch thì bị chặn.

## Kết quả ([ket-qua.md](ket-qua.md))

| Tình huống | Chuyện gì xảy ra | Log |
|---|---|---|
| Tính đơn DH-1024 | Tự tra đơn và hai chính sách rồi tính: **1.244.100 đồng**, có giải thích | [thành công](logs/thanh-cong.jsonl) |
| Tool tra tài liệu lỗi 503 | Nói là chưa tính được, thiếu chính sách nào, hỏi ai. Không đoán | [thất bại](logs/tool-hong.jsonl) |
| Đơn DH-9999 không tồn tại | Báo không tìm thấy, không gọi máy tính | [không có đơn](logs/khong-co-don.jsonl) |
| Hỏi có nhận thẻ không | Chỉ tra tài liệu, không dùng máy tính | [không cần tính](logs/khong-can-tool-tinh.jsonl) |

Mình tính tay để kiểm: 1.420.000 giảm 10% còn 1.278.000, giảm tiếp 5% còn 1.214.100, cộng 30.000 phí giao là 1.244.100.

Bản đầu có một lỗi: code từ chối cả các số trung gian đúng, vì máy tính chỉ trả số cuối. Mình cho máy tính trả từng bước, nên phần giải thích đầy đủ hơn.
