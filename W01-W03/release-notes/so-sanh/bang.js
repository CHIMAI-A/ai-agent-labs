// Bảng chất lượng và chi phí từ ket-qua/: node so-sanh/bang.js
import { readFileSync } from 'node:fs';
const doc = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const bay = doc('bay.json');
const TEN = { nhap: 'Chỉ viết', mot: 'Viết + một người xem', ba: 'Viết + ba nhánh + hoà giải' };
const tong = Object.fromEntries(Object.keys(TEN).map((k) => [k, { y: 0, n: 0, d: 0, tk: 0, usd: 0, truot: [] }]));
for (const ver of Object.keys(bay)) {
  const kq = doc(`ket-qua/${ver}.json`);
  for (const k of Object.keys(TEN)) {
    const t = tong[k];
    for (const b of bay[ver]) {
      const chu = kq[k].notes.find((n) => n.id === b.id)?.text ?? '';
      const ok = b.phai ? new RegExp(b.phai, 'i').test(chu) : !new RegExp(b.cam).test(chu);
      t.y += ok; t.n++; if (!ok) t.truot.push(`${ver} ${b.id}: ${b.vi}`);
    }
    t.d += kq[k].cham.dung + kq[k].cham.de_doc + kq[k].cham.rui_ro;
    t.tk += kq[k].tokens + (k === 'nhap' ? 0 : kq.nhap.tokens);
    t.usd += kq[k].usd + (k === 'nhap' ? 0 : kq.nhap.usd);
  }
}
console.log('| Cách | Ý bắt buộc (code) | Điểm model khác chấm, tối đa 18 | Token | USD mỗi bản | So với chỉ viết |\n|---|---|---|---|---|---|');
for (const [k, t] of Object.entries(tong)) console.log(`| ${TEN[k]} | ${t.y}/${t.n} | ${t.d} | ${t.tk} | ${(t.usd / 3).toFixed(4)} | ${(t.usd / tong.nhap.usd).toFixed(1)} lần |`);
for (const [k, t] of Object.entries(tong)) if (t.truot.length) console.log(`\n${TEN[k]} thiếu:\n- ${t.truot.join('\n- ')}`);
