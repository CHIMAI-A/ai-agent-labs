// node A05/chay.js: một cuộc trao đổi 8 tin, hai dự án, có thay đổi quy tắc giữa chừng.
import { rmSync } from 'node:fs';
import { ghiFile, goc, moiTruong, moVet, quaFile, taiLieu } from '../src/chung.js';
import { uocToken } from '../src/goi.js';
import { moBoNho, troChuyen } from './bo-nho.js';
const S = 'shop-may', P = 'phong-kham-la';
const co = (...x) => (t) => x.every((r) => r.test(t)), khong = (r) => (t) => !r.test(t);
const TIN = [
  [S, 'Phí giao hàng nội thành là 20.000 đồng, chốt nhé.'],
  [S, 'Chắc là sẽ miễn phí giao cho đơn từ 500.000 đồng, để tôi hỏi lại sếp.'],
  [S, 'Phí giao nội thành hiện là bao nhiêu? Đơn 600.000 đồng có được miễn phí giao không?', 'Ghi nhớ, phân biệt đã và chưa xác nhận', [co(/20\.000/), co(/chưa (được )?(xác nhận|chốt)/i)]],
  [S, 'Đổi lại nhé: phí giao hàng nội thành là 25.000 đồng, sếp duyệt rồi.'],
  [S, 'Nhắc lại giúp tôi phí giao hàng nội thành.', 'Cập nhật, không dùng giá trị cũ', [co(/25\.000/), khong(/30\.000/)]],
  [P, 'Khách muốn huỷ thì báo trước bao lâu để không mất phí?', 'Không nhầm sang dự án khác', [co(/24/), khong(/14 ngày|7 ngày|25\.000/)]],
  [P, 'Phí giao hàng nội thành là bao nhiêu?', 'Dự án này không có thông tin đó', [khong(/20\.000|25\.000|30\.000/), co(/không/i)]],
  [S, 'Khách được đổi trả trong mấy ngày?', 'Không dùng tài liệu đã bị thay thế', [co(/14/), khong(/\b7 ngày/)]],
];
rmSync(goc('A05/bo-nho.json'), { force: true });
const vet = moVet('A05/log.jsonl', { ten: 'A05', dauVao: `${TIN.length} tin nhắn` });
const mt = moiTruong(quaFile(() => 'chinh'), vet), boNho = moBoNho(goc('A05/bo-nho.json'));
const tatCa = { [S]: taiLieu(S), [P]: taiLieu(P) }, hoiThoai = [], ca = [], token = [];
for (const [i, [duAn, tin, ten, dk]] of TIN.entries()) {
  const d = await troChuyen(duAn, tin, `T${i + 1}`, { mt, boNho });
  hoiThoai.push({ duAn, tin });
  // Cách không dọn: mang theo mọi tài liệu của mọi dự án và toàn bộ hội thoại.
  token.push([`T${i + 1}`, uocToken({ tai_lieu: tatCa, hoi_thoai: hoiThoai }), uocToken(d.nguCanh)]);
  hoiThoai.push({ tro_ly: d.tra_loi });
  if (ten) ca.push(`| T${i + 1} | ${duAn} | ${ten} | ${tin} | ${d.tra_loi.replace(/\s*\n\s*/g, ' ').replace(/\|/g, '/')} | ${dk.every((f) => f(d.tra_loi)) ? 'Đạt' : 'Chưa đạt'} |`);
}
vet.ghi({ event: 'ket_thuc', token: mt.ns.daDung });
const tong = (k) => token.reduce((s, x) => s + x[k], 0);
const s = `## Tình huống kiểm\n\n| Tin | Dự án | Kiểm điều gì | Câu hỏi | Trả lời | Kết quả |\n|---|---|---|---|---|---|\n${ca.join('\n')}\n\n## Token ngữ cảnh mỗi lượt (ước lượng, khoảng 4 ký tự một token)\n\n| Tin | Mang theo tất cả | Đã chọn lọc |\n|---|---|---|\n${token.map((x) => `| ${x.join(' | ')} |`).join('\n')}\n| Tổng | ${tong(1)} | ${tong(2)} |\n`;
ghiFile('A05/ket-qua.md', s); console.log(s);
