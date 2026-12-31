# Thử một framework: LangGraph 1.8.2

Làm lại phần khung của workflow release notes (viết, kiểm, chờ người duyệt, phát hành) bằng LangGraph, rồi so với bản tự viết ở `W01-W03`. Bước viết trả nội dung cố định, không gọi model, vì chỉ cần thử phần khung.

```bash
npm ci
node luong.js bat-dau a && node luong.js duyet a có && node luong.js xem a
```

`log.txt` là kết quả chạy thật ngày 31/12/2026. Mỗi lệnh là một tiến trình riêng.

| Tiêu chí | LangGraph | Bản tự viết |
|---|---|---|
| Lưu trạng thái | Có sẵn: checkpoint vào SQLite sau mỗi bước, tiến trình khác chạy tiếp được | Tự ghi file JSON sau mỗi bước |
| Chờ người duyệt | Có sẵn: `interrupt` dừng, `Command({ resume })` chạy tiếp | Tự viết, thêm mã băm để chỉ phát hành đúng bản đã xem |
| Dấu vết | Có lịch sử checkpoint, xem được từng bước. Token và lý do phải tự ghi | Tự ghi log JSONL có token, tiền, lý do dừng |
| Sandbox | Không thấy trong phần đã thử: node ghi file thẳng vào máy | Không có |
| Chống làm hai lần | **Không tự có** | Tự viết khoá chống lặp |

**Phát hiện quan trọng nhất:** tắt đột ngột ngay sau khi phát hành, trước khi kịp lưu. Chạy tiếp thì LangGraph làm lại cả bước đó và phát hành **hai lần** (ca c). Thêm khoá chống lặp thì chỉ một lần (ca d). Framework lưu được trạng thái, nhưng việc có hậu quả vẫn phải tự chống lặp.

**Lưu ý khi dùng `interrupt`:** khi chạy tiếp, node chờ duyệt được chạy lại từ đầu (dòng "chờ duyệt" hiện hai lần). Đừng đặt việc có hậu quả trước `interrupt` trong cùng node.

**Chọn:** với một luồng thẳng, ít bước như thế này, bản tự viết đủ dùng và ít phụ thuộc hơn. Dùng LangGraph khi có nhiều nhánh, chờ duyệt lâu ngày, hoặc nhiều người cùng chạy.

**Giới hạn:** chỉ thử một framework, một luồng nhỏ, chưa gọi model thật.
