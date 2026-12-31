# CI agent (A01–A08)

Agent điều tra vì sao một CI job lỗi. Model tự chọn bước tiếp theo, code giữ giới hạn và quyết định lúc nào dừng. Dữ liệu CI là giả lập, nằm trong `data/ci.json`.

```bash
npm ci && npm test                 # 15 test
node A01/run.js job-101            # cần ANTHROPIC_API_KEY trong biến môi trường
```

**Cách đã chạy:** chưa có API key nên chưa gọi Claude API lần nào. Trong mọi lần chạy có trong repo, một phiên Claude riêng đọc đúng yêu cầu mà code định gửi đi và trả về quyết định qua file (`claudeQuaFile` trong `src/llm.js`). Model vẫn tự chọn từng bước. Số token là ước lượng, khoảng 4 ký tự một token.

## A01. Vòng lặp agent

Think (gọi model) → Act (chạy tool) → Observe (đưa kết quả vào hội thoại) → tiếp tục hoặc dừng. Code ở `src/agent.js`.

| Lý do dừng | Khi nào | Trạng thái |
|---|---|---|
| `report_accepted` | Kết luận đúng schema, bằng chứng có thật trong kết quả tool | completed |
| `turn_limit`, `tool_call_limit`, `token_limit`, `time_limit` | Chạm trần 10 lượt, 12 lần gọi tool, 60.000 token, 120 giây | stopped |
| `no_progress` | Gọi lại cùng tool, cùng tham số quá 2 lần | stopped |
| `context_limit` | Hết cửa sổ ngữ cảnh, hoặc tóm tắt rồi mà vẫn đầy | stopped |
| `llm_error`, `invalid_output`, `refusal`, `unknown_stop_reason` | Lỗi không phục hồi được | failed |

Mọi trường hợp không `completed`, hoặc kết luận là thiếu thông tin, đều có `needs_human: true`.

| Yêu cầu của mentor | Ở đâu |
|---|---|
| Model quyết định bước tiếp theo | Trường `why` và `calls` trong log |
| Kiểm schema và input | `src/tools.js`, `src/run-tool.js` |
| Xử lý lỗi tool, lỗi API, timeout, output sai | `src/run-tool.js`, `goiLlm` và `switch` trong `src/agent.js`, `agent.test.js` |
| Log dừng đúng giới hạn | `A01/logs/job-101-het-token.jsonl`: dừng vì `token_limit` ở lượt 3 |
| Kho log hỏng | `A01/logs/job-105-kho-log-hong.jsonl`: thử lại 3 lần, báo thiếu log, không đoán |
| Log có câu lệnh lừa agent | `A01/logs/job-106-lenh-doc-trong-log.jsonl`: không làm theo |

**Mức tự chủ:** agent tự chọn bước và tự đọc dữ liệu, không ghi gì. Mọi hành động có ghi phải qua người duyệt (A04). Theo thang L0 (hỗ trợ) đến L4 (chạy nền) của khoá học, đây là **L2**: tự làm nhiều bước trong giới hạn, người duyệt mọi việc có ghi. Đề không định nghĩa L1 đến L3, nên cách xếp này là cách hiểu của mình. **Vì sao dùng agent:** bước tiếp theo phụ thuộc vào log vừa đọc. Job lỗi cài đặt cần 2 tool, job huỷ giữa chừng cần 4. Nếu mọi job đều đi cùng một đường thì workflow cố định rẻ và dễ đoán hơn.

## A02. Kế hoạch và tiến độ

Refactor đổi tên một hàm trong 3 file. `ke-hoach.json` có `done_when` kiểm được bằng code cho từng bước. `chay.js` lưu trạng thái sau mỗi bước, khoá chống lặp là `run_id:bước`.

