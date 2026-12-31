# Review orchestrator (O01–O03)

Chia việc review một diff cho các worker chuyên môn, rồi gộp thành một nhận xét PR. Diff là giả lập, có 9 lỗi cài sẵn (`data/dap-an.json`).

```bash
node --test          # 7 test, dùng model giả
node cham-loi.js     # bảng kết quả các lần chạy thật
```

Các lần chạy trong `logs/` do phiên Claude riêng trả lời qua file, chưa gọi API. Token là ước lượng.

## O01. Điều phối

Thử cách đơn giản trước: diff từ 20 dòng và 2 file trở xuống thì gọi model đúng một lần. Lớn hơn mới chia việc. Model chọn worker, code giữ trần: nhiều nhất 3 worker, 2 worker cùng lúc, mỗi worker một lượt, có timeout.

| Lần chạy | Lỗi tìm được | Phát hiện | Token | Thời gian |
|---|---|---|---|---|
| Một lần gọi | 9/9 | 9 | 1.190 | 15 giây |
| Orchestrator, 3 worker | 9/9 | 13 | 4.212 | 32 giây |
| Orchestrator, worker test hỏng | 8/9 | 9 | 4.469 | 21 giây |

**Kết luận:** với diff này, một lần gọi là đủ và rẻ hơn 3,5 lần. Orchestrator thêm được 4 phát hiện, đáng kể nhất là `timDon` không lọc theo người dùng. Ngưỡng 20 dòng đang quá thấp, nên nâng lên sau khi đo thêm. Mỗi cách mới chạy một lần.

Phát hiện nào có trích dẫn không nằm trong diff thì bị code loại.

## O02. Thử lại và ngân sách

- Lỗi tạm thời (429, 5xx, timeout) được thử lại 2 lần, chờ tăng dần có độ lệch ngẫu nhiên. Lỗi vĩnh viễn (400) thì dừng ngay.
- Năm trần do code giữ, `HAN` trong `src/dieu-phoi.js`:

| Trần | Mức | Khi chạm |
|---|---|---|
| Thời gian | Timeout cho từng worker | Thử lại, rồi ghi là phần hỏng |
| Số bước | 3 worker, mỗi worker một lượt, 2 vòng sửa | Bỏ phần thừa, giữ bản tốt nhất |
| Token | 60.000 | `BUDGET_EXHAUSTED` |
| Tiền | 0,5 USD, theo giá Opus 5.6 | `COST_EXHAUSTED` |
| Chạy cùng lúc | 2 | Xếp hàng |

- Token và tiền được giữ chỗ trước khi gọi, nên worker chạy song song không vượt ngân sách. Hết ngân sách thì trả phần đã có, kèm trạng thái `partial` và tên phần thiếu.
- `logs/lon-mot-worker-hong.jsonl`: worker test lỗi 503 cả 3 lần, hai worker kia vẫn có kết quả, nhận xét cuối ghi rõ phần chưa kiểm. `logs/lon.jsonl`: worker bảo mật gặp 429 rồi thành công.
- Đăng nhận xét ghi xong mới báo timeout. Lần thử lại dùng cùng khoá nên không tạo bản thứ hai.

Các lỗi này là giả lập.

## O03. Tổng hợp

Code kiểm trước: đủ mã phát hiện, không có mã lạ, phần hỏng được nêu tên. Sau đó một model khác (Sonnet), prompt riêng, chấm 5 tiêu chí từ 0 đến 2. Sửa tối đa 2 vòng, luôn giữ bản tốt nhất.

| Tiêu chí | Trước: ghép nguyên | Sau: tổng hợp |
|---|---|---|
| Đủ lỗi | 2 | 2 |
| Không thêm thông tin | 2 | 2 |
| Không trùng | 1 | 2 |
| Thứ tự | 0 | 2 |
| Dễ làm theo | 1 | 1 |
| Tổng | 6/10 | 9/10 |

Bản đầu tiên đã đạt nên vòng sửa chưa được dùng trong lần chạy thật, chỉ mới kiểm bằng test. Người chấm chưa được so với điểm do người thật chấm (cần 30–50 mẫu).

## Nguồn (đọc ngày 31/12/2026)

- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), [Errors](https://platform.claude.com/docs/en/api/errors), [Pricing](https://platform.claude.com/docs/en/about-claude/pricing)
