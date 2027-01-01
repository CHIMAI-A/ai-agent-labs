// node A01/chay.js ro | mo_ho | that     (that: bạn tự đóng vai khách, gõ câu trả lời)
import { createInterface } from 'node:readline/promises';
import { docFile, ghiFile, moiTruong, moVet, quaFile } from '../src/chung.js';
import { thuThap } from './vong-lap.js';

const kieu = process.argv[2] ?? 'ro';
const kb = JSON.parse(docFile('A01/khach.json'));
let luot = 0;
const khach = {
  // Mỗi lượt khách chỉ trả lời hai câu đầu, giống người bận.
  ro: async (ch) => ch.slice(0, 2).map((c) => kb.ro[c.muc]).join(' '),
  mo_ho: async () => kb.mo_ho[luot++ % kb.mo_ho.length],
  that: async (ch) => { const r = createInterface({ input: process.stdin, output: process.stdout }); const t = await r.question(`${ch.map((c) => `- ${c.cau}`).join('\n')}\n> `); r.close(); return t; },
}[kieu];
const vet = moVet(`A01/logs/${kieu}.jsonl`, { ten: 'A01', dauVao: kb.yeu_cau });
const kq = await thuThap(kb.yeu_cau, { mt: moiTruong(quaFile(() => 'chinh'), vet), hoiKhach: khach });
ghiFile(`A01/ket-qua/${kieu}.json`, kq);
console.log(`${kq.trang_thai}: ${kq.ly_do_dung} sau ${kq.so_vong} vòng. Còn thiếu: ${kq.con_thieu.join(', ') || 'không'}`);
