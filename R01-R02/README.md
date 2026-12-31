# RAG (R01–R02)

> Bản nháp do Claude soạn để ôn tập. Người học sẽ viết lại phần định nghĩa bằng lời của mình.

Code và kết quả ở [rag-onboarding](rag-onboarding).

**Khái niệm.** R01 là trả lời có căn cứ: câu trả lời phải dựa trên đoạn tài liệu và chỉ ra nguồn. R02 là đánh giá RAG.

**Định nghĩa.** RAG là quy trình tìm đoạn liên quan, thêm vào prompt, rồi để model trả lời. Kho tài liệu chỉ là nguồn, không phải RAG. Đánh giá phải tách hai phần: tìm có đúng đoạn không (recall@k), và trả lời có bám vào đoạn đó không. Nếu gộp lại thì không biết sai ở đâu.

**Khi nào cần.** Tài liệu lớn, hay thay đổi, hoặc cần chỉ ra nguồn. RAG thường hợp khi một lần tìm là đủ. Agentic RAG hợp khi phải tìm nhiều vòng, câu sau phụ thuộc câu trước, đổi lại chậm và tốn hơn.

**Dài ngữ cảnh hay truy xuất**

| | Đưa hết vào prompt | Truy xuất |
|---|---|---|
| Cỡ tài liệu | Dưới khoảng 200.000 token | Lớn hơn |
| Độ trễ, chi phí | Tăng theo cỡ tài liệu | Thêm bước tìm, prompt ngắn |
| Nguy cơ chèn lệnh | Mọi tài liệu đều lọt vào | Chỉ đoạn được chọn, vẫn phải coi là dữ liệu |

**Luật dừng cho agentic RAG:** mỗi câu hỏi con có từ hai nguồn trở lên, hoặc đã hết ngân sách tìm kiếm. Đã làm và chạy thử ở [rag-onboarding](rag-onboarding#tìm-nhiều-vòng-có-luật-dừng): code giữ luật dừng, model không tự ý dừng sớm được.

**Case study.** Ở R01, truy xuất chọn 3 đoạn và trích dẫn cho người đọc kiểm lại. Ở R02, trích dẫn được code so với đoạn gốc, và 3 câu không có đáp án kiểm việc từ chối.
