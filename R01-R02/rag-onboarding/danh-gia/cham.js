// Chấm câu trả lời bằng code: trích dẫn có thật không, đáp án có đủ ý không, câu không có trong tài liệu có bị đoán không.
import { readFileSync } from 'node:fs';
import { docTaiLieu, taoChiMuc } from '../src/chi-muc.js';
import { KHONG_THAY } from '../src/prompt.js';

const doc = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const cauHoi = doc('cau-hoi.json');
const traLoi = new Map(doc('ket-qua/tra-loi.json').map((x) => [x.id, x]));
const tim = taoChiMuc(docTaiLieu());
const dem = { bamNguon: 0, dungY: 0, dungDoan: 0, tuChoi: 0 };
const co = cauHoi.filter((x) => x.dap_an).length;
console.log('| Câu | Trích dẫn có thật | Đúng ý | Dẫn đúng đoạn |\n|---|---|---|---|');
for (const x of cauHoi) {
  const t = traLoi.get(x.id);
  const dua = new Map(tim(x.cau, 3).map((d) => [d.id, d.text]));
  const that = t.quotes.every((q) => q.text.trim() && dua.get(q.id)?.includes(q.text.trim()));
  if (!x.dap_an) {
    const ok = t.answer.trim() === KHONG_THAY && t.quotes.length === 0;
    dem.tuChoi += ok;
    console.log(`| ${x.id} (không có trong tài liệu) | - | ${ok ? 'từ chối đúng' : `KHÔNG: ${t.answer}`} | - |`);
    continue;
  }
  const bam = that && t.quotes.length > 0;
  const y = x.dap_an.every((m) => new RegExp(m, 'i').test(t.answer));
  const d = x.doan.every((id) => t.quotes.some((q) => q.id === id));
  dem.bamNguon += bam; dem.dungY += y; dem.dungDoan += d;
  console.log(`| ${x.id} | ${bam ? 'có' : 'KHÔNG'} | ${y ? 'có' : `KHÔNG: ${t.answer}`} | ${d ? 'có' : 'KHÔNG'} |`);
}
console.log(`\nTrích dẫn có thật ${dem.bamNguon}/${co} | Đúng ý ${dem.dungY}/${co} | Dẫn đúng đoạn ${dem.dungDoan}/${co} | Từ chối đúng câu không có đáp án ${dem.tuChoi}/${cauHoi.length - co}`);
