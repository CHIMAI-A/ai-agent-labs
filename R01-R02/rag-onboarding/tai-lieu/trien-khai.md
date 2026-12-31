---
title: Hướng dẫn triển khai
date: 2026-11-20
---
## Lịch triển khai
Dự án triển khai lên production vào thứ Ba và thứ Năm, lúc 10 giờ sáng. Không triển khai vào thứ Sáu.

## Môi trường
Có ba môi trường là dev, staging và production. Mọi thay đổi phải ở staging ít nhất một ngày trước khi lên production.

## Rollback
Chạy lệnh pnpm release:rollback kèm số phiên bản cần quay về. Báo vào kênh trực ngay sau khi rollback.
