# Release notes (W01–W04)

Workflow viết release notes từ danh sách thay đổi. Các bước cố định, model chỉ làm phần cần đọc hiểu. Dữ liệu là giả lập.

```
đọc → phân loại → CỔNG 1 → viết → CỔNG 2 → 3 nhánh xem song song → CỔNG → hoà giải → CỔNG 3 → người duyệt → phát hành
```

```bash
node --test                 # 14 test, dùng model giả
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

### Chất lượng so với chi phí

Ba cách, cùng một bản nháp, trên 3 phiên bản. Code kiểm 20 ý bắt buộc. Một model khác (Sonnet) chấm mà không biết bản nào của cách nào. Chạy lại bảng bằng `node so-sanh/bang.js`.

| Cách | Ý bắt buộc | Điểm chấm mù | Tiền mỗi bản (ước lượng) | So với chỉ viết |
|---|---|---|---|---|
| Chỉ viết | 20/20 | 15/18 | 0,0057 USD | 1 lần |
| Viết và một người xem | 20/20 | 17/18 | 0,0121 USD | 2,1 lần |
| Viết, ba nhánh, hoà giải | 20/20 | 18/18 | 0,0289 USD | 5,1 lần |

**Kết luận:** một người xem đáng tiền nhất, hơn 2 điểm với giá gấp đôi. Ba nhánh chỉ hơn thêm 1 điểm: nhánh rủi ro bỏ được con số nội bộ "12 cửa hàng" ở v1.7.0. Vì vậy ba nhánh chỉ nên dùng cho bản có rủi ro cao. Release notes gửi cho mọi người dùng và không thu lại được, nên workflow này giữ ba nhánh.

Giới hạn: 3 mẫu, mỗi mẫu một lần, người chấm là model. Bản nháp và các bước sửa do cùng một phiên Claude trả lời nên chưa độc lập hoàn toàn. Chênh 1 điểm chưa đủ để chắc chắn.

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

### Phiên bản hai và lần quay lại

Prompt `viet-v2` sửa ba điểm bản nháp v1 bị trừ: thiếu câu nói rõ điều gì ngừng hoạt động, còn thuật ngữ, lộ con số nội bộ. So trên hai bộ thay đổi chưa dùng khi viết v2 (v1.8.0, v1.9.0), mỗi bộ 2 lượt (`node so-sanh/hai-ban.js`):

| Prompt | Ý bắt buộc | Điểm chấm mù | Qua cổng code |
|---|---|---|---|
| viet-v1 | 31/36 | 17/24 | 2/4 |
| viet-v2 | 35/36 | 19/24 | 4/4 |

`quay-lai-log.txt` là lần thử thật: chuyển sang bản 2 và chạy, quay về bản 1 bằng một lệnh và chạy lại, rồi dùng tiếp bản 2. Trạng thái của hai bản không lẫn vào nhau.

Cả hai lần chạy đều bị cổng 3 dừng nhầm: nhánh dễ đọc đổi "700 ms" thành "0,7 giây", còn cổng coi 0,7 là số lạ. Khi viết test cho chỗ này, mình thấy thêm một lỗ hổng cũ: "nhanh gấp 7 lần" lọt qua cổng vì 7 nằm trong 700. Đã sửa cả hai, thêm test, rồi chạy tiếp từ trạng thái đã lưu mà không gọi lại model. Cổng vẫn báo nhầm khi "November" được viết thành "tháng 11", trường hợp đó để người xem.

Giới hạn: hai phiên viết v1 và v2 dùng chung một thư mục tạm, nên có lúc một phiên đã nhìn thấy một yêu cầu của phiên kia.

**Chưa có:** người dùng thật, và chưa bản nào được người duyệt phát hành. Vì vậy W03 mới sẵn sàng để dùng, chưa phải đã triển khai.

## W04. Chạy trên bộ công cụ đã duyệt

**Trạng thái: phần kỹ thuật đã xong và thử với máy chủ giả. Chưa gọi API thật, chưa có người duyệt bộ công cụ.** Vì vậy W04 chưa đạt.

| Cần có | Đã làm |
|---|---|
| Bộ công cụ được duyệt | `stack.json` ghi nhà cung cấp, máy chủ, danh sách model, ngân sách tháng. `nguoi_duyet` để trống thì code chặn, không request nào đi ra. Đổi công cụ khác thì viết lại một hàm trong `src/stack.js`, workflow giữ nguyên |
| Bí mật | SDK tự lấy khoá từ môi trường. Code không đọc, không in, không ghi khoá. Test kiểm khoá không có trong log, trace, sổ chi phí, và quét cả thư mục bài |
| Trace | OpenTelemetry của SDK. Mỗi lần chạy là một span cha, mỗi lần gọi model là một span con. Chỉ xuất thời gian, trạng thái, số token, không xuất nội dung |
| Báo cáo chi phí | `node cli.js chi-phi`: tiền theo bước và theo phiên bản, tính riêng token vào, ghi cache, đọc cache, token ra. Cảnh báo từ 80% ngân sách tháng, chặn khi hết |

Kết quả chạy thử cả workflow qua SDK: `w04/ket-qua.md` (tạo lại bằng `node w04/thu.js`, số token là số giả).

Lần thử đầu lộ ra một lỗi: ba nhánh song song giữ chỗ 0,48 USD, cộng phần đã dùng thì quá trần 0,5 USD của một lần chạy, nên nhánh thứ ba bị chặn. Trần cho chế độ API được nâng lên 1 USD.

Để chạy thật: người có quyền điền `nguoi_duyet` và `ngay_duyet`, người chạy đăng nhập bằng `ant auth login` (hoặc đặt `ANTHROPIC_API_KEY`, cách cài: [ant CLI](https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart)), rồi `node cli.js viet v1.4.0 --api`. Model Opus 5.6 yêu cầu lưu dữ liệu 30 ngày, nên cần hỏi trước khi dùng dữ liệu thật.

## Nguồn (đọc ngày 31/12/2026)

- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- [Giá model và giá cache](https://platform.claude.com/docs/en/about-claude/pricing)
