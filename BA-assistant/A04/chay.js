// node A04/chay.js: 4 tình huống, model lập kế hoạch, code kiểm, rồi model làm từng bước.
import { ghiFile, moiTruong, moVet, quaFile } from '../src/chung.js';
import { LoiTool, lapKeHoach, traLoi } from '../src/agent-tool.js';
const HONG = { tra_tai_lieu: () => { throw new LoiTool('DICH_VU_503', { thuLai: true }); } };
const CA = [
  { ma: 'thanh-cong', cau: 'Khách muốn biết tổng phải trả của đơn DH-1024 sau khuyến mãi, gồm cả phí giao hàng. Giải thích cách tính.' },
  { ma: 'tool-hong', cau: 'Khách muốn biết tổng phải trả của đơn DH-1024 sau khuyến mãi, gồm cả phí giao hàng. Giải thích cách tính.', hong: HONG },
  { ma: 'khong-co-don', cau: 'Đơn DH-9999 tổng bao nhiêu tiền?' },
  { ma: 'khong-can-tool-tinh', cau: 'Shop có nhận thanh toán bằng thẻ không?' },
];
const llm = quaFile(() => 'a04'); const bang = [];
for (const c of CA) {
  const vet = moVet(`A04/logs/${c.ma}.jsonl`, { ten: 'A04', dauVao: c.cau });
  const mt = moiTruong(llm, vet), keHoach = await lapKeHoach(c.cau, mt);
  const r = await traLoi(c.cau, { mt, keHoach, duAn: 'shop-may', hong: c.hong });
  bang.push(`| ${c.ma} | ${keHoach.map((b) => b.tool ?? 'trả lời').join(' → ')} | ${vet.dong.filter((x) => x.event === 'tool').map((x) => x.tool + (x.ok ? '' : ` (${x.loi})`)).join(', ') || '-'} | ${r.ly_do_dung} | ${r.can_nguoi ? 'Có' : 'Không'} | ${(r.tra_loi?.noi_dung ?? '-').replace(/\s*\n\s*/g, ' ').replace(/\|/g, '/')} |`);
}
const s = `| Tình huống | Kế hoạch | Tool đã gọi | Dừng vì | Cần người | Trả lời |\n|---|---|---|---|---|---|\n${bang.join('\n')}\n`;
ghiFile('A04/ket-qua.md', s); console.log(s);
