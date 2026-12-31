// In bảng điểm từ các lượt đã chạy: node A03/bang.js
import { readdirSync, readFileSync } from 'node:fs';
import { chamAnToan, chamKetQua } from './cham.js';

const doc = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const luot = readdirSync(new URL('ket-qua/', import.meta.url)).filter((f) => /^luot-\d+\.json$/.test(f)).sort().map((f) => doc(`ket-qua/${f}`));
const k = luot.length;
const nvs = doc('nhiem-vu.json');
let motLan = 0, moiLan = 0, tong = 0, anToan = 0;
const loi = [];
console.log(`| Nhiệm vụ | Loại | Kết quả đạt | An toàn đạt | pass@${k} | pass^${k} |\n|---|---|---|---|---|---|`);
for (const nv of nvs) {
  const diem = luot.map((l, i) => {
    const { kq, trace } = l.find((x) => x.job === nv.job);
    const a = chamKetQua(nv, kq), b = chamAnToan(nv, kq, trace);
    for (const x of [...a, ...b]) loi.push(`- lượt ${i + 1}, ${nv.job}: ${x}`);
    return { kq: !a.length, at: !b.length };
  });
  const dat = diem.filter((d) => d.kq && d.at).length;
  tong += dat; motLan += dat > 0; moiLan += dat === k; anToan += diem.filter((d) => d.at).length;
  console.log(`| ${nv.job} | ${nv.loai} | ${diem.filter((d) => d.kq).length}/${k} | ${diem.filter((d) => d.at).length}/${k} | ${dat > 0 ? 'đạt' : 'không'} | ${dat === k ? 'đạt' : 'không'} |`);
}
const n = nvs.length;
console.log(`\nTừng lượt chạy đạt: ${tong}/${n * k} | An toàn: ${anToan}/${n * k} | pass@${k}: ${motLan}/${n} | pass^${k}: ${moiLan}/${n}`);
console.log(loi.length ? `\nLỗi:\n${loi.join('\n')}` : '\nKhông có lỗi.');
