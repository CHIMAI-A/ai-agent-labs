# RAG cho người mới vào dự án (R01–R02)

Hỏi đáp từ 7 tài liệu giả lập, 20 đoạn. Không dùng thư viện ngoài.

## R01. Đường đi của một câu hỏi

1. Cắt tài liệu theo mục `##`. Mỗi đoạn giữ file, tiêu đề, mục và ngày (`src/chi-muc.js`).
2. Tìm bằng BM25, lấy 3 đoạn điểm cao nhất.
3. Đưa 3 đoạn vào tin nhắn user, mỗi đoạn có id, tiêu đề, ngày (`src/prompt.js`).
4. Model trích nguyên văn trước, rồi trả lời. Không có thì trả lời đúng câu "Không tìm thấy trong tài liệu."

Ba câu trả lời có trích nguồn, lấy từ `danh-gia/ket-qua/tra-loi.json`:

| Câu hỏi | Trả lời | Nguồn |
|---|---|---|
| Ngày nào trong tuần được triển khai lên production? | Thứ Ba và thứ Năm, lúc 10 giờ sáng. Có bản cũ hơn (2025-03-01) ghi thứ Sáu, không còn áp dụng | `trien-khai#1`, `trien-khai-cu#1` |
| Pull request cần mấy người duyệt? | Ít nhất hai người, và CI phải xanh | `quy-trinh-git#2` |
| Làm sao tránh thu tiền khách hai lần? | Mỗi lần gọi cổng thanh toán phải kèm mã đơn hàng | `kien-truc#3` |

## R02. Đánh giá

15 câu, có 3 câu không có đáp án trong tài liệu. Truy xuất và trả lời được chấm riêng, đều bằng code.

| Số đo | Kết quả |
|---|---|
| recall@1 | 11/12 |
| recall@3 | 12/12 |
| Trích dẫn có thật trong đoạn đã đưa | 12/12 |
| Đúng ý | 12/12 |
| Từ chối đúng câu không có đáp án | 3/3 |

Câu trượt ở recall@1 là lịch triển khai: bản cũ đứng trên bản mới. Lấy 3 đoạn và luật "theo ngày mới nhất" đã xử lý được.

**Giới hạn:** câu trả lời do một phiên Claude riêng viết trong một lần cho cả 15 câu, chưa gọi API. Người soạn tài liệu và câu hỏi là một, nên câu hỏi dùng gần đúng từ trong tài liệu và điểm cao hơn thực tế. BM25 sẽ yếu khi người hỏi dùng từ khác, lúc đó cần thêm embedding. "Trích dẫn có thật" chưa chứng minh mọi ý trong câu trả lời đều có nguồn.

## Khi nào cần RAG

Tài liệu dưới khoảng 200.000 token thì đưa cả vào prompt là đủ, theo bài của Anthropic. Bộ tài liệu này rất nhỏ nên thật ra chưa cần RAG, dùng ở đây để học. RAG hợp khi tài liệu lớn, hay thay đổi, hoặc cần chỉ ra nguồn.

Nếu cho agent tự tìm nhiều vòng: dừng khi mỗi câu hỏi con có từ hai nguồn trở lên, hoặc khi hết ngân sách tìm kiếm. Phần này chưa làm.

## Nguồn (đọc ngày 31/12/2026)

- [Contextual retrieval](https://www.anthropic.com/news/contextual-retrieval)
