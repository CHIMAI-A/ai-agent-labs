# H02. Skill được tìm thấy, được chọn, được nạp

Trích từ log thật của một phiên Claude Code ngày 26/12/2026. Yêu cầu là review file Python `S01/demo/don_hang.py`, không nhắc tên skill. Đường dẫn cá nhân đã được bỏ.

| Giờ (UTC) | Mức | Chuyện xảy ra |
|---|---|---|
| 16:47:52.775 | 1. Mô tả | Danh sách 37 skill có trong ngữ cảnh. Mỗi skill chỉ có tên và mô tả: "python-code-review: Review file Python (.py) theo checklist cố định của team..." |
| 16:47:55.409 | Chọn | Model gọi `Skill` với `{"skill":"python-code-review","args":"S01/demo/don_hang.py"}` |
| 16:47:55.423 | 2. SKILL.md | Nội dung hướng dẫn được nạp, 1.311 ký tự |
| 16:48:02.486 | 3. File kèm | Model tự đọc `references/checklist.md` khi SKILL.md bảo cần |

Nhờ vậy 36 skill còn lại chỉ tốn chỗ cho phần mô tả. Mô tả quyết định skill có được chọn hay không, nên cần ghi rõ khi nào dùng và khi nào không.

## Nguồn (đọc ngày 31/12/2026)

- [Skills](https://code.claude.com/docs/en/skills)
