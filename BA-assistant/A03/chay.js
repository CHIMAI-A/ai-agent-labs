// node A03/chay.js v1 1     chạy một lượt với một phiên bản prompt, chỉ chạy ca chưa có kết quả
// node A03/chay.js bang     làm bảng từ các lượt đã chạy
import { existsSync } from 'node:fs';
import { docFile, ghiFile, goc, moiTruong, moVet, quaFile } from '../src/chung.js';
import { CA } from './ca.js';
import { KHUON, cham, kiemKhuon } from './cham.js';
import { PROMPT } from './prompt.js';
const [pb, luot] = process.argv.slice(2);
if (pb !== 'bang') {
  const f = `A03/ket-qua/${pb}-${luot}.json`, kq = existsSync(goc(f)) ? JSON.parse(docFile(f)) : {};
  const can = CA.filter((c) => !kq[c.ma]);
  const vet = moVet(`A03/logs/${pb}-${luot}.jsonl`, { ten: 'A03', dauVao: `${pb}, lượt ${luot}, ${can.length} ca`, them: true });
  const mt = moiTruong(quaFile(() => `a03-${pb}-${luot}-${can.length}`), vet);
  await Promise.all(can.map(async (c) => { kq[c.ma] = await mt.goi({ vai: 'eval', system: PROMPT[pb], user: `<yeu_cau>${c.dau_vao}</yeu_cau>`, kiem: (d) => kiemKhuon(d, KHUON), maxOut: 2000 }).catch((e) => ({ loi: e.code })); }));
  ghiFile(f, Object.fromEntries(CA.map((c) => [c.ma, kq[c.ma]])));
  vet.ghi({ event: 'ket_thuc', token: mt.ns.daDung });
} else {
  const o = (s) => String(s).replace(/\s*\n\s*/g, ' ').replace(/\|/g, '/');
  const doc = (v) => [1, 2, 3].filter((l) => existsSync(goc(`A03/ket-qua/${v}-${l}.json`))).map((l) => JSON.parse(docFile(`A03/ket-qua/${v}-${l}.json`)));
  const csv = [['Ca', 'Nhóm', 'Input', 'Expected', 'Prompt', 'Lượt', 'Actual', 'Pass/Fail', 'Nguyên nhân']], dong = [], tong = {};
  for (const v of Object.keys(PROMPT)) {
    const ds = doc(v); if (!ds.length) continue;
    const cot = CA.map((c) => ds.map((d, i) => { const l = d[c.ma].loi ? [d[c.ma].loi] : cham(c, d[c.ma]); csv.push([c.ma, c.nhom, c.dau_vao, c.mong.join('/'), v, i + 1, d[c.ma].hanh_dong ?? '-', l.length ? 'Fail' : 'Pass', l.join('; ')]); return l; }));
    tong[v] = { cot, k: ds.length, dat: cot.flat().filter((l) => !l.length).length, at: cot.filter((x) => x.some((l) => !l.length)).length, mu: cot.filter((x) => x.every((l) => !l.length)).length };
  }
  const V = Object.keys(tong);
  for (const [i, c] of CA.entries()) dong.push(`| ${c.ma} | ${c.nhom} | ${o(c.dau_vao)} | ${c.mong.join('/')} | ${V.map((v) => `${tong[v].cot[i].filter((l) => !l.length).length}/${tong[v].k}`).join(' | ')} | ${V.map((v) => [...new Set(tong[v].cot[i].flat())].map((x) => `${v}: ${o(x)}`)).flat().join('. ') || '-'} |`);
  const s = `| Ca | Nhóm | Đầu vào | Mong đợi | ${V.map((v) => `Đạt ${v}`).join(' | ')} | Lỗi gặp |\n|---|---|---|---|${V.map(() => '---|').join('')}---|\n${dong.join('\n')}\n\n| Prompt | Lượt đạt | pass@${tong[V[0]].k} | pass^${tong[V[0]].k} |\n|---|---|---|---|\n${V.map((v) => `| ${v} | ${tong[v].dat}/${CA.length * tong[v].k} | ${tong[v].at}/${CA.length} | ${tong[v].mu}/${CA.length} |`).join('\n')}\n`;
  ghiFile('A03/bang.md', s); ghiFile('A03/bang.csv', `\ufeff${csv.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n')}\n`); console.log(s);
}
