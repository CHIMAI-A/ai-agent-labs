// Chạy agent trên một CI job, ghi trace ra file.
//   ANTHROPIC_API_KEY=... node A01/run.js job-101
//   node A01/run.js job-101 --qua-file <thư mục>       (khi chưa có API key)
// Thêm --ten <tên log> và --han '{"maxToolCalls":1}' để đổi giới hạn, --nho-cho <người dùng> để bật bộ nhớ.
import { appendFileSync, mkdirSync, rmSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { investigate } from '../src/agent.js';
import { boNho } from '../A05/bo-nho.js';
import { claudeApi, claudeQuaFile } from '../src/llm.js';

const { values, positionals: [job] } = parseArgs({ allowPositionals: true, options: { 'qua-file': { type: 'string' }, ten: { type: 'string' }, 'nho-cho': { type: 'string' }, han: { type: 'string', default: '{}' } } });
if (!job) { console.error('Thiếu mã job. Ví dụ: node A01/run.js job-101'); process.exit(2); }

const dir = new URL('logs/', import.meta.url);
mkdirSync(dir, { recursive: true });
const file = new URL(`${values.ten ?? job}.jsonl`, dir);
rmSync(file, { force: true });

let llm;
try { llm = values['qua-file'] ? claudeQuaFile(values['qua-file']) : claudeApi(); } catch (e) { console.error(e.message); process.exit(2); }

const kq = await investigate(job, { llm, memory: values['nho-cho'] && boNho(new URL('../A05/vung-nho/', import.meta.url).pathname, values['nho-cho']), limits: JSON.parse(values.han), trace: (x) => appendFileSync(file, `${JSON.stringify(x)}\n`) });
console.log(JSON.stringify(kq, null, 2));
process.exitCode = kq.status === 'completed' ? 0 : 1;
