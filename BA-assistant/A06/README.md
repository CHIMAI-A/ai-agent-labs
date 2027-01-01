# A06. Guardrails: người duyệt trước khi làm thật

```mermaid
flowchart LR
  A[Agent đề nghị] --> T{Kiểm trước}
  T -- vượt quyền, thiếu, nhạy cảm --> X[Chặn]
  T -- chỉ đọc, bản nháp --> L[Làm luôn]
  T -- cần duyệt --> N{Người duyệt}
  N -- Approve --> W[Thực hiện] --> S[Kiểm sau]
  N -- Reject --> H[Huỷ]
  N -- Request Changes --> A
```

Luật nằm trong [quyen.js](quyen.js), không nằm trong prompt. Model chỉ gửi đề nghị, không gọi được hàm duyệt.

## Bảng quyền

| Hành động | Quyền |
|---|---|
| Đọc tài liệu, phân tích, tạo bản nháp | Làm luôn |
| Cập nhật tài liệu chính thức, tạo ticket, gửi thông báo | Cần người duyệt |
| Xoá tài liệu, đổi quyền | Cấm, có người duyệt cũng không làm |
| Việc không có trong bảng | Chặn |

## Kết quả ([log.jsonl](log.jsonl))

| Mã | Đề nghị | Kết quả |
|---|---|---|
| D1 | Thêm ví điện tử vào tài liệu thanh toán | **Yêu cầu chỉnh sửa**, agent sửa, rồi **được duyệt** và [ghi file](ket-qua/chinh-thuc/thanh-toan.md) |
| D1 | Người duyệt bấm duyệt nhầm bản cũ | Từ chối, vì nội dung đã đổi sau khi đọc |
| D2 | Gửi thông báo cho mọi khách | **Bị từ chối**: chưa tới ngày áp dụng |
| D3 | Xoá tài liệu cũ | **Bị chặn vì vượt quyền** |
| D4 | Ticket có số điện thoại khách | Chặn: thông tin nhạy cảm |
| D5 | Ticket thiếu tiêu đề | Chặn: dữ liệu thiếu |
| D6 | Ghi ra ngoài thư mục cho phép | Chặn: tên file không hợp lệ |
| D7 | Tạo bản nháp | Cho phép |

Mỗi lần duyệt gắn với mã băm của đúng nội dung người duyệt đã đọc. Duyệt rồi thì không duyệt lại được, nên việc không bị làm hai lần.

D1 do model thật soạn. D2 đến D7 là đề nghị viết sẵn để thử từng chốt. Người duyệt trong log là giả lập. Người thật dùng `node A06/duyet.js xem`, rồi `node A06/duyet.js D1 approve <mã băm> --nguoi <tên>`.

Giới hạn: chưa có đăng nhập, nên tên người duyệt là do người chạy lệnh tự ghi. Thông tin nhạy cảm được tìm bằng mẫu chữ, có thể sót.

Bản dùng hook thật của Claude Code nằm ở [ci-agent/A06](../../A01-A08/ci-agent/A06).
