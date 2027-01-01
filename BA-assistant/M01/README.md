# M01. Bốn agent chạy cùng lúc

Đầu vào: [yeu-cau.md](yeu-cau.md), tài liệu đặt hàng online. Code: [chay.js](chay.js).

```mermaid
flowchart LR
  Y[Tài liệu yêu cầu] --> A[Phân tích nghiệp vụ] & B[User Story] & C[Test Case] & D[Rủi ro]
  A --> F1[(nghiep_vu.json)]
  B --> F2[(user_story.json)]
  C --> F3[(test_case.json)]
  D --> F4[(rui_ro.json)]
```

Mỗi agent là một phiên Claude riêng, chỉ nhận tài liệu và prompt của mình, và chỉ ghi vào file của mình. Prompt: [nghiệp vụ](../prompts/nghiep_vu.md), [user story](../prompts/user_story.md), [test case](../prompts/test_case.md), [rủi ro](../prompts/rui_ro.md).

## Thời gian

| Agent | Song song, giây | Tuần tự, giây |
|---|---|---|
| Phân tích nghiệp vụ | 8,0 | 7,4 |
| User Story | 8,0 | 7,8 |
| Test Case | 10,1 | 9,1 |
| Rủi ro | 11,9 | 9,9 |
| **Cả lượt** | **11,9** | **34,2** |

Nhanh hơn 2,88 lần, token gần như nhau (3.608 và 3.406, ước lượng). Cả lượt song song dài bằng agent chậm nhất. Mỗi cách đo một lần. Log: [song song](logs/song-song.jsonl), [tuần tự](logs/tuan-tu.jsonl).

## Một agent hỏng không kéo theo agent khác

1. Giả lỗi 503 cho agent Rủi ro. Nó thử 3 lần rồi thành Failed. Ba agent kia vẫn Completed ([log](logs/mot-agent-hong.jsonl)).
2. Chạy lại: chỉ agent Rủi ro chạy, 9,5 giây. Ba agent kia giữ nguyên kết quả ([log](logs/chay-lai.jsonl)).

Trạng thái cuối ở [trang-thai.json](trang-thai.json): Rủi ro chạy 2 lần, ba agent kia 1 lần.

## Khi các agent cùng sửa code

Bài này mỗi agent ghi một file riêng nên không cần branch. Bài code trước đó thì mỗi phiên có worktree và branch riêng, rồi gộp vào `main` không xung đột: [các branch](https://github.com/CHIMAI-A/demo-don-hang/branches), [nhật ký gộp](../../M01-M03/M01-nhat-ky-git.txt).
