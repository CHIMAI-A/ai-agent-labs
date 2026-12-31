# Harness (H01–H02)

> Bản nháp do Claude soạn để ôn tập. Người học sẽ viết lại phần định nghĩa bằng lời của mình.

- [H01: harness gồm những gì](H01-harness.md)
- [H02: log thật của việc nạp skill](H02-log-nap-skill.md)
- [Thử LangGraph và so với bản tự viết](thu-langgraph/README.md)

**Khái niệm.** H01 nói về phần chạy bao quanh model. H02 nói về cách một skill được đưa vào phần chạy đó.

**Định nghĩa.** Harness là chương trình đứng giữa model và máy của bạn. Nó chọn những gì model được thấy, chạy những gì model đề nghị, và dừng khi cần. Với skill: harness luôn cho model thấy tên và mô tả, nạp SKILL.md khi model chọn, và file kèm chỉ được đọc khi hướng dẫn cần tới.

**Khi nào cần.** Cần harness khi model phải dùng tool, làm nhiều bước, hoặc có việc gây hậu quả. Hỏi đáp một lần thì gọi API là đủ. Nên đóng gói thành skill khi một quy trình được lặp lại, có tiêu chuẩn riêng, và không cần có mặt trong mọi cuộc trò chuyện.

**Case study.** Ở H01, harness giữ quyền, giới hạn và điều kiện dừng của agent điều tra CI. Ở H02, harness giữ việc skill nào được liệt kê và nội dung nào được nạp, còn model chọn dùng skill nào.
