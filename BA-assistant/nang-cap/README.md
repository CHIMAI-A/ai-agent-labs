# Nâng cấp trợ lý BA, học từ bộ skill của BA Zone

Nguồn: [bài giới thiệu của BA Zone](https://bazone.org/p/qua-cuoi-nam-2026-tu-ba-zone-bo-ai) và bốn bộ skill của Phúc NT, BA Zone. Đọc ngày 01/01/2027.

| Skill | Giấy phép | Dùng gì ở đây |
|---|---|---|
| [product-discovery](https://github.com/phucnt-bazone-vietnam/product-discovery) | MIT | Tìm vấn đề trước khi bàn giải pháp |
| [ba-zone-user-story-ac-writer](https://github.com/phucnt-bazone-vietnam/ba-zone-user-story-ac-writer) | BA Zone Community | Tiêu chí đủ ba loại: thường, biên, lỗi |
| [bpmn-process-modeler](https://github.com/phucnt-bazone-vietnam/bpmn-process-modeler) | BA Zone Community | Script vẽ BPMN và cách rà lỗ hổng |
| [use-case-writer](https://github.com/phucnt-bazone-vietnam/use-case-writer) | BA Zone Community | Chưa dùng: skill này luôn viết bằng tiếng Anh, từng phần một |

Repo này không chép file của skill. Prompt được viết lại trong [prompt.js](prompt.js). Muốn vẽ sơ đồ thì tải skill BPMN từ link trên.

## Đã đổi gì

| | Trước | Sau |
|---|---|---|
| Hỏi khách | 5 mục, không hỏi mục tiêu | Thêm mục tiêu. Khách nêu sẵn giải pháp thì hỏi vấn đề đứng sau trước |
| Viết tiêu chí | Ít nhất 2 tiêu chí mỗi story | Xét đủ thường, biên, lỗi. Khách chưa nói kết quả thì ghi thành câu hỏi |
| Quy trình | Chưa có | Vẽ BPMN, mở được bằng bpmn.io và draw.io, rồi rà lỗ hổng |

**Một chỗ cố ý làm khác skill.** Skill yêu cầu mỗi story có ít nhất 3 tiêu chí, kèm số liệu và câu thông báo cụ thể. Nếu khách chưa nói mà vẫn bắt đủ, AI dễ tự bịa. Ở đây code chỉ giữ tiêu chí có câu trích đúng trong yêu cầu, phần còn lại thành câu hỏi cho khách.

## Kết quả

Mỗi bản chạy 2 lượt. Người chấm là một phiên Claude khác, không biết bản nào cũ, bản nào mới. Bảng đầy đủ và lý do từng ca: [bang.md](bang.md).

| Viết story, 5 yêu cầu × 2 lượt | Trước | Sau |
|---|---|---|
| Điều khách không nói mà tự thêm | 7 | 0 |
| Chỗ trống quan trọng mà không hỏi lại | 21 | 11 |
| Tiêu chí không kiểm được | 7 | 4 |
| Số tiêu chí trung bình mỗi bài | 8,5 | 6,6 |

Người chấm chọn bản sau 6 lần, ngang 4 lần, bản trước 0 lần.

| Hỏi khách ở lượt đầu | Trước | Sau |
|---|---|---|
| 5 yêu cầu nêu sẵn giải pháp: số câu hỏi về vấn đề | 0/30 | 30/30 |
| Yêu cầu đã nói rõ vấn đề: số câu hỏi lại về vấn đề | 0 | 0 |

**Một cuộc hỏi trọn vẹn** với yêu cầu "làm chatbot AI": agent tìm ra vấn đề thật là buổi tối không ai trả lời phí giao và tình trạng đơn, rồi viết 3 story. [Kết quả](ket-qua/tron-ven.json), [log](logs/tron-ven.jsonl).

**Sơ đồ đặt hàng online** của bài M01: [SVG](ket-qua/dat-hang.svg), [BPMN](ket-qua/dat-hang.bpmn), [draw.io](ket-qua/dat-hang.drawio). Agent nêu [5 lỗ hổng](ket-qua/dat-hang.lo-hong.json). Ví dụ: hàng chỉ được giữ 15 phút nhưng khách có 24 giờ để chuyển khoản, nên một món có thể bán cho hai người.

## Lỗi của bản nâng cấp đầu tiên

Với yêu cầu dài nhất (S1), bản đầu hỏng cả 2 lượt. Code đòi mỗi story đủ ba loại, thiếu một chỗ là bỏ cả bài mà không nói thiếu gì. [Kết quả lúc đó](ket-qua/truoc-khi-sua), [log](logs/so-moi-1.jsonl).

Cách sửa: code nói rõ chỗ thiếu để model bổ sung một lần, vẫn thiếu thì giữ bài và ghi chú cho BA. Số liệu ở bảng trên lấy S1 từ lần chạy lại. Lần đó model làm đủ ngay, nên bước bổ sung mới được kiểm bằng test.

## Giới hạn

- **Bộ thử nhỏ**, tự viết, dữ liệu giả lập. Người viết, người chấm đều là Claude Sonnet, chưa có BA nào chấm.
- **Điểm phần hỏi khách gần như đương nhiên:** prompt mới bảo hỏi vấn đề trước, và bảng đo đúng điều đó. Nó cho thấy agent làm theo, chưa chứng minh yêu cầu cuối cùng tốt hơn.
- **Hỏi lâu hơn.** Cuộc hỏi trọn vẹn dùng hết 5 vòng, đúng bằng giới hạn. Khách bận có thể thấy nhiều.
- **Phần BPMN mới chạy một lần.** Script của skill báo 0 lỗi luật và bố cục, nhưng chưa kiểm theo chuẩn XSD của OMG vì máy chưa có thư viện `lxml`. Sơ đồ khá dài theo chiều ngang.
- **Mâu thuẫn 15 phút và 24 giờ không phải phát hiện riêng của bản mới.** Agent Rủi ro ở M01 cũng hỏi đúng chỗ này trong 1 trên 2 lần chạy.

## Chạy lại

```bash
node --test
BPMN_SKILL=/đường/dẫn/bpmn-process-modeler node nang-cap/chay.js ve
node nang-cap/chay.js bang
```

Cách gọi model giống các bài khác: qua file, chưa gọi API. Bài do Claude làm cùng người học.
