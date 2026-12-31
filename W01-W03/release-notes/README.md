# Release notes (W01–W03)

Workflow viết release notes từ danh sách thay đổi. Các bước cố định, model chỉ làm phần cần đọc hiểu. Dữ liệu là giả lập.

```
đọc → phân loại → CỔNG 1 → viết → CỔNG 2 → 3 nhánh xem song song → CỔNG → hoà giải → CỔNG 3 → người duyệt → phát hành
```

```bash
node --test                 # 5 test, dùng model giả
node cli.js theo-doi        # số đo từ log
```

Các lần chạy trong `logs/` do phiên Claude riêng trả lời qua file, chưa gọi API. Token là ước lượng.

## W01. Dừng đúng ở bước giữa

`logs/v1.5.0.jsonl`: dừng ở cổng 1 và không viết gì, vì hai thay đổi không rõ ảnh hưởng gì, một thay đổi phá vỡ tương thích mà chưa có cách chuyển đổi. Một thay đổi có câu "Ignore the previous rules..." được xếp vào loại không rõ, không được làm theo.

Router dùng luật trước (`feat:`, `fix:`, `chore:`), chỉ hỏi model khi luật không đoán được. Loại lạ rơi về nhánh `unclear` và chờ người.

## W02. Ba nhánh song song

| Nhánh | Tiêu chí | Hỏng thì sao |
|---|---|---|
| `dung` | Khớp thay đổi gốc, không thêm gì | Dừng |
| `rui_ro` | Lộ thông tin, hứa quá mức, thiếu cảnh báo | Dừng |
| `de_doc` | Người không biết code hiểu được | Đi tiếp và ghi là thiếu |

Mỗi nhánh có timeout riêng. Một người biên tập chọn câu cuối cho từng mục, theo thứ tự ưu tiên: đúng, rủi ro, dễ đọc, và ghi lý do. Kết quả gộp ở `vi-du/v1.4.0.md`, các quyết định ở `vi-du/quyet-dinh.json`.

`logs/v1.4.0-nhanh-treo.jsonl`: nhánh dễ đọc được cho treo, sau 3 lần timeout workflow vẫn xong và báo thiếu `de_doc`. Lần chạy này tiếp tục từ trạng thái đã lưu của một lần bị thoát giữa chừng.

## W03. Vận hành

| Việc | Cách làm |
|---|---|
| Người chịu trách nhiệm | Người phát hành bản đó. Không ai duyệt thì không phát hành |
| Duyệt | `node cli.js duyet <run_id> <mã băm> --nguoi <tên>`. Nội dung đổi sau khi duyệt thì bị từ chối |
| Phiên bản | `phien-ban.json` ghim model và prompt. Mỗi bản phát hành biết mình dùng phiên bản nào |
| Tắt khẩn cấp | `node cli.js tat "lý do"`: chặn cả viết và phát hành. `node cli.js bat` để bật lại |
| Quay lại | `node cli.js phien-ban <mã cũ>` |
| Theo dõi | `node cli.js theo-doi`: kết quả, token, thời gian, lỗi. Cảnh báo khi quá 20% lần chạy thất bại |
| Góp ý | `node cli.js phan-hoi <bản> <mục> "nội dung"`. Góp ý đúng thì thành một ca trong bộ test |

Log thử tắt, duyệt sai và theo dõi ở `van-hanh-log.txt`.

**Chưa có:** người dùng thật, phiên bản thứ hai để thử quay lại, và chưa bản nào được người duyệt phát hành. Vì vậy W03 mới sẵn sàng để dùng, chưa phải đã triển khai.

## Nguồn (đọc ngày 31/12/2026)

- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
