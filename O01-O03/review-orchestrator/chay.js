// node chay.js <diff> --relay <thư mục> [--ten tên] [--tuyen mot_lan|orchestrator] [--hong worker] [--loi-tam worker]
import { appendFileSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { dang, dichVuComment } from './src/dang.js';
import { review } from './src/dieu-phoi.js';
import { claudeQuaFile, LoiGoi, nganSach } from './src/goi.js';
import { tongHop } from './src/tong-hop.js';

const { values: v, positionals: [ten] } = parseArgs({ allowPositionals: true, options: { relay: { type: 'string' }, ten: { type: 'string' }, tuyen: { type: 'string' }, hong: { type: 'string' }, 'loi-tam': { type: 'string' } } });
const diff = readFileSync(new URL(`data/${ten}.diff`, import.meta.url), 'utf8');
const log = new URL(`logs/${v.ten ?? ten}.jsonl`, import.meta.url);
rmSync(log, { force: true });
const ghi = (e) => appendFileSync(log, `${JSON.stringify(e)}\n`);
// Người chấm có thư mục riêng. Các vai còn lại chung một thư mục.
const that = claudeQuaFile(v.relay, (vai) => (vai === 'cham' ? 'cham' : 'lam'));
let daLoi = false;
const llm = async (q, o) => {
  if (q.vai === v.hong) throw new LoiGoi('HTTP_503', { retryable: true }); // lỗi giả lập, mọi lần đều hỏng
  if (q.vai === v['loi-tam'] && !daLoi) { daLoi = true; throw new LoiGoi('HTTP_429', { retryable: true }); } // lỗi giả lập, chỉ lần đầu
  return that(q, o);
};
const han = { workerTimeoutMs: 600_000 };
const r = await review(diff, { llm, ghi, han, tuyenEp: v.tuyen });
let nhan = null;
if (r.tuyen === 'orchestrator' && r.findings.length) {
  nhan = await tongHop(r, { llm, ns: nganSach(60_000, { usd: 0.5 }), ghi: (e) => ghi({ run_id: r.run_id, ...e }), han });
  await dang(dichVuComment({ timeoutSauKhiGhi: 1 }), { run_id: r.run_id, pr: 21, body: nhan.comment }, { ghi: (e) => ghi({ run_id: r.run_id, ...e }) });
}
writeFileSync(new URL(`logs/${v.ten ?? ten}.ket-qua.json`, import.meta.url), JSON.stringify({ review: r, nhan_xet: nhan }, null, 1));
