// Chấm bản ghép nguyên kết quả worker (trước) bằng đúng người chấm và tiêu chí của bản tổng hợp (sau).
import { readFileSync, writeFileSync } from 'node:fs';
import { claudeQuaFile, goiModel, nganSach } from './src/goi.js';
import { TIEU_CHI, tongHop } from './src/tong-hop.js';

const { review: r, nhan_xet: n } = JSON.parse(readFileSync(new URL('logs/lon.ket-qua.json', import.meta.url), 'utf8'));
const ghep = r.findings.map((f) => `- [${f.severity}] ${f.file}: ${f.claim} Sửa: ${f.fix}`).join('\n');
const that = claudeQuaFile(process.argv[2], () => 'cham');
// Bước viết trả về bản ghép nguyên, nên chỉ người chấm được gọi, với đúng prompt như lần chạy thật.
const llm = (q, o) => (q.vai === 'viet' ? { comment: ghep, used: r.findings.map((_, i) => `F${i + 1}`) } : that(q, o));
const truoc = await tongHop(r, { llm, ns: nganSach(60_000), ghi() {}, han: { maxVongSua: 0, workerTimeoutMs: 600_000 } });
const sau = n.lichSu.find((x) => x.vong === n.vong);
writeFileSync(new URL('logs/truoc-sau.json', import.meta.url), JSON.stringify({ truoc, sau: { ...sau, comment: n.comment } }, null, 1));
console.log(`| Tiêu chí | Trước: ghép nguyên | Sau: tổng hợp |\n|---|---|---|\n${Object.keys(TIEU_CHI).map((k) => `| ${k} | ${truoc.lichSu[0].scores[k]} | ${sau.scores[k]} |`).join('\n')}\n| Tổng (tối đa 10) | ${truoc.tong} | ${sau.tong} |\n| Độ dài (ký tự) | ${ghep.length} | ${n.comment.length} |\n\nGóp ý cho bản trước: ${truoc.lichSu[0].feedback}`);
