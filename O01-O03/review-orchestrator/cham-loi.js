// Đếm số lỗi cài sẵn mà mỗi cách tìm được: node cham-loi.js
import { readFileSync } from 'node:fs';
const doc = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const da = doc('data/dap-an.json');
console.log('| Lần chạy | Tuyến | Trạng thái | Phần hỏng | Lỗi cài sẵn tìm được | Phát hiện | Token (ước lượng) | Thời gian |\n|---|---|---|---|---|---|---|---|');
for (const t of ['lon-mot-lan', 'lon', 'lon-mot-worker-hong']) {
  const { review: r } = doc(`logs/${t}.ket-qua.json`);
  const co = da.filter((d) => r.findings.some((f) => f.file === d.file && d.mau.split('|').some((m) => f.quote.includes(m))));
  console.log(`| ${t} | ${r.tuyen} | ${r.status} | ${r.failed.join(', ') || '-'} | ${co.length}/${da.length} (thiếu: ${da.filter((d) => !co.includes(d)).map((d) => d.id).join(', ') || '-'}) | ${r.findings.length} | ${r.tokens} | ${(r.ms / 1000).toFixed(0)}s |`);
}
