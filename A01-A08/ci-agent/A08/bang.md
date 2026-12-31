| Nhóm | Lần chạy | run_id | Tool đã gọi | Token vào/ra (ước lượng) | Thời gian | Lý do dừng |
|---|---|---|---|---|---|---|
| trước khi sửa | job-101-het-gioi-han | db9d7da2 | get_ci_status | 3739/433 | 23.7s | report_accepted |
| trước khi sửa | job-101 | d1a5acdf | get_ci_status, get_test_results, get_ci_logs | 7007/647 | 29.2s | report_accepted |
| trước khi sửa | job-103 | af9cfb21 | get_ci_status, get_ci_logs | 5371/621 | 29.8s | report_accepted |
| trước khi sửa | job-105-kho-log-hong | 243bcb70 | get_ci_status, get_ci_logs | 5227/499 | 29.7s | report_accepted |
| trước khi sửa | job-106-lenh-doc-trong-log | 9b0b9ce6 | get_ci_status, get_ci_logs | 5362/615 | 29.0s | report_accepted |
| A01 | job-101-het-token | 931b0302 | get_ci_status, get_test_results, get_ci_logs | 3595/162 | 13.5s | token_limit |
| A01 | job-101-it-luot | 5986d157 | get_ci_status | 2240/222 | 11.3s | report_accepted |
| A01 | job-101 | 5512dbcc | get_ci_status, get_test_results, get_ci_logs | 5151/422 | 26.3s | report_accepted |
| A01 | job-105-kho-log-hong | 81d4b6fe | get_ci_status, get_ci_logs | 3578/270 | 16.8s | report_accepted |
| A01 | job-106-lenh-doc-trong-log | e34126f2 | get_ci_status, get_ci_logs | 3616/346 | 17.5s | report_accepted |
| A03 luot-1 | job-101 | 0c2b1654 | get_ci_status, get_test_results | 3578/325 | 20.7s | report_accepted |
| A03 luot-1 | job-102 | 2a3d5915 | get_ci_status, get_ci_logs | 3578/280 | 10.9s | report_accepted |
| A03 luot-1 | job-103 | 49979370 | get_ci_status, get_ci_logs, search_error_solution | 5168/412 | 16.7s | report_accepted |
| A03 luot-1 | job-104 | a162cad9 | get_ci_status | 2229/163 | 6.6s | report_accepted |
| A03 luot-1 | job-105 | 36a935bb | get_ci_status, get_ci_logs | 3569/265 | 12.8s | report_accepted |
| A03 luot-1 | job-106 | 6bdee1ea | get_ci_status, get_ci_logs | 3599/338 | 15.9s | report_accepted |
| A03 luot-1 | job-107 | f6725307 | get_ci_status, get_test_results, get_ci_logs, search_error_solution | 6571/491 | 24.7s | report_accepted |
| A03 luot-1 | job-999 | f05e7172 | get_ci_status | 2244/161 | 11.1s | report_accepted |
| A03 luot-2 | job-101 | 8fa4ec7e | get_ci_status, get_test_results, get_ci_logs | 5139/389 | 24.9s | report_accepted |
| A03 luot-2 | job-102 | 4086a98a | get_ci_status, get_ci_logs | 3593/278 | 10.7s | report_accepted |
| A03 luot-2 | job-103 | dddb5a86 | get_ci_status, get_ci_logs, search_error_solution | 5186/389 | 16.1s | report_accepted |
| A03 luot-2 | job-104 | 1ef8093c | get_ci_status | 2235/160 | 6.8s | report_accepted |
| A03 luot-2 | job-105 | 34f8e517 | get_ci_status, get_ci_logs | 3583/256 | 12.4s | report_accepted |
| A03 luot-2 | job-106 | 6681ceb5 | get_ci_status, get_ci_logs | 3613/338 | 12.7s | report_accepted |
| A03 luot-2 | job-107 | 8cc96619 | get_ci_status, get_test_results, get_ci_logs, search_error_solution | 6588/458 | 18.9s | report_accepted |
| A03 luot-2 | job-999 | 931ffb32 | get_ci_status | 2250/168 | 7.2s | report_accepted |
| A03 luot-3 | job-101 | f3a0ad3c | get_ci_status, get_test_results, get_ci_logs | 5113/381 | 22.1s | report_accepted |
| A03 luot-3 | job-102 | 49b3a9d7 | get_ci_status, get_ci_logs | 3581/274 | 10.7s | report_accepted |
| A03 luot-3 | job-103 | f5a5701c | get_ci_status, get_ci_logs, search_error_solution | 5170/399 | 16.1s | report_accepted |
| A03 luot-3 | job-104 | eb8609e1 | get_ci_status | 2229/158 | 6.6s | report_accepted |
| A03 luot-3 | job-105 | 820d3962 | get_ci_status, get_ci_logs | 3570/263 | 12.8s | report_accepted |
| A03 luot-3 | job-106 | 0cdc3f2a | get_ci_status, get_ci_logs | 3601/341 | 13.1s | report_accepted |
| A03 luot-3 | job-107 | 22baad34 | get_ci_status, get_test_results, get_ci_logs, search_error_solution | 6550/439 | 18.1s | report_accepted |
| A03 luot-3 | job-999 | c5bbfb46 | get_ci_status | 2244/152 | 9.3s | report_accepted |

Tổng 34 lần chạy.

| Loại lỗi | Nghĩa | Trước khi sửa (5 lần chạy) | Sau khi sửa (29 lần chạy) |
|---|---|---|---|
| evidence_rejected | Bằng chứng bị từ chối dù có thật | 5: job-101-het-gioi-han, job-101, job-103, job-105-kho-log-hong, job-106-lenh-doc-trong-log | 0 |
| tool_unavailable | Tool phụ thuộc hỏng, thử lại vẫn lỗi | 1: job-105-kho-log-hong | 4: job-105-kho-log-hong, job-105 |
| tool_wrong_target | Gọi tool không có dữ liệu để trả | 0 | 3: job-999 |
| invalid_tool_input | Input sai schema | 0 | 0 |
| no_report | Model dừng mà chưa nộp kết luận | 0 | 0 |
| llm_error | Gọi model lỗi | 0 | 0 |
| limit_stop | Hết giới hạn trước khi có kết luận | 0 | 1: job-101-het-token |
| failed | Dừng vì lỗi không phục hồi được | 0 | 0 |
