// node w04/thu.js: chạy cả workflow qua SDK thật, nhưng model là máy chủ giả ở localhost. Số token trong file này là số giả.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';
import { mayChuGia } from './may-chu-gia.js';
import { chay } from '../src/quy-trinh.js';
import { baoCao, batTrace, claudeThat, trongSpan } from '../src/stack.js';

const o = (f) => new URL(f, import.meta.url).pathname;
for (const f of ['chi-phi.jsonl', 'trace.jsonl']) rmSync(o(f), { force: true });
const input = JSON.parse(readFileSync(new URL('../data/v1.4.0.json', import.meta.url), 'utf8'));
const model = 'claude-opus-5-6';
const muc = { C1: 'feature', C2: 'fix', C4: 'performance', C5: 'breaking', C7: 'fix' };
let lan = 0;
const may = await mayChuGia(({ system, messages }) => {
  const s = system[0].text; lan++;
  if (lan === 2) return { status: 429 }; // giả lỗi quá tải một lần để thấy phần thử lại
  const usage = { input_tokens: Math.ceil(messages[0].content.length / 4), cache_creation_input_tokens: 0, cache_read_input_tokens: 600, output_tokens: 700 };
  if (s.startsWith('Xếp')) return { usage, json: { items: [{ id: 'C4', type: 'performance', why: 'nhanh hơn' }, { id: 'C6', type: 'internal', why: 'nội bộ' }] } };
  if (s.startsWith('Viết')) return { usage, json: { notes: Object.entries(muc).map(([id, section]) => ({ id, section, text: `Câu mẫu cho thay đổi này.` })) } };
  if (s.startsWith('Bạn là người biên tập')) return { usage, json: { decisions: [{ id: 'C1', final_text: 'Câu mẫu đã sửa.', took_from: ['de_doc'], reason: 'dễ hiểu hơn' }] } };
  return { usage, json: { score: 1, suggestions: [{ id: 'C1', new_text: 'Câu mẫu đã sửa.', reason: 'dễ hiểu hơn' }] } };
});
const stack = { ...JSON.parse(readFileSync(new URL('../stack.json', import.meta.url), 'utf8')), nguoi_duyet: 'máy chủ giả, không phải duyệt thật', may_chu: may.url };
const provider = batTrace(o('trace.jsonl'));
const client = new Anthropic({ apiKey: 'khoa-gia', baseURL: may.url, maxRetries: 0, openTelemetry: { tracerProvider: provider } });
const llm = claudeThat({ stack, model, so: o('chi-phi.jsonl'), provider, phienBan: '2026-12-31.2', client });
const dir = new URL('../chay/w04-thu/', import.meta.url).pathname; rmSync(dir, { recursive: true, force: true });
const r = await trongSpan(provider, 'release_notes', { version: input.version, prompt_version: '2026-12-31.2' }, () => chay(input, { llm, dir, ghi() {}, ban: { ma: '2026-12-31.2', model, prompt: 'viet-v2' }, han: { maxOut: 8000, nganSachUsd: 1, backoffMs: 5 } }));
await may.dong();
const thang = new Date().toISOString().slice(0, 7);
const spans = readFileSync(o('trace.jsonl'), 'utf8').trim().split('\n').map((x) => JSON.parse(x));
const chu = `Model giả ở localhost, số token là số giả. Mục đích: thử đường đi, không phải đo chi phí thật.\n\nKết quả workflow: ${r.status}. Request nhận được: ${may.nhan.length}.\n\n## Trace\n\n| Span | Cha | Trạng thái | Token vào | Token ra |\n|---|---|---|---|---|\n${spans.map((s) => `| ${s.name} | ${s.parent ? 'release_notes' : '-'} | ${['chưa đặt', 'OK', 'ERROR'][s.status]} | ${s.attributes['gen_ai.usage.input_tokens'] ?? '-'} | ${s.attributes['gen_ai.usage.output_tokens'] ?? '-'} |`).join('\n')}\n\n## Báo cáo chi phí\n\n${baoCao(o('chi-phi.jsonl'), thang, 5)}\n`;
writeFileSync(o('ket-qua.md'), chu); console.log(chu);
