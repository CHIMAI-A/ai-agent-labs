# O01. Routing & worker orchestration

```mermaid
flowchart TD
  Y[Yêu cầu] --> O{Orchestrator phân loại}
  O -- không rõ, ngoài phạm vi --> BA[BA review]
  O -- rõ --> W[Chọn tối đa 3 worker, chạy 2 worker cùng lúc]
  W --> N[Phân tích nghiệp vụ] & Q[Quy tắc] & H[Ảnh hưởng] & C[Tiêu chí]
  N & Q & H & C --> T[Code kiểm, rồi tổng hợp]
  T -- có worker hỏng --> BA
  T --> K[Tài liệu]
```

| Worker | Làm gì |
|---|---|
| [nghiep_vu](../prompts/nghiep_vu.md) | Chức năng mới hoặc thay đổi chức năng |
| [quy_tac](../prompts/quy_tac.md) | Chính sách, điều kiện, mức tiền |
| [anh_huong](../prompts/anh_huong.md) | Hệ thống, tài liệu, người dùng bị ảnh hưởng |
| [tieu_chi](../prompts/tieu_chi.md) | Acceptance criteria |

## Kết quả ([ket-qua.md](ket-qua.md), [log](logs))

| Tình huống | Phân loại | Worker đã gọi | Kết quả |
|---|---|---|---|
| Thêm thanh toán ví điện tử | Tính năng mới | nghiep_vu, quy_tac, tieu_chi | [Hoàn thành](ket-qua/1-them-thanh-toan.md) |
| Hoàn tiền từ 5 xuống 3 ngày | Đổi chính sách | quy_tac, anh_huong | [Hoàn thành](ket-qua/2-doi-hoan-tien.md) |
| Bấm hai lần ra hai đơn | Sửa lỗi | anh_huong, tieu_chi | [Hoàn thành](ket-qua/3-sua-loi-dat-hang.md) |
| "Làm cho trang web xịn hơn" | Không rõ | Không gọi | Chuyển BA |
| "Đặt 10 suất cơm trưa" | Ngoài phạm vi | Không gọi | Chuyển BA |
| Như ca 1, worker quy_tac lỗi 503 | Tính năng mới | nghiep_vu, quy_tac, tieu_chi | [Một phần](ket-qua/6-worker-hong.md), ghi rõ phần thiếu, chuyển BA |

## Thử cách đơn giản trước

Phân loại bằng từ khoá, không tốn token nào: đúng **3/6**. Orchestrator: đúng **6/6**. Từ khoá sai ở ba ca: "tiền hoàn" không khớp "hoàn tiền", mô tả lỗi mà không có chữ "lỗi", và yêu cầu ngoài phạm vi. Ca 1 và ca 6 cùng một yêu cầu, nên thực ra chỉ có 5 yêu cầu khác nhau.

Hàm `tuKhoa` là bản đơn giản nhất, thêm từ khoá thì có thể đúng hơn.

## Giới hạn do code giữ ([dieu-phoi.js](dieu-phoi.js))

Tối đa 3 worker và 2 worker cùng lúc, kể cả khi model chọn nhiều hơn. Worker chọn trùng chỉ tính một lần. Mỗi kết quả phải xuất hiện trong tài liệu cuối, hai ý trùng thì gộp và ghi cả hai mã.

Mỗi tình huống mới chạy một lần.
