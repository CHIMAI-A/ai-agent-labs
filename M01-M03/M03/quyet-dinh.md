# Quyết định khi hai kết quả khác nhau

Người gộp: một phiên duy nhất. Agent khác không tự sửa bản đã gộp.

## 1. Hai bản code mã giảm giá

Hai bản được viết độc lập từ cùng yêu cầu. Cả hai đều qua bài kiểm ẩn 22/22. Chạy cùng 28.436 input (`so-sanh.mjs`) thì thấy hai chỗ khác nhau.

| Input | Bản nhiều agent | Bản một agent | Quyết định | Bằng chứng |
|---|---|---|---|---|
| Giảm 33,3% của 100.000 | 33.300 | 33.299 | 33.300 | Tính bằng số nguyên: 100000 × 333 / 1000 = 33300. Bản kia sai 1 đồng do số thập phân |
| `toiDa: null` | Không giới hạn | Giảm 0 | Không giới hạn | Yêu cầu chỉ nói "có thể không có". Hiểu `null` là không có thì hợp lý hơn, vì dữ liệu lấy từ database thường là `null` |

Chỗ thứ nhất có đáp án chắc chắn. Chỗ thứ hai yêu cầu chưa nói rõ, đây là lựa chọn của người gộp và cần chủ yêu cầu xác nhận. Cả hai đã thành test ở `test/gop.test.js`: bản được chọn đạt, bản kia trượt cả hai.

## 2. Vì sao báo cáo ngày chậm

Một agent chỉ được đọc log, một agent chỉ được đọc code. Mình dự tính hai bên sẽ kết luận khác nhau, nhưng cả hai đều chỉ ra bước xử lý sau khi tải. Khác nhau ở độ chắc chắn: agent đọc log nói "medium" và đề nghị đo thêm, agent đọc code nói "high" và chỉ đúng hàm `boTrung`.

Người gộp đo lại 3 lần (`do.txt`): tải khoảng 305 ms, bỏ trùng khoảng 460 ms. Dùng `Set` thì bỏ trùng còn khoảng 3 ms, kết quả giống hệt. Chọn sửa `boTrung`.
