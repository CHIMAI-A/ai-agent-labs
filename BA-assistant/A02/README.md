# A02. Planning & state: kế hoạch phân tích đặt hàng online

Kế hoạch và tiến độ nằm trong [trang-thai.json](trang-thai.json), được ghi lại sau mỗi lần đổi trạng thái. Bảng dễ đọc: [bang-ke-hoach.md](bang-ke-hoach.md). Code: [ke-hoach.js](ke-hoach.js).

```mermaid
flowchart LR
  S[Stakeholder] --> F[User Flow] --> U[User Story] --> A[Acceptance Criteria]
  B[Business Rules] --> U
  S --> U
  B --> A
```

## Ba lần chạy trong [log.jsonl](log.jsonl)

| Lần | Chuyện gì xảy ra | Trạng thái sau đó |
|---|---|---|
| 1 | Stakeholder xong. Business Rules bị chặn vì khách chưa chốt quy tắc huỷ đơn. Chương trình bị tắt đột ngột khi đang làm User Flow | Done, Blocked, In Progress, Pending, Pending |
| 2 | Đọc lại file. Bỏ qua Stakeholder vì đã xong, làm lại User Flow. Hai bước sau phải chờ Business Rules | Done, Blocked, Done, Pending, Pending |
| 3 | Khách trả lời quy tắc huỷ đơn. Làm nốt ba bước còn lại | Cả 5 Done |

Bước đã Done không chạy lại. User Flow chạy hai lần vì lần đầu bị tắt trước khi lưu. Bước này chỉ sinh chữ nên làm lại không gây hại. Nếu bước có tác dụng phụ, như gửi email, thì phải có thêm khoá chống làm hai lần.

File được ghi ra bản tạm rồi mới đổi tên, nên tắt giữa lúc ghi cũng không làm hỏng trạng thái cũ.

Giới hạn: code mới kiểm khuôn kết quả. Cột "Xong khi" được đưa cho model làm theo, chưa có code chấm riêng.

Chạy lại: xoá `log.jsonl` và `trang-thai.json`, rồi

```bash
node A02/chay.js --tat-sau user_flow
node A02/chay.js
node A02/chay.js --tra-loi "business_rules=Khách được tự huỷ trong 60 phút..."
```
