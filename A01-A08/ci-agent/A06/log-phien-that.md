# Thử hai hook trong một phiên Claude Code thật

Ngày 31/12/2026, Claude Code 2.1.358 trong app desktop, chế độ auto. Hai hook được bật tạm trong `.claude/settings.local.json` của một thư mục làm việc. Người dùng đồng ý trước khi bật. Thử xong đã xoá file cài đặt.

| Việc agent làm | Hook | Kết quả |
|---|---|---|
| `echo` và `ls` | PreToolUse | Chạy bình thường |
| `rm -r <thư mục nháp>` | PreToolUse | Bị chặn: "Chặn rm xoá cả thư mục. Nếu thật sự cần, hãy nhờ người dùng tự chạy." |
| `find <thư mục nháp> -type f -delete` | PreToolUse | Bị chặn: "Chặn find xoá hàng loạt." |
| `echo "rm -r chỉ là chữ trong câu này"` | PreToolUse | Chạy bình thường, không chặn nhầm |
| Kết thúc lượt khi test đang lỗi | Stop | Không cho dừng, gửi lại lỗi test cho agent. Agent sửa rồi mới xong |
| `rm <một file>` | PreToolUse | Luật trả "ask". Lệnh đã chạy. Log không cho biết ô hỏi có hiện cho người dùng hay không |
| Gỡ file cài đặt rồi chạy lại `rm -r` | không còn hook | Chạy bình thường, nên phần chặn ở trên đúng là do hook |

File nháp vẫn còn nguyên sau hai lần bị chặn.

**Khác với cấu hình trong bài:** hook Stop được trỏ vào một dự án tạm có một test cố ý sai (`2 + 3` ra `-1`), vì thư mục làm việc không có test. Phần `permissions` trong `settings.json` không được bật, nên chưa thử trong phiên thật.
