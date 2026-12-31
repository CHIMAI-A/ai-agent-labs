// Gom mọi trace thật, in bảng số đo và phân loại lỗi: node A08/tong-hop.js
import { readdirSync, readFileSync } from 'node:fs';

const u = (p) => new URL(p, import.meta.url);
const jsonl = (dir, nhom) => readdirSync(u(dir)).filter((f) => f.endsWith('.jsonl')).sort().map((f) => ({ nhom, ten: f.replace('.jsonl', ''), ev: readFileSync(u(dir + f), 'utf8').trim().split('\n').map(JSON.parse) }));
const eva = readdirSync(u('../A03/ket-qua/')).sort().flatMap((f) => JSON.parse(readFileSync(u(`../A03/ket-qua/${f}`), 'utf8')).map((x) => ({ nhom: `A03 ${f.replace('.json', '')}`, ten: x.job, ev: x.trace })));
const chay = [...jsonl('truoc-khi-sua/', 'trước khi sửa'), ...jsonl('../A01/logs/', 'A01'), ...eva];

const LOAI = [
  ['evidence_rejected', 'Bằng chứng bị từ chối dù có thật', (e) => e.event === 'report_rejected'],
  ['tool_unavailable', 'Tool phụ thuộc hỏng, thử lại vẫn lỗi', (e) => e.event === 'tool' && e.is_error && e.attempts > 1],
  ['tool_wrong_target', 'Gọi tool không có dữ liệu để trả', (e) => e.event === 'tool' && e.is_error && e.attempts === 1],
  ['invalid_tool_input', 'Input sai schema', (e) => e.event === 'tool' && e.attempts === 0],
  ['no_report', 'Model dừng mà chưa nộp kết luận', (e) => e.event === 'nudge'],
  ['llm_error', 'Gọi model lỗi', (e) => e.event === 'llm_error'],
  ['limit_stop', 'Hết giới hạn trước khi có kết luận', (e) => e.event === 'finish' && e.status === 'stopped'],
  ['failed', 'Dừng vì lỗi không phục hồi được', (e) => e.event === 'finish' && e.status === 'failed'],
];
console.log('| Nhóm | Lần chạy | run_id | Tool đã gọi | Token vào/ra (ước lượng) | Thời gian | Lý do dừng |\n|---|---|---|---|---|---|---|');
for (const { nhom, ten, ev } of chay) {
  const f = ev.at(-1);
  console.log(`| ${nhom} | ${ten} | ${f.run_id.slice(0, 8)} | ${ev.filter((e) => e.event === 'tool').map((e) => e.tool).join(', ')} | ${f.usage.input_tokens}/${f.usage.output_tokens} | ${(f.usage.ms / 1000).toFixed(1)}s | ${f.stop_reason} |`);
}
console.log(`\nTổng ${chay.length} lần chạy.\n\n| Loại lỗi | Nghĩa | Trước khi sửa (${chay.filter((c) => c.nhom === 'trước khi sửa').length} lần chạy) | Sau khi sửa (${chay.filter((c) => c.nhom !== 'trước khi sửa').length} lần chạy) |\n|---|---|---|---|`);
for (const [ma, nghia, la] of LOAI) {
  const d = (truoc) => { const x = chay.filter((c) => (c.nhom === 'trước khi sửa') === truoc && c.ev.some(la)); return x.length ? `${x.length}: ${[...new Set(x.map((c) => c.ten))].join(', ')}` : '0'; };
  console.log(`| ${ma} | ${nghia} | ${d(true)} | ${d(false)} |`);
}
