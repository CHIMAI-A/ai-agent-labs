// node A06/chay.js: agent soạn bản nháp, xin duyệt, sửa theo góp ý. Quyết định của người ở đây là kịch bản, không phải người thật bấm.
import { rmSync } from 'node:fs';
import { goc, kiemKhuon, moiTruong, moVet, quaFile, tim } from '../src/chung.js';
import { moCong } from './quyen.js';
const SYS = `Bạn là trợ lý BA, soạn nội dung cập nhật cho tài liệu nghiệp vụ. Chỉ dùng thông tin trong <yeu_cau>, <tai_lieu> và <gop_y>. Viết Markdown ngắn, có ngày hiệu lực nếu được cho. Chỉ trả JSON: {"noi_dung":"..."}`;
rmSync(goc('A06/ket-qua'), { recursive: true, force: true });
const vet = moVet('A06/log.jsonl', { ten: 'A06', dauVao: 'Thêm thanh toán bằng ví điện tử vào tài liệu thanh toán' });
const mt = moiTruong(quaFile(() => 'chinh'), vet), cong = moCong(goc('A06/ket-qua'), { ghi: vet.ghi });
const nguoi = 'người duyệt giả lập', yc = 'Từ 15/02/2027 Shop Mây nhận thêm ví điện tử cho đơn từ 50.000 đồng.', tl = tim('shop-may', 'cách thanh toán');
const soan = async (gop_y) => (await mt.goi({ vai: 'soan', system: SYS, user: `<yeu_cau>${yc}</yeu_cau>\n<tai_lieu>${JSON.stringify(tl)}</tai_lieu>\n<gop_y>${gop_y}</gop_y>`, kiem: (d) => kiemKhuon(d, { noi_dung: 'string' }) })).noi_dung;

// 1. Yêu cầu chỉnh sửa, rồi được duyệt
let r = cong.deNghi('D1', 'cap_nhat_tai_lieu', { tep: 'thanh-toan.md', noi_dung: await soan('') });
const bamCu = r.ma_bam;
cong.quyet('D1', { quyet: 'changes', nguoi, ma_bam: r.ma_bam, ghi_chu: 'Ghi thêm một dòng: đơn dưới 50.000 đồng vẫn trả tiền mặt hoặc chuyển khoản.' });
r = cong.deNghi('D1', 'cap_nhat_tai_lieu', { tep: 'thanh-toan.md', noi_dung: await soan(cong.kho.D1.ghi_chu) });
cong.quyet('D1', { quyet: 'approve', nguoi, ma_bam: bamCu }); // duyệt nhầm bản cũ: bị từ chối
cong.quyet('D1', { quyet: 'approve', nguoi, ma_bam: r.ma_bam });
// 2. Bị từ chối
r = cong.deNghi('D2', 'gui_thong_bao', { nhom_nhan: 'Toàn bộ khách hàng', noi_dung: 'Shop Mây nhận ví điện tử từ hôm nay.' });
cong.quyet('D2', { quyet: 'reject', nguoi, ma_bam: r.ma_bam, ghi_chu: 'Chưa tới ngày áp dụng.' });
// 3. Bị chặn trước khi tới người duyệt
cong.deNghi('D3', 'xoa_tai_lieu', { tep: 'doi-tra-2026-03.md' });
cong.deNghi('D4', 'tao_ticket', { tieu_de: 'Gọi lại cho khách', noi_dung: 'Khách đợi ở số 0900000000.' });
cong.deNghi('D5', 'tao_ticket', { tieu_de: '', noi_dung: 'Thêm ví điện tử' });
cong.deNghi('D6', 'cap_nhat_tai_lieu', { tep: '../../luat.md', noi_dung: 'x' });
// 4. Việc chỉ đọc và tạo nháp thì không cần duyệt
cong.deNghi('D7', 'tao_ban_nhap', { noi_dung: 'Nháp ticket' });
vet.ghi({ event: 'ket_thuc', token: mt.ns.daDung });
console.log(vet.dong.filter((x) => x.ma).map((x) => [x.ma, x.event, x.hanh_dong ?? x.quyet ?? '', x.ket ?? '', x.ly_do ?? x.ghi_chu ?? x.dung ?? ''].join(' | ')).join('\n'));
