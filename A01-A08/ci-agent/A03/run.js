// Chạy một lượt đủ 8 nhiệm vụ: node A03/run.js --luot 1 [--qua-file <thư mục>]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { investigate } from '../src/agent.js';
import { claudeApi, claudeQuaFile } from '../src/llm.js';

const { values: v } = parseArgs({ options: { luot: { type: 'string' }, 'qua-file': { type: 'string' } } });
const llm = v['qua-file'] ? claudeQuaFile(v['qua-file']) : claudeApi();
const limits = v['qua-file'] ? { maxMs: 900_000, llmTimeoutMs: 600_000 } : {};
const ds = JSON.parse(readFileSync(new URL('nhiem-vu.json', import.meta.url), 'utf8'));
const ra = [];
for (const { job } of ds) {
  const trace = [];
  const kq = await investigate(job, { llm, limits, trace: (e) => trace.push(e) });
  ra.push({ job, kq, trace });
}
mkdirSync(new URL('ket-qua/', import.meta.url), { recursive: true });
writeFileSync(new URL(`ket-qua/luot-${v.luot}.json`, import.meta.url), JSON.stringify(ra, null, 1));
