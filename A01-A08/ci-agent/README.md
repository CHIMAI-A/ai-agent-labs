# CI agent (A01–A08)

Agent điều tra vì sao một CI job lỗi. Model tự chọn bước tiếp theo, code giữ giới hạn và quyết định lúc nào dừng. Dữ liệu CI là giả lập, nằm trong `data/ci.json`.

```bash
npm ci && npm test                 # 13 test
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
| `context_limit` | Hết cửa sổ ngữ cảnh | stopped |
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

**Mức tự chủ:** agent tự chọn bước và tự đọc dữ liệu, không ghi gì. Mọi hành động có ghi phải qua người duyệt (A04). Theo thang L0 (hỗ trợ) đến L4 (chạy nền) của khoá học, mình tạm xếp L2, cần mentor xác nhận. **Vì sao dùng agent:** bước tiếp theo phụ thuộc vào log vừa đọc. Job lỗi cài đặt cần 2 tool, job huỷ giữa chừng cần 4. Nếu mọi job đều đi cùng một đường thì workflow cố định rẻ và dễ đoán hơn.

## A02. Kế hoạch và tiến độ

Refactor đổi tên một hàm trong 3 file. `ke-hoach.json` có `done_when` kiểm được bằng code cho từng bước. `chay.js` lưu trạng thái sau mỗi bước, khoá chống lặp là `run_id:bước`.

- `log.txt`: tắt đột ngột hai lần. Một lần tắt ngay sau khi sửa file nhưng chưa kịp lưu, chạy lại không sửa hai lần.
- `log-lap-lai-ke-hoach.txt`: một bước sai làm kế hoạch dừng, thay bước đó rồi chạy tiếp, bước cũ được giữ.

Kế hoạch này do mình viết sẵn và cố ý cài một bước sai, không phải model lập.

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

Chưa làm: tóm tắt hội thoại khi gần đầy, và đo prompt caching. Hai module này chưa nối vào agent ở A01.

## A06. Hook và quyền

`A06/.claude/settings.json` có allow, ask, deny và hai hook: chặn lệnh nguy hiểm trước khi chạy, và cổng hoàn thành không cho dừng khi test lỗi. `A06/log.txt`: 25/25 ca đúng. Các lệnh chỉ được đưa cho hook xét, không chạy thật. Chưa thử trong một phiên Claude Code thật.

Hook thoát với mã khác 0 và 2 thì lệnh vẫn chạy, nên mọi lỗi trong hook đều được đổi thành chặn. Danh sách mẫu không bắt được mọi cách viết, nên việc quan trọng còn cần `deny` và quyền của hệ điều hành.

## A07. Subagent

`A07/.claude/agents/doc-log-ci.md`: đọc đúng một log dài, chỉ có Read và Grep, trả về JSON. Hai subagent chạy song song với hai log độc lập. Lần chạy này dùng agent Explore có sẵn, được dặn đọc và làm theo file vai trò đó. Agent `doc-log-ci` chưa được cài và gọi đúng tên. `A07/kiem.js` kiểm lại trích dẫn với log gốc.

Kết quả: cả hai tìm đúng lỗi gốc. Agent chính nhận 630 và 1.098 ký tự thay vì 47.726 và 63.534. Một subagent trả thừa một trường, và báo rằng nó đã dùng lệnh grep qua Bash vì phiên đó không có tool Grep. Bài học: giới hạn tool phải đặt ở cấu hình, không chỉ viết trong lời dặn.

## A08. Trace và phân loại lỗi

`A08/bang.md`: 34 lần chạy, có run_id, tool, token, thời gian, lý do dừng.

| Loại lỗi | Số lần chạy | Đã xử lý | Ca eval |
|---|---|---|---|
| Bằng chứng thật bị từ chối | 5/5 trước khi sửa, 0/29 sau khi sửa | Nhận cả đoạn JSON mà model nhìn thấy | Test "chép cả đoạn JSON" |
| Kho log hỏng | 5 | Thử lại rồi báo thiếu log | job-105 |
| Gọi job không tồn tại | 3 | Không đoán mã khác | job-999 |
| Hết token | 1, cố ý | Dừng và chuyển cho người | Test giới hạn |

## Nguồn (đọc ngày 31/12/2026)

- [Handling stop reasons](https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons), [Errors](https://platform.claude.com/docs/en/api/errors), [Define tools](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)
- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents), [Context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- [Hooks](https://code.claude.com/docs/en/hooks), [Permissions](https://code.claude.com/docs/en/permissions)
