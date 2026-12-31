# Phiếu giao việc

Mỗi agent nhận đúng một phiếu. `{...}` là phần thay đổi theo từng agent.

- **Mục tiêu:** làm phần {số} trong `YEU-CAU.md`: {tên phần}.
- **Vì sao:** ba phần được làm song song ở ba branch rồi gộp lại, nên mỗi phần phải tự chạy được.
- **Phạm vi được sửa:** chỉ `src/{phần}.js` và `test/{phần}.test.js` trong thư mục {worktree}. Không sửa file khác, không đổi branch, không push.
- **Đầu vào:** `YEU-CAU.md` trong thư mục đó. Chỗ chưa rõ thì chọn cách hiểu sát chữ nhất và ghi vào `assumptions`.
- **Công cụ:** đọc, ghi file trong worktree, `node --test`, `git add`, `git commit`. Không cài thêm thư viện.
- **Đầu ra:** một commit trên branch đang có, và báo cáo JSON: `{"status": "done | blocked", "commit": "...", "files": [...], "tests": {"pass": 0, "fail": 0}, "evidence": "dòng tổng kết của node --test", "assumptions": [...]}`
- **Điều kiện dừng:** test của phần này đạt và đã commit. Sau 3 lần sửa mà test vẫn lỗi thì dừng, báo `blocked` kèm lỗi.