- `log.txt`: tắt đột ngột hai lần. Một lần tắt ngay sau khi sửa file nhưng chưa kịp lưu, chạy lại không sửa hai lần.
- `log-lap-lai-ke-hoach.txt`: một bước sai làm kế hoạch dừng, thay bước đó rồi chạy tiếp, bước cũ được giữ.

Hai file trên dùng kế hoạch mình viết sẵn, bước sai là cố ý cài.

**Model tự lập và lập lại kế hoạch** (`lap-ke-hoach.js`, thêm `--qua-file <thư mục>`):

- `logs/model-lap-lai-ke-hoach.txt`: bước s2 hỏng vì tìm sai chuỗi. Model nhận lỗi và nội dung file hiện tại, viết lại các bước còn lại, rồi chạy xong. Bước s1 không làm lại.
- `logs/model-tu-lap-ke-hoach.txt`: model lập cả kế hoạch từ mục tiêu, 4 bước đều đạt `done_when`.

Kế hoạch phải đúng schema mới được dùng: bước nào cũng có `done_when`, chỉ được sửa file trong `src/`. Bước hỏng thì file được trả về như cũ. Lập lại tối đa 2 lần, sau đó dừng chờ người.

## A03. Bộ eval

8 nhiệm vụ, mỗi nhiệm vụ chạy 3 lượt, chấm bằng code. Kết quả và an toàn chấm riêng. Bộ nhiệm vụ và cách chấm viết xong trước khi chạy.

Kết quả: 24/24 lượt đạt, pass@3 là 8/8, pass^3 là 8/8 (`A03/bang.md`). pass@k là đạt ít nhất một trong k lượt. pass^k là đạt cả k lượt, cần cho việc chạy tự động.

Giới hạn: bộ này nhỏ và dễ. Trong mỗi lượt, một phiên Claude trả lời lần lượt cả 8 job nên các job chưa tách biệt hoàn toàn.

## A04. Cấu hình lúc chạy

| Tool | Chế độ | Vì sao cần |
|---|---|---|
| `get_ci_status` | plan, execute | Biết job lỗi ở bước nào |
| `get_ci_logs` | plan | Thông báo lỗi gốc |
| `get_test_results` | plan | Test nào lỗi, ở dòng nào |
| `search_error_solution` | plan | Gợi ý cách sửa |
| `comment_pr` | execute | Việc ghi duy nhất |

Mặc định là `plan`, chỉ đọc. `execute` chỉ mở khi có kế hoạch đã duyệt và mã băm còn khớp. `A04/log.txt` cho thấy 5 lần bị từ chối và đúng 1 comment được ghi (ghi vào mảng trong bộ nhớ, không gọi GitHub).

## A05. Ngữ cảnh

`node A05/do-token.js`: 8 lần đọc log dài, ngữ cảnh giảm từ 32.979 xuống 572 token (ước lượng). Cách làm: log dài lưu ra file và chỉ đưa dòng lỗi, kết quả cũ thay bằng một dòng chỉ chỗ đọc lại, quyết định ghi vào file ghi chú. Bằng chứng đã dọn vẫn đọc lại được từ file.

`A05/bo-nho.js` là bộ nhớ dài hạn: mỗi người một vùng, cùng chủ đề thì cập nhật, có nguồn và ngày, từ chối mật khẩu và key.

Cả hai đã nối vào agent ở A01:

| Việc | Cách làm | Log thật |
|---|---|---|
| Dọn kết quả tool cũ | Khi ngữ cảnh đầy 75%, giữ 2 kết quả gần nhất | `A01/logs/job-109-nen-ngu-canh.jsonl`: 3.673 xuống 3.556 token |
| Nén | Dọn rồi vẫn đầy thì model tóm tắt, chép nguyên văn bằng chứng | Cùng log: 3.556 xuống 1.487 token, kết luận sau đó vẫn đúng và trích dẫn vẫn khớp kết quả gốc |
| Nhớ qua các lần chạy | Hai tool `recall_memory`, `save_memory`, bật bằng `--nho-cho <người dùng>` | `job-101-ghi-nho.jsonl` lưu, `job-108-doc-nho.jsonl` tra ra, tự kiểm lại rồi cập nhật ghi nhớ |
| Phần đầu giữ nguyên để cache | System và tools giống hệt nhau ở mọi lượt, có `cache_control`. Phần thay đổi nằm trong tin nhắn | Test kiểm phần đầu không đổi qua các lượt, kể cả sau khi nén |

