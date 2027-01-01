# A07. Subagents: Supervisor và ba agent con

```mermaid
flowchart TD
  Y[Yêu cầu] --> S[Supervisor viết phiếu giao việc]
  S --> R[Requirement Analyst]
  S --> B[Business Rule Analyst]
  R --> Q[QA Analyst]
  B --> Q
  Q --> G[Supervisor kiểm và tổng hợp] --> T[Tài liệu hoàn chỉnh]
```

Requirement Analyst và Business Rule Analyst độc lập nên chạy cùng lúc. QA Analyst cần kết quả của cả hai nên chạy sau.

| Agent | Chỉ làm | Không làm | Prompt |
|---|---|---|---|
| Requirement Analyst | Chức năng, người dùng, phạm vi | Quy tắc, tiêu chí | [nghiep_vu.md](../prompts/nghiep_vu.md) |
| Business Rule Analyst | Quy tắc dạng điều kiện, kết quả | User story, tiêu chí | [quy_tac.md](../prompts/quy_tac.md) |
| QA Analyst | Acceptance criteria, ca lỗi, ca biên | Thêm yêu cầu mới | [tieu_chi.md](../prompts/tieu_chi.md) |

Agent con không có tool nào. Mỗi ý phải kèm câu trích từ đầu vào, ý không có căn cứ bị code loại. Khi tổng hợp, code kiểm không bỏ sót mã nào và không có mã lạ. Prompt của Supervisor nằm trong [chay.js](chay.js) và [src/tho.js](../src/tho.js).

## Một lần chạy hoàn chỉnh: khách tự huỷ đơn

- [Tài liệu cuối](ket-qua/tai-lieu.md)
- [Kết quả từng agent](ket-qua/phan-tung-agent.json)
- [Log giao việc](log.jsonl): 55 giây, khoảng 10.091 token

## Lỗi gặp ở bản 1 và cách sửa

Ở [bản 1](ban-1/ket-qua/tai-lieu.md), Business Rule Analyst lấy đúng quy định hoàn tiền 5 ngày từ tài liệu của shop. Nhưng khi chuyển sang agent sau, nguồn bị mất. Tài liệu cuối ghi nhầm quy định đó là "không có trong yêu cầu".

Cách sửa: code ghi thêm nguồn cho từng ý, từ khách hay từ tài liệu nào. Ở bản 2, tài liệu cuối ghi đúng "Quy định đang áp dụng" kèm tên tài liệu, và hỏi cách tính mốc 5 ngày khi hàng chưa rời shop.

Giới hạn: mỗi bản chạy một lần. Tài liệu cuối có 18 câu hỏi mở, vẫn cần BA chọn câu quan trọng. Với yêu cầu ngắn như thế này, một agent có thể đã đủ, mình chưa so.
