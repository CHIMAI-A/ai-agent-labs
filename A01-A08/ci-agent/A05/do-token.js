// So sánh kích thước ngữ cảnh ở từng lượt, cùng một chuỗi 8 lần đọc log dài: node A05/do-token.js
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { donKetQuaCu, ghiChu, khoKetQua, uocToken } from './ngu-canh.js';

const tam = mkdtempSync(join(tmpdir(), 'a05-'));
const kho = khoKetQua(tam);
const note = ghiChu(join(tam, 'ghi-chu.json'));
const NGUONG = 0.7; // dọn khi ngữ cảnh đạt 70% ngân sách
const NGAN_SACH = 20_000;

const logDai = (k) => [...Array.from({ length: 400 }, (_, i) => `[build] module ${k}-${i} compiled in ${(i * 7 + k) % 90} ms`), ...(k === 3 ? ["src/login.ts(9,14): error TS2339: Property 'emial' does not exist on type 'User'."] : []), `[build] stage ${k} finished`].join('\n');

const chuoi = { tho: [], gon: [] };
let daDon = [];
console.log('| Lượt | Để nguyên log | Chỉ đưa phần cần | Thêm dọn kết quả cũ |\n|---|---|---|---|');
let cuoi;
for (let k = 1; k <= 8; k++) {
  const use = { role: 'assistant', content: [{ type: 'tool_use', id: `t${k}`, name: 'get_ci_logs', input: { stage: `part-${k}` } }] };
  const kq = (content) => ({ role: 'user', content: [{ type: 'tool_result', tool_use_id: `t${k}`, content: JSON.stringify(content) }] });
  const text = logDai(k);
  const gon = kho.luu('log', text);
  chuoi.tho.push(use, kq({ lines: text }));
  chuoi.gon.push(use, kq(gon));
  daDon.push(use, kq(gon));
  if (k === 3) note.ghi('nguyen_nhan', { ket_luan: "gõ sai 'emial' ở src/login.ts dòng 9", bang_chung: gon.ref });
  daDon = donKetQuaCu(daDon);
  cuoi = [chuoi.tho, chuoi.gon, daDon].map(uocToken);
  console.log(`| ${k} | ${cuoi[0]} | ${cuoi[1]} | ${cuoi[2]} |`);
}
console.log(`\nLượt cuối giảm từ ${cuoi[0]} xuống ${cuoi[2]} token (ước lượng), còn ${(100 * cuoi[2] / cuoi[0]).toFixed(1)}%.`);
console.log(`Ngưỡng dọn ${NGUONG * 100}% của ${NGAN_SACH}: để nguyên log thì chạm ngưỡng ở lượt ${Array.from({ length: 8 }, (_, i) => uocToken(chuoi.tho.slice(0, (i + 1) * 2))).findIndex((t) => t >= NGUONG * NGAN_SACH) + 1}.`);

// Sau khi dọn, bằng chứng không còn trong hội thoại nhưng vẫn lấy lại được từ file.
const { nguyen_nhan } = note.doc();
assert.ok(!JSON.stringify(daDon).includes('emial'), 'kết quả cũ phải được dọn');
const dong = kho.doc(nguyen_nhan.bang_chung, 401, 401);
assert.match(dong, /emial/);
console.log(`\nHội thoại đã dọn không còn dòng lỗi. Đọc lại từ ghi chú: "${nguyen_nhan.ket_luan}", bằng chứng ${nguyen_nhan.bang_chung} dòng 401: ${dong}`);
