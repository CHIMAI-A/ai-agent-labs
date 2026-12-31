---
title: Cài đặt môi trường
date: 2026-10-05
---
## Phần mềm cần có
Dự án Demo Shop cần Node.js 24, pnpm 10 và Docker Desktop. Không dùng npm hay yarn vì lockfile chỉ có cho pnpm.

## Chạy dự án lần đầu
Chép file .env.example thành .env.local. Chạy docker compose up -d để bật cơ sở dữ liệu, sau đó pnpm install và pnpm dev. Trang web mở ở cổng 4300.

## Lỗi hay gặp khi cài
Nếu pnpm dev báo ECONNREFUSED 5432 thì cơ sở dữ liệu chưa bật. Mở Docker Desktop rồi chạy lại docker compose up -d.
