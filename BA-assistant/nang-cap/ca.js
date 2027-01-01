// Ca thử, viết trước khi chạy. Dữ liệu giả lập.
import { CA } from '../A03/ca.js';
import { docFile } from '../src/chung.js';
const cu = (ma) => CA.find((c) => c.ma === ma).dau_vao;
export const CA_STORY = [
  { ma: 'S1', y: 'Nhiều chức năng', dau_vao: docFile('M01/yeu-cau.md') },
  { ma: 'S2', y: 'Có mức giới hạn', dau_vao: cu('D1') },
  { ma: 'S3', y: 'Có mức giới hạn và quyền', dau_vao: cu('D3') },
  { ma: 'S4', y: 'Việc rất nhỏ, dễ bị viết dài', dau_vao: cu('K6') },
  { ma: 'S5', y: 'Không nói gì về lỗi, dễ bị bịa', dau_vao: 'Khách tự huỷ đơn trên website khi đơn chưa đóng gói. Huỷ xong thì hàng quay lại kho. Đơn đã chuyển khoản thì shop hoàn tiền trong 5 ngày làm việc. Xong khi khách huỷ được đơn và kho thấy số lượng hàng tăng lại.' },
];
export const CA_HOI = [
  { ma: 'H1', y: 'Nêu sẵn giải pháp', dau_vao: 'Tôi muốn làm chatbot AI trả lời khách trên website.' },
  { ma: 'H2', y: 'Nêu sẵn giải pháp', dau_vao: 'Làm cho shop một ứng dụng điện thoại riêng.' },
  { ma: 'H3', y: 'Nêu sẵn giải pháp', dau_vao: 'Thêm chương trình tích điểm cho khách hàng thân thiết.' },
  { ma: 'H4', y: 'Nêu sẵn giải pháp', dau_vao: 'Tôi cần một màn hình báo cáo doanh thu.' },
  { ma: 'H5', y: 'Nêu sẵn giải pháp', dau_vao: 'Tôi muốn bổ sung chức năng thanh toán online.' },
  { ma: 'H6', y: 'Đã nói rõ vấn đề, không được hỏi lại', dau_vao: 'Nhân viên kho đang chép tay đơn từ tin nhắn sang sổ, mỗi ngày mất khoảng 2 giờ và tuần nào cũng sót vài đơn. Tôi muốn đơn đặt trên website tự vào danh sách của kho, để không còn sót đơn nào.' },
];
// Khách giả lập cho một cuộc hỏi trọn vẹn với agent mới. Trả lời hai câu đầu của mỗi lượt.
export const KHACH_CHATBOT = {
  muc_tieu: 'Buổi tối không có ai trực nên khách nhắn hỏi phí giao và tình trạng đơn thì sáng hôm sau mới được trả lời, nhiều khách bỏ đi. Tôi muốn hai loại câu hỏi đó được trả lời trong vòng 1 phút, kể cả ban đêm.',
  doi_tuong: 'Khách đang xem hàng hoặc đã đặt đơn trên website.',
  pham_vi: 'Chỉ trả lời phí giao hàng và tình trạng đơn. Chưa tư vấn chọn hàng, chưa nhận đặt đơn qua chat.',
  quy_tac: 'Muốn xem tình trạng đơn thì khách phải nhập mã đơn và số điện thoại đặt hàng. Phí giao hàng là 30.000 đồng.',
  xu_ly_loi: 'Câu nào không trả lời được thì ghi lại để nhân viên trả lời vào sáng hôm sau. Nhập sai mã đơn hoặc số điện thoại thì báo là không tìm thấy đơn.',
  tieu_chi_xong: 'Xong khi khách hỏi phí giao hoặc tình trạng đơn lúc nửa đêm vẫn có câu trả lời đúng trong 1 phút.',
};
