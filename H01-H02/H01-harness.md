# H01. Harness

Harness là phần code bao quanh model: đưa ngữ cảnh vào, chạy tool, giữ quyền, giữ giới hạn, ghi log. Model chỉ sinh ra chữ và đề xuất.

```
người dùng → [ngữ cảnh: system, CLAUDE.md, danh sách skill, tool] → MODEL
                         ↑                                            │ đề xuất gọi tool
                 kết quả tool                                         ▼
                         └── chạy tool ← quyền và hook ← kiểm input ← HARNESS → log, giới hạn, dừng
```

| Model đề xuất | Harness quyết định và làm |
|---|---|
| Gọi tool nào, tham số gì | Kiểm schema, xét quyền, chạy, đặt timeout, thử lại |
| "Đã xong" | Kiểm bằng chứng, chạy test ở cổng hoàn thành |
| Kế hoạch | Lưu file, so mã băm khi người duyệt |
| Nội dung lệnh shell | Hook chặn, hỏi người, hoặc cho qua |

Ví dụ thật trong bài của mình: vòng lặp ở `src/agent.js` của ci-agent, quyền và hook ở A06, hai chế độ plan và execute ở A04.

## Cấu hình quyền đã thử

`A06/.claude/settings.json`. Thứ tự xét là deny, rồi ask, rồi allow. Hook trả về "allow" cũng không vượt được luật deny. Đã đưa 25 lệnh cho hook xét, 25/25 đúng. Phần allow, ask, deny chưa thử trong phiên Claude Code thật.

## Tự viết vòng lặp hay dùng framework

| | Tự viết | Framework hoặc Claude Code |
|---|---|---|
| Được | Thấy rõ từng yêu cầu, dễ sửa lỗi, ít phụ thuộc | Có sẵn quyền, hook, subagent, nén ngữ cảnh |
| Mất | Tự lo thử lại, giới hạn, log | Thêm một lớp che prompt và phản hồi |

| Nhu cầu | Tự viết trong bài này | Khi nào nên dùng đồ có sẵn |
|---|---|---|
| Lưu trạng thái | File JSON sau mỗi bước (A02) | Nhiều máy, nhiều người chạy cùng lúc |
| Duyệt | Mã băm kế hoạch, bản nháp (A04, W01) | Cần màn hình duyệt và phân quyền |
| Trace | JSONL có run_id (A08) | Cần tìm kiếm, cảnh báo trên nhiều dự án |
| Sandbox | Chưa có, chỉ có tool chỉ đọc và hook | Agent phải chạy lệnh hoặc code lạ |

Bài này chọn tự viết vì agent chỉ đọc, chạy trên một máy, và mục đích là hiểu từng bước. Nếu agent phải chạy lệnh thật thì mình chọn đồ có sẵn. Mình đã làm lại một luồng nhỏ bằng LangGraph để so sánh bằng trải nghiệm, kết quả ở [thu-langgraph](thu-langgraph/README.md). Claude Agent SDK thì chưa thử.

Nên bắt đầu từ vòng lặp đơn giản, và hiểu code bên dưới nếu dùng framework.

## Nguồn (đọc ngày 31/12/2026)

- [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents)
- [Hooks](https://code.claude.com/docs/en/hooks), [Permissions](https://code.claude.com/docs/en/permissions)
