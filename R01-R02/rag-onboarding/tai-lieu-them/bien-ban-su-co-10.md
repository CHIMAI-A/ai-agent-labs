---
title: Biên bản sự cố tháng 10
date: 2026-10-15
---
## Chuyện gì đã xảy ra
Sau khi triển khai, khách không đặt hàng được trong 22 phút. Người trực phản hồi sau 6 phút và chạy rollback.

## Bài học
Kênh trực được báo muộn 10 phút sau khi rollback. Từ nay báo vào kênh trực ngay khi rollback xong.
