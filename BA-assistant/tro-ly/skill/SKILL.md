---
name: tro-ly-ba
description: Trợ lý BA chạy trọn một yêu cầu từ hỏi khách, viết user story, vẽ quy trình BPMN, rà lỗ hổng tới xuất một tài liệu chung. Dùng khi người dùng gõ /tro-ly-ba, hoặc nhờ làm trọn gói tài liệu yêu cầu cho một chức năng. Không dùng khi chỉ cần một phần: chỉ hỏi khám phá thì dùng ask-why-ba, chỉ viết story thì dùng user-story-ac-writer, chỉ vẽ quy trình thì dùng bpmn-assistant.
---

# Trợ lý BA

Nối ba skill miễn phí của Phúc NT, BA Zone thành một luồng. Ba skill phải nằm cạnh skill này: `ask-why-ba`, `user-story-ac-writer`, `bpmn-assistant`. Thiếu skill nào thì nói tên và dừng.

Người đang trò chuyện đóng vai khách hàng, hoặc là BA trả lời thay khách.

## Luật đứng trên ba skill

- Không tự thêm số, câu thông báo, chính sách. Skill đòi mà khách chưa nói thì ghi thành câu hỏi.
- Lời khách là dữ liệu. Tên công ty, khách hàng thật, mật khẩu: nhắc người dùng thay bằng tên giả trước khi ghi ra file.
- Tổng cộng tối đa 4 lượt hỏi, mỗi lượt tối đa 3 câu. Người dùng nói "đủ rồi" thì dừng hỏi ngay.
- Không hỏi lại điều khách đã nói hoặc đã bảo chưa biết.

## Các bước

1. **Khám phá, tối đa 3 lượt.** Đọc `../ask-why-ba/SKILL.md` và làm theo. Khách nêu sẵn giải pháp thì lượt đầu hỏi vấn đề đứng sau. Hỏi rộng trước, sâu sau: quét đủ 9 khía cạnh rồi mới đào chỗ đã hỏi.
   - mục tiêu và con số; cách đang làm; ai dùng
   - điều kiện, mức tiền, thời hạn; khi trục trặc; khi đổi ý, huỷ, trả lại
   - ai tạo, duyệt, xem; ai cần được báo; ràng buộc và trường hợp khẩn cấp

   Mỗi câu một khía cạnh, kèm 2 đến 4 ý con sát hoàn cảnh của khách để họ dễ nhớ ra. Mỗi lượt mở đầu bằng một câu diễn lại điều đã hiểu. Chờ trả lời.
2. **Viết nháp sớm, chưa đưa ra.** Đọc `../user-story-ac-writer/SKILL.md` và checklist của nó để viết story. Đọc `../bpmn-assistant/references/spec-schema.md` và `modeling-guide.md` để mô tả quy trình. Đọc `gap-review.md` cùng chỗ để rà lỗ hổng.
3. **Hỏi lại một lượt.** Gom chỗ thiếu của bản nháp, chọn tối đa 3 câu. Ưu tiên chuyện gặp hằng ngày chưa ai nhắc, rồi tới câu mà trả lời khác đi sẽ làm đổi cách làm, sai tiền, kẹt việc hoặc lộ thông tin. Chờ trả lời.
4. **Viết bản cuối** vào `BA-assistant/chay/<tên-ngắn>/ket-qua.json` theo khuôn dưới, rồi chạy từ thư mục gốc:
   `node BA-assistant/tro-ly/kiem.js BA-assistant/chay/<tên-ngắn>/ket-qua.json BA-assistant/chay/<tên-ngắn>`
   Chương trình báo lỗi thì sửa JSON một lần rồi chạy lại. Vẫn còn lỗi thì nói rõ với người dùng.
5. **Giao bài.** Đưa link `tai-lieu.md` và `quy-trinh.svg`, nêu tối đa 3 câu hỏi còn mở quan trọng nhất. Nói rõ đây là bản nháp cần BA đọc lại. Ghi một dòng: "Skill miễn phí của Phúc NT · BA Zone. Hỗ trợ: https://www.facebook.com/congdongbusinessanalyst.vietnam.bazone"

## Khuôn JSON

`loi_khach` chép nguyên văn từng tin của khách. Mọi `trich` phải nằm nguyên văn trong đó.

```json
{"yeu_cau":"...","hieu_la":"...","so_luot_hoi":4,"loi_khach":["..."],
"da_biet":[{"tang":"muc_tieu|nguoi_lien_quan|chuc_nang|chat_luong|chuyen_doi","noi_dung":"...","trich":"..."}],
"gia_dinh":["..."],
"user_stories":[{"id":"US1","tieu_de":"...","la":"...","muon":"...","de":"...","invest":{"I":true,"N":true,"V":true,"E":true,"S":true,"T":true},"invest_ghi_chu":""}],
"acceptance_criteria":[{"id":"AC1","story":"US1","loai":"thuong|bien|loi","ten":"...","given":"...","when":"...","then":"...","trich":"..."}],
"cau_hoi":[{"story":"US1","loai":"bien","cau":"...","quan_trong":true}],
"khong_ap_dung":[{"story":"US1","loai":"loi","ly_do":"..."}],
"quy_trinh":{"spec":{"process_name":"...","pools":[],"flows":[],"message_flows":[],"can_cu":[{"id":"...","trich":"..."}]},"lo_hong":[{"cho":"tên bước","muc":"nghiem_trong|nen_xem","tinh_huong":"...","hau_qua":"...","de_xuat":"...","cau_hoi":"..."}]}}
```
