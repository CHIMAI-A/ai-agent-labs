// node O01/chay.js: 6 tình huống. Ca 6 giả lỗi 503 ở worker quy_tac.
import { docFile, ghiFile, moiTruong, moVet, quaFile } from '../src/chung.js';
import { gayLoi, hop, raMarkdown } from '../src/tho.js';
import { dieuPhoi, tuKhoa } from './dieu-phoi.js';
const llm = quaFile(hop); const dong = []; let a = 0, b = 0; const ca = JSON.parse(docFile('O01/ca.json'));
for (const c of ca) {
  const vet = moVet(`O01/logs/${c.ma}.jsonl`, { ten: 'O01', dauVao: c.yc });
  const r = await dieuPhoi(c.yc, moiTruong(c.hong ? gayLoi(llm, c.hong) : llm, vet));
  if (r.tai_lieu) ghiFile(`O01/ket-qua/${c.ma}.md`, raMarkdown(r.tai_lieu));
  const k = tuKhoa(c.yc); a += r.loai === c.mong; b += k === c.mong;
  dong.push(`| ${c.ma} | ${c.mong} | ${r.loai} | ${k} | ${r.workers.join(', ') || 'không gọi'} | ${r.trang_thai}${r.hong?.length ? `, hỏng ${r.hong.join(', ')}` : ''} | ${r.can_ba ? 'Có' : 'Không'} |`);
}
const s = `| Tình huống | Loại đúng | Orchestrator | Từ khoá | Worker đã gọi | Kết quả | Chuyển BA |\n|---|---|---|---|---|---|---|\n${dong.join('\n')}\n\nPhân loại đúng: orchestrator ${a}/${ca.length}, từ khoá ${b}/${ca.length}.\n`;
ghiFile('O01/ket-qua.md', s); console.log(s);
