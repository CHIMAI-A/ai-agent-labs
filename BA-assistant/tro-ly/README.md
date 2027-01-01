# Trợ lý BA liền mạch

Nhận một câu yêu cầu của khách, trả về một tài liệu: nhu cầu, user story, tiêu chí, sơ đồ BPMN, lỗ hổng và câu hỏi còn mở.

Bản này chạy bằng ba skill miễn phí của **Phúc NT, BA Zone** (đọc ngày 01/01/2027):

| Skill | Giấy phép | Việc trong agent |
|---|---|---|
| [Ask Why](https://github.com/phucnt-bazone-vietnam/product-discovery) | MIT | Hỏi khách |
| [User Story & AC Writer](https://github.com/phucnt-bazone-vietnam/ba-zone-user-story-ac-writer) | BA Zone Community | Viết story và tiêu chí |
| [BPMN Assistant](https://github.com/phucnt-bazone-vietnam/bpmn-process-modeler) | BA Zone Community | Vẽ quy trình, rà lỗ hổng |

Agent đọc thẳng file skill lúc chạy. Repo này không chép file skill, nên cần tải từ ba link trên vào `.claude/skills/`.

## Cách chạy

1. Hỏi khách 3 lượt, mỗi lượt 3 câu. Quét đủ 9 khía cạnh trước, đào sâu sau.
2. Viết nháp story, vẽ quy trình và rà lỗ hổng cùng lúc.
3. Gom chỗ thiếu của bản nháp, hỏi khách thêm 1 lượt.
4. Viết bản cuối. Tiêu chí nào không có câu trích đúng lời khách thì code chuyển thành câu hỏi.

So với [bản nâng cấp 1](../nang-cap): bản đó viết xong là dừng, chỗ thiếu chỉ được ghi lại. Bản này mang chỗ thiếu quay lại hỏi khách.

**Dùng hằng ngày:** chép [skill/SKILL.md](skill/SKILL.md) vào `.claude/skills/tro-ly-ba/`, rồi gõ `/tro-ly-ba` trong Claude Code.

**Xem thử một tài liệu:** [nhà trọ](ket-qua/K4/tai-lieu.md), [tiệm bánh](ket-qua/K5/tai-lieu.md), [trung tâm dạy bơi](ket-qua/K6/tai-lieu.md).

## Kết quả

Ba khách giả lập, mỗi khách giữ trong đầu 12 điều và chỉ nói khi được hỏi trúng. Mỗi bản chạy 2 lượt, cùng giới hạn 4 lượt hỏi. Ba khách này do một phiên khác viết, không xem prompt của agent. Người chấm không được cho biết bài nào của bản nào.

| | Bản nâng cấp 1 | Bản này |
|---|---|---|
| Điều khách nói ra | 56/72 | 65/72 |
| Ghi đúng và đủ trong tài liệu | 33/72 | 63/72 |
| Không nhắc tới | 19/72 | 7/72 |
| Điều tự thêm | 4 | 1 |
| Tiêu chí không kiểm được | 6/89 | 10/72 |
| Token ước lượng mỗi khách | 7.690 | 58.953 |
| Thời gian trung bình mỗi khách | 156 giây | 363 giây |

Bảng từng khách: [bang.md](bang.md).

**Chỗ kém hơn bản cũ:** tốn khoảng 7,7 lần token, lâu hơn 2,3 lần, và nhiều tiêu chí khó kiểm hơn. Ví dụ "chữ to" mà chưa nói to cỡ nào.

## Lần đầu làm chưa tốt hơn

Trên ba khách dùng để sửa (K1 đến K3), bản đầu chỉ khai thác được 28/36 điều, bản nâng cấp 1 được 30/36. Lý do: agent hỏi quá hẹp và sa vào ca hiếm, bỏ quên chuyện cơ bản như ai được tạo, ai được xem. [Kết quả lúc đó](ket-qua/truoc-khi-sua).

Sau khi đổi sang hỏi rộng trước, cùng ba khách đó cho 36/36. Con số này không dùng để kết luận, vì agent được sửa dựa trên chính họ. Bảng ở trên đo trên ba khách mới, và prompt không sửa thêm sau khi thấy kết quả.

## Giới hạn

- **Bộ thử nhỏ, mọi vai đều là Claude Sonnet:** agent, khách, người chấm. Chưa có BA hay khách thật nào dùng thử.
- **Một phần khoảng cách 33 và 63 đến từ cách trình bày.** Bản này liệt kê từng điều khách nói, bản cũ tóm gọn theo mục. Số công bằng hơn để so cách hỏi là 56 và 65.
- **Sơ đồ chưa kiểm theo XSD của OMG**, vì máy thiếu thư viện `lxml`. Ba sơ đồ ở đây không có lỗi luật hay lỗi bố cục theo script của skill. Sơ đồ của K3 có một chỗ hai đồng hồ đè lên nhau, cần chỉnh tay.
- **Lệnh `/tro-ly-ba` chưa chạy trọn một cuộc hỏi với người.** Mới thử phần kiểm và xuất tài liệu. Số liệu ở trên đo bản code, không phải lệnh này.
- **Token là ước lượng**, khoảng 4 ký tự một token. Chưa gọi API.

## Chạy lại

```bash
node --test
node tro-ly/chay.js bang
node tro-ly/kiem.js tro-ly/ket-qua/K5-moi-1.json chay/thu   # cần skill BPMN
```

Bài do Claude làm cùng người học.
