// Chấm riêng phần truy xuất: recall@k, không cần model.
import { readFileSync } from 'node:fs';
import { docTaiLieu, taoChiMuc } from '../src/chi-muc.js';
const ds = JSON.parse(readFileSync(new URL('cau-hoi.json', import.meta.url), 'utf8')).filter((x) => x.doan.length);
const tim = taoChiMuc(docTaiLieu());
console.log('| k | recall@k |\n|---|---|');
for (const k of [1, 3, 5]) {
  const trung = ds.filter((x) => { const r = tim(x.cau, k).map((d) => d.id); return x.doan.every((d) => r.includes(d)); });
  console.log(`| ${k} | ${trung.length}/${ds.length} |`);
}
for (const x of ds) { const r = tim(x.cau, 3).map((d) => d.id); if (r[0] !== x.doan[0]) console.log(`- ${x.id} "${x.cau}" cần ${x.doan}, top 3: ${r.join(', ')}`); }