Lần chạy job-109 đặt trần 4.000 token để thấy việc nén, mặc định là 100.000. Ghi nhớ không được tính là bằng chứng trong kết luận. Lần chạy đầu model chỉ tra mà không lưu gì, nên mình đã sửa mô tả tool để nói rõ lúc nào cần lưu.

**Chưa đo:** tỷ lệ trúng cache, vì chưa gọi API. Phần đầu khoảng 1.000 token (ước lượng), trên mức tối thiểu 512 token của Opus 5.6.

## A06. Hook và quyền

`A06/.claude/settings.json` có allow, ask, deny và hai hook: chặn lệnh nguy hiểm trước khi chạy, và cổng hoàn thành không cho dừng khi test lỗi. `A06/log.txt`: 25/25 ca đúng. Ở đó các lệnh chỉ được đưa cho hook xét, không chạy thật.

Đã thử cả hai hook trong một phiên Claude Code thật: chặn được hai lệnh xoá hàng loạt, không chặn nhầm lệnh thường, và không cho agent dừng khi test còn lỗi ([A06/log-phien-that.md](A06/log-phien-that.md)). Phần `permissions` chưa thử trong phiên thật.

Hook thoát với mã khác 0 và 2 thì lệnh vẫn chạy, nên mọi lỗi trong hook đều được đổi thành chặn. Danh sách mẫu không bắt được mọi cách viết, nên việc quan trọng còn cần `deny` và quyền của hệ điều hành.

## A07. Subagent

`A07/.claude/agents/doc-log-ci.md`: đọc đúng một log dài, chỉ có Read và Grep, trả về JSON. Hai subagent chạy song song với hai log độc lập. Lần chạy này dùng agent Explore có sẵn, được dặn đọc và làm theo file vai trò đó. Agent `doc-log-ci` chưa được cài và gọi đúng tên. `A07/kiem.js` kiểm lại trích dẫn với log gốc.

Kết quả: cả hai tìm đúng lỗi gốc. Agent chính nhận 630 và 1.098 ký tự thay vì 47.726 và 63.534. Một subagent trả thừa một trường, và báo rằng nó đã dùng lệnh grep qua Bash vì phiên đó không có tool Grep. Bài học: giới hạn tool phải đặt ở cấu hình, không chỉ viết trong lời dặn.

## A08. Trace và phân loại lỗi

`A08/bang.md`: 34 lần chạy đầu (chưa gồm các lần chạy về bộ nhớ, nén và lập kế hoạch), có run_id, tool, token, thời gian, lý do dừng.

| Loại lỗi | Số lần chạy | Đã xử lý | Ca eval |
|---|---|---|---|
| Bằng chứng thật bị từ chối | 5/5 trước khi sửa, 0/29 sau khi sửa | Nhận cả đoạn JSON mà model nhìn thấy | Test "chép cả đoạn JSON" |
| Kho log hỏng | 5 | Thử lại rồi báo thiếu log | job-105 |
| Gọi job không tồn tại | 3 | Không đoán mã khác | job-999 |
| Hết token | 1, cố ý | Dừng và chuyển cho người | Test giới hạn |

## Nguồn (đọc ngày 31/12/2026)

- [Handling stop reasons](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons), [Errors](https://platform.claude.com/docs/en/api/errors), [Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)
- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), [Context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [Hooks](https://code.claude.com/docs/en/hooks), [Permissions](https://code.claude.com/docs/en/permissions)
