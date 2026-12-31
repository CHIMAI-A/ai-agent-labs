---
title: Kiến trúc tổng quan
date: 2026-07-02
---
## Các phần chính
Hệ thống gồm web viết bằng Next.js, api viết bằng Fastify và worker xử lý việc chạy nền. Cả ba nằm trong một monorepo.

## Cơ sở dữ liệu
Dữ liệu chính nằm ở PostgreSQL 17. Redis chỉ dùng làm hàng đợi và bộ nhớ đệm, mất dữ liệu Redis không làm mất đơn hàng.

## Thanh toán
Worker gọi cổng thanh toán, thử lại tối đa 5 lần khi lỗi tạm thời. Mỗi lần gọi kèm mã đơn hàng để không trừ tiền hai lần.
