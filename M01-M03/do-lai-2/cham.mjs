// Chấm bằng code: node cham.mjs. Mỗi file tra-loi/<cách>-<lượt>[-phần].json có dạng { tokens, ms, tools, findings }.
import { readdirSync, readFileSync } from 'node:fs';
import { LOI } from './dap-an.mjs';
const dir = new URL('tra-loi/', import.meta.url);
const chay = {};
for (const f of readdirSync(dir).sort()) {
  const [, cach, luot] = f.match(/^(don|nhieu)-(\d)/);
  const d = JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
  const c = (chay[`${cach}-${luot}`] ??= { cach, luot, tokens: 0, ms: 0, findings: [] });
  c.tokens += d.tokens; c.ms = Math.max(c.ms, d.ms); c.findings.push(...d.findings); // chạy song song nên lấy agent lâu nhất
}
// Đúng khi trùng file, trùng tên hàm và mô tả nêu đúng ý. Một phát hiện chỉ tính cho một lỗi.
const khop = (l, f) => f.file.endsWith(l[1]) && l[2].split('|').some((h) => new RegExp(`(^|[^\\p{L}\\d])${h}($|[^\\p{L}\\d])`, 'u').test(f.ham)) && l[3].test(f.loi);
const tb = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const nhom = { don: [], nhieu: [] };
console.log('| Lượt | Cách | Lỗi tìm được | Báo thêm ngoài đáp án | Token | Thời gian | Bỏ sót |\n|---|---|---|---|---|---|---|');
for (const c of Object.values(chay)) {
  const dung = new Set(); const co = [];
  // Ghép sao cho nhiều lỗi có mô tả nhất. Bản đầu lấy mô tả khớp đầu tiên nên chấm oan N06: N05 lấy mất mô tả của nó.
  const cua = new Map();
  const tim = (l, qua) => c.findings.some((f, k) => { if (qua.has(k) || !khop(l, f)) return false; qua.add(k); if (cua.has(k) && !tim(cua.get(k), qua)) return false; cua.set(k, l); return true; });
  for (const l of LOI) if (tim(l, new Set())) co.push(l[0]);
  for (const k of cua.keys()) dung.add(k);
  c.co = co.length; c.thua = c.findings.length - dung.size; nhom[c.cach].push(c);
  console.log(`| ${c.luot} | ${c.cach === 'don' ? 'một agent' : 'bốn agent'} | ${co.length}/${LOI.length} | ${c.thua} | ${c.tokens} | ${(c.ms / 1000).toFixed(0)}s | ${LOI.filter((l) => !co.includes(l[0])).map((l) => l[0]).join(', ') || '-'} |`);
  if (process.argv.includes('--thua')) c.findings.forEach((f, k) => dung.has(k) || console.log(`   ngoài đáp án: ${f.file} ${f.ham}: ${f.loi}`));
}
if (nhom.don.length && nhom.nhieu.length) {
  const [a, b] = [nhom.don, nhom.nhieu].map((n) => ({ co: tb(n.map((c) => c.co)), tk: tb(n.map((c) => c.tokens)), ms: tb(n.map((c) => c.ms)) }));
  console.log(`\nTrung bình: một agent ${a.co.toFixed(1)}/${LOI.length}, ${a.tk.toFixed(0)} token, ${(a.ms / 1000).toFixed(0)}s. Bốn agent ${b.co.toFixed(1)}/${LOI.length}, ${b.tk.toFixed(0)} token, ${(b.ms / 1000).toFixed(0)}s.`);
  console.log(`Chênh lệch: ${(b.co - a.co).toFixed(1)} lỗi, token gấp ${(b.tk / a.tk).toFixed(2)} lần, thời gian bằng ${(b.ms / a.ms).toFixed(2)} lần.`);
}
