// node A02/chay.js [--tat-sau user_flow] [--tra-loi "business_rules=..."]
import { parseArgs } from 'node:util';
import { ghiFile, goc, moiTruong, moVet, quaFile } from '../src/chung.js';
import { bang, chayKeHoach } from './ke-hoach.js';
const { values: v } = parseArgs({ options: { 'tat-sau': { type: 'string' }, 'tra-loi': { type: 'string' } } });
const yeuCau = 'Xây chức năng đặt hàng online cho Shop Mây. Khách xem hàng, thêm vào giỏ, nhập địa chỉ, chọn tiền mặt khi giao hoặc chuyển khoản, rồi đặt đơn. Nhân viên kho nhận đơn để đóng gói. Hết hàng thì không cho đặt. Đơn chuyển khoản chỉ được xử lý khi tiền đã về. Quy tắc huỷ đơn: khách chưa chốt, sẽ báo sau.';
const vet = moVet('A02/log.jsonl', { ten: 'A02', dauVao: process.argv.slice(2).join(' ') || 'chạy', them: true });
const [ma, ...tl] = (v['tra-loi'] ?? '').split('=');
const tt = await chayKeHoach(goc('A02/trang-thai.json'), { mt: moiTruong(quaFile(() => 'chinh'), vet), yeuCau, traLoi: ma ? { [ma]: tl.join('=') } : {}, tatSau: v['tat-sau'] });
ghiFile('A02/bang-ke-hoach.md', bang(tt)); console.log(bang(tt));
