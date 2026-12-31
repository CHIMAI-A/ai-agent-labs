# Nhiều agent làm việc cùng lúc (M01–M03)

Repo mẫu có 3 phần độc lập: mã giảm giá, phí giao hàng, xuất CSV. Các agent là phiên Claude thật chạy song song.

## M01. Chạy song song

Mỗi agent một git worktree và một branch: `agent/ma-giam-gia`, `agent/phi-giao`, `agent/xuat-csv`. Không file nào bị hai agent cùng sửa. Một người gộp cả ba vào `main`, không xung đột (`M01-nhat-ky-git.txt`). Các branch nằm ở repo [demo-don-hang](https://github.com/CHIMAI-A/demo-don-hang).

| | 3 agent song song | 1 agent làm cả ba |
|---|---|---|
| Bài kiểm ẩn (viết trước khi giao việc) | 22/22 | 22/22 |
| Khi so hai bản trên 28.436 input | Không thấy lỗi | 1 lỗi rõ ràng (33.299 thay vì 33.300), 1 chỗ yêu cầu chưa nói rõ (`toiDa: null`) |
| Token, theo số Claude Code báo | 184.997 | 66.116 |
| Thời gian | 43 giây (agent lâu nhất) | 56 giây |

Tốn gấp 2,8 lần token để nhanh hơn 12 giây. Mới đo một lần, nên chưa kết luận được bản nhiều agent tốt hơn. Với việc nhỏ như thế này, một agent là đủ.

## M02. Phiếu giao việc

`M02/phieu-giao-viec.md`: mục tiêu, lý do, phạm vi, đầu vào, công cụ, đầu ra, điều kiện dừng. `M02/ket-qua.json` là báo cáo thật của ba agent. Người gộp kiểm lại: đúng file được phép, test chạy lại đạt. Phiếu có điều kiện dừng sau 3 lần sửa, nhưng thiếu ngân sách token và thời gian, lần sau cần thêm.

## M03. Hai kết quả khác nhau

Chi tiết ở `M03/quyet-dinh.md`.

## Chọn cách phối hợp

| Cách | Hợp khi | Với bài này |
|---|---|---|
| Một agent | Việc vừa một ngữ cảnh, các phần liên quan nhau | Đủ dùng và rẻ nhất |
| Một người điều phối, nhiều worker | Các phần độc lập, cần một nơi gộp | Đã chọn, để tập chạy song song |
| Nhiều tầng | Quá nhiều việc cho một người điều phối | Thừa |
| Chuyển tay | Từng giai đoạn cần quyền hoặc chuyên môn khác nhau | Không có giai đoạn như vậy |

Mỗi worker mang theo phần ngữ cảnh chung của mình, nên 3 worker tốn khoảng 3 lần một agent. Đo được 2,8 lần. Mức ước tính này mình viết sau khi chạy, chưa phải dự báo trước. Lần sau cần viết trước. Bài của Anthropic nêu mức khoảng 15 lần so với chat cho hệ nhiều agent, và nói phần lớn việc viết code không hợp để chia nhỏ.

**MCP và A2A:** MCP nối một agent với tool và dữ liệu của nó. A2A nối các agent độc lập với nhau. Bài này không cần A2A. Tin nhắn từ agent khác là dữ liệu chưa tin được, nên mọi báo cáo đều được kiểm lại bằng git và test.

## Nguồn (đọc ngày 31/12/2026)

- [Multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)
- [A2A and MCP](https://a2a-protocol.org/latest/topics/a2a-and-mcp/)
