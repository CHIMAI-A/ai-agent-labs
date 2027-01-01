# AI agent labs

Bài thực hành khoá học AI, phần agent, nhiều agent, điều phối, workflow, harness và RAG. Mọi dữ liệu là giả lập.

| Mã | Nội dung | Thư mục |
|---|---|---|
| A01–A08 | Agent điều tra lỗi CI: vòng lặp, kế hoạch, eval, quyền, ngữ cảnh, hook, subagent, trace | [ci-agent](A01-A08/ci-agent) |
| M01–M03 | Ba agent làm song song, phiếu giao việc, xử lý kết quả khác nhau | [M01-M03](M01-M03), branch ở [demo-don-hang](https://github.com/CHIMAI-A/demo-don-hang) |
| O01–O03 | Orchestrator review code: định tuyến, ngân sách, tổng hợp | [review-orchestrator](O01-O03/review-orchestrator) |
| W01–W04 | Workflow viết release notes có cổng kiểm, người duyệt, trace và báo cáo chi phí | [release-notes](W01-W03/release-notes) |
| A01–A08, M01, O01 | Trợ lý AI cho BA: thu thập yêu cầu, chấm điểm, tool, bộ nhớ, duyệt, nhiều agent | [BA-assistant](BA-assistant) |
| H01–H02 | Harness, và log nạp skill | [H01-H02](H01-H02) |
| R01–R02 | RAG có trích nguồn và bộ câu hỏi đánh giá | [rag-onboarding](R01-R02/rag-onboarding) |

**Đọc trước khi chấm:** chưa có API key nên chưa bài nào gọi Claude API trực tiếp. Quyết định của model trong các log do phiên Claude riêng trả lời, và số token là ước lượng, trừ khi ghi khác. Code và README được làm cùng Claude Code.
