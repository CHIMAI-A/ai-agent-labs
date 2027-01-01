# A01. Agent loop: thu thập yêu cầu

```mermaid
flowchart LR
  K[Yêu cầu của khách] --> D[Model đánh giá 5 mục thông tin]
  D --> C{Code kiểm: đủ mục, đúng lời khách?}
  C -- thiếu --> H[Hỏi tối đa 3 câu] --> T[Khách trả lời] --> D
  C -- đủ --> V[User Story và Acceptance Criteria]
  C -- vòng 5 vẫn thiếu --> B[Dừng, chuyển BA]
```

Năm mục phải có: ai dùng, phạm vi, quy tắc, xử lý lỗi, tiêu chí xong. Model chọn hỏi tiếp hay viết. Code chỉ nhận một thông tin khi câu trích nằm nguyên văn trong lời khách, nên model không thể tự điền cho đủ.

## Kết quả

Đầu vào: "Tôi muốn bổ sung chức năng thanh toán online".

| Lần chạy | Số vòng | Lý do dừng | Còn thiếu | Token | Log |
|---|---|---|---|---|---|
| Khách trả lời rõ | 4 | `du_thong_tin` | Không | 3.867 | [ro.jsonl](logs/ro.jsonl), [kết quả](ket-qua/ro.json) |
| Khách trả lời mơ hồ | 5 | `cham_gioi_han_vong` | Cả 5 mục | 3.897 | [mo_ho.jsonl](logs/mo_ho.jsonl), [kết quả](ket-qua/mo_ho.json) |

Ở lần hai, agent đổi cách hỏi mỗi vòng: hỏi mở, đưa lựa chọn, đề xuất để khách đồng ý. Khách chỉ nói "tuỳ em" nên nó không coi đó là thông tin, và để lại câu hỏi cho BA.

## Khi nào dừng

| Lý do | Nghĩa là | Xử lý |
|---|---|---|
| `du_thong_tin` | Đủ 5 mục, mỗi story có ít nhất 2 tiêu chí | Trả kết quả |
| `cham_gioi_han_vong` | Hết 5 vòng | Chuyển BA, kèm mục thiếu và câu hỏi |
| `het_ngan_sach` | Hết 80.000 token hoặc 1 USD | Chuyển BA, giữ phần đã biết |
| `het_thoi_gian` | Quá 30 phút | Chuyển BA, giữ phần đã biết |
| `loi_model` | Model lỗi sau khi đã thử lại | Chuyển BA, kèm mã lỗi |

Hai lý do đầu có log thật. Ba lý do còn lại kiểm bằng test với model giả, trong [ba.test.js](../ba.test.js).

Chạy lại: `node A01/chay.js ro`, `node A01/chay.js mo_ho`.
