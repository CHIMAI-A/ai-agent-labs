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

`M02/phieu-giao-viec.md`: mục tiêu, lý do, phạm vi, đầu vào, công cụ, đầu ra, điều kiện dừng. `M02/ket-qua.json` là báo cáo thật của ba agent. Người gộp kiểm lại: đúng file được phép, test chạy lại đạt. Phiếu đầu có điều kiện dừng nhưng thiếu ngân sách.

Phiếu bản mới ở `do-lai/phieu-giao-viec.md` có thêm ngân sách: số lần gọi tool, 90.000 token, 3 phút. Đã dùng thật cho 12 agent. Lần giao đầu bị hỏng cả 12 vì phiếu viết đường dẫn mơ hồ, cách sửa ghi trong chính file đó.

## M03. Hai kết quả khác nhau

Chi tiết ở `M03/quyet-dinh.md`.

## Chọn cách phối hợp

| Cách | Hợp khi | Với bài này |
|---|---|---|
| Một agent | Việc vừa một ngữ cảnh, các phần liên quan nhau | Đủ dùng và rẻ nhất |
| Một người điều phối, nhiều worker | Các phần độc lập, cần một nơi gộp | Đã chọn, để tập chạy song song |
| Nhiều tầng | Quá nhiều việc cho một người điều phối | Thừa |
| Chuyển tay | Từng giai đoạn cần quyền hoặc chuyên môn khác nhau | Không có giai đoạn như vậy |

## Dự báo trước, rồi đo lại

Việc: tìm 24 lỗi cài sẵn trong 6 file. `do-lai/du-bao.md` viết xong trước khi chạy. Mỗi cách 3 lượt, cùng model Haiku, chấm bằng code (`node do-lai/cham.mjs`). Từng lỗi được chứng minh là có thật bằng cách chạy hàm (`node do-lai/dap-an.mjs`).

| | Một agent | Ba agent | Dự báo |
|---|---|---|---|
| Lỗi tìm được, trung bình | 24/24 | 24/24 | Ba agent hơn 1 đến 3 lỗi: **sai** |
| Token, trung bình | 68.750 | 185.950 | Gấp khoảng 2,8 lần. Đo được 2,7: **đúng** |
| Thời gian, trung bình | 30 giây | 19 giây | Không dự báo |

**Kết luận:** chất lượng không tăng, token gấp 2,7 lần, chỉ nhanh hơn 11 giây. Theo ngưỡng đặt trước (phải thêm ít nhất 2 lỗi), chọn **một agent**. Cả hai cách đều đạt tối đa nên bài đo này quá dễ để phân biệt chất lượng. Muốn thấy khác biệt cần việc lớn hơn một ngữ cảnh.

**Lần đo thứ hai, bài khó hơn** (`do-lai-2/`): 8 file, 32 lỗi, nhiều lỗi chỉ lộ khi gọi hai lần, chạy song song hoặc ở đúng giá trị biên. Dự báo và luật dừng cũng viết trước. Một agent tìm được 32, 31, 31 lỗi trên 32, trung bình 31,3, tốn khoảng 78.600 token và 51 giây. Luật dừng là "từ 31/32 trở lên thì không còn chỗ để hơn", nên bên bốn agent **không được chạy**.

**Nói thẳng:** qua hai lần đo, mình chưa cho thấy được nhiều agent cho chất lượng cao hơn. Điều đo được là: với việc soát code có yêu cầu rõ và vừa một ngữ cảnh, một agent là đủ. Nhiều agent chỉ đổi token lấy thời gian. Mình không chọn đề cho đến khi ra kết quả đẹp.

Token gần như chỉ phụ thuộc vào số agent, vì mỗi agent mang theo một phần ngữ cảnh chung rất lớn. 12 agent không đọc được file nào vẫn tốn trung bình 58.677 token mỗi agent (`do-lai/luot-bi-bo.json`). Bài của Anthropic nêu mức khoảng 15 lần so với chat cho hệ nhiều agent, và nói phần lớn việc viết code không hợp để chia nhỏ.

**MCP và A2A:** MCP nối một agent với tool và dữ liệu của nó. A2A nối các agent độc lập với nhau. Bài này không cần A2A. Tin nhắn từ agent khác là dữ liệu chưa tin được, nên mọi báo cáo đều được kiểm lại bằng git và test.

## Nguồn (đọc ngày 31/12/2026)

- [Multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system)
- [A2A and MCP](https://a2a-protocol.org/latest/topics/a2a-and-mcp/)
