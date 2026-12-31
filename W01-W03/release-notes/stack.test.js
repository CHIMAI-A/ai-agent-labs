// Chạy SDK thật với một máy chủ giả ở localhost: kiểm quyền, bí mật, chi phí và trace mà không tốn tiền.
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import Anthropic from '@anthropic-ai/sdk';
import { mayChuGia } from './w04/may-chu-gia.js';
import { goiModel, nganSach } from './src/goi.js';
import { baoCao, batTrace, che, claudeThat, tien, trongSpan } from './src/stack.js';

const KHOA = 'sk-ant-khoa-gia-chi-de-thu';
const M = 'claude-opus-5-6';
const usage = { input_tokens: 1000, cache_creation_input_tokens: 200, cache_read_input_tokens: 4000, output_tokens: 500 };
async function dung(t, tra, doi = {}) {
  const may = await mayChuGia(tra); t.after(() => may.dong());
  const dir = mkdtempSync(join(tmpdir(), 'w04-')); const so = join(dir, 'so.jsonl'), vet = join(dir, 'trace.jsonl');
  const stack = { ten: 'thử', nguoi_duyet: 'test', may_chu: may.url, model: [M], effort: 'medium', ngan_sach_thang_usd: 1, ...doi };
  const provider = batTrace(vet);
  const tao = () => claudeThat({ stack, model: M, so, provider, phienBan: 'p1', client: new Anthropic({ apiKey: KHOA, baseURL: may.url, maxRetries: 0, openTelemetry: { tracerProvider: provider } }) });
  return { may, so, vet, tao, provider };
}
const q = { vai: 'viet', system: 'hệ thống', user: 'nội dung kín', kiem: () => null };
const nhe = (ghi = () => {}) => ({ ns: nganSach(100_000), ghi, backoffMs: 1 });

test('Chưa có người duyệt hoặc model lạ thì không có request nào đi ra', async (t) => {
  const a = await dung(t, () => ({ notes: [] }), { nguoi_duyet: null });
  assert.throws(a.tao, /chưa có người duyệt/);
  const b = await dung(t, () => ({ notes: [] }), { model: ['model-khac'] });
  assert.throws(b.tao, /danh sách đã duyệt/);
  assert.equal(a.may.nhan.length + b.may.nhan.length, 0);
});
test('Tiền tính đủ bốn loại token', () => {
  assert.equal(tien(M, usage), (1000 * 4 + 200 * 5 + 4000 * 0.2 + 500 * 20) / 1e6);
});
test('Gọi xong thì ghi chi phí và trace, không lộ khoá hay nội dung', async (t) => {
  const s = await dung(t, () => ({ json: { notes: [] }, usage })); const log = [];
  const ns = nganSach(100_000);
  await trongSpan(s.provider, 'release_notes', { run_id: 'r1' }, () => goiModel(s.tao(), q, { ns, ghi: (e) => log.push(e), backoffMs: 1 }));
  assert.equal(ns.daDung, 5700); // dùng số token thật của API, không dùng số ước lượng
  assert.equal(s.may.nhan[0].body.output_config.format.type, 'json_schema');
  assert.equal(JSON.parse(readFileSync(s.so, 'utf8')).usd, 0.0158);
  const vet = readFileSync(s.vet, 'utf8'); const span = vet.trim().split('\n').map((x) => JSON.parse(x));
  const me = span.find((x) => x.name === 'release_notes'), con = span.find((x) => x.name === 'anthropic.messages.create');
  assert.deepEqual([con.trace_id, con.parent], [me.trace_id, me.span_id]);
  const tatCa = vet + readFileSync(s.so, 'utf8') + JSON.stringify(log);
  assert.ok(!tatCa.includes(KHOA) && !tatCa.includes('nội dung kín'));
});
test('429 thì thử lại, 401 và từ chối thì dừng ngay', async (t) => {
  let n = 0;
  const a = await dung(t, () => (n++ ? { json: { notes: [] }, usage } : { status: 429 }));
  assert.deepEqual(await goiModel(a.tao(), q, nhe()), { notes: [] });
  const b = await dung(t, () => ({ status: 401 }));
  await assert.rejects(goiModel(b.tao(), q, nhe()), { code: 'HTTP_401' });
  const c = await dung(t, () => ({ json: {}, usage, stop_reason: 'refusal' }));
  await assert.rejects(goiModel(c.tao(), q, nhe()), { code: 'STOP_refusal' });
  assert.deepEqual([a.may.nhan.length, b.may.nhan.length, c.may.nhan.length], [2, 1, 1]);
  assert.ok(existsSync(c.so)); // bị từ chối vẫn ghi chi phí
});
test('Hết ngân sách tháng thì chặn trước khi gọi, báo cáo cảnh báo đúng mức', async (t) => {
  const s = await dung(t, () => ({ json: { notes: [] }, usage }), { ngan_sach_thang_usd: 0.03 });
  const llm = s.tao(); const thang = new Date().toISOString().slice(0, 7);
  await goiModel(llm, q, nhe()); assert.match(baoCao(s.so, thang, 0.019), /CẢNH BÁO/);
  await goiModel(llm, q, nhe());
  await assert.rejects(goiModel(llm, q, nhe()), { code: 'MONTHLY_BUDGET_EXHAUSTED' });
  assert.equal(s.may.nhan.length, 2); assert.match(baoCao(s.so, thang, 0.03), /DỪNG/);
});
test('Che khoá trong chữ bất kỳ', () => {
  assert.equal(che(`lỗi với ${KHOA} và Bearer abc.def`), 'lỗi với [đã che] và [đã che]');
});
test('Không có khoá nào nằm trong file của bài', async () => {
  const { readdirSync } = await import('node:fs');
  const goc = new URL('.', import.meta.url).pathname;
  const co = readdirSync(goc, { recursive: true }).filter((f) => !/node_modules|^chay|package-lock/.test(f) && /\.(js|json|jsonl|md|txt)$/.test(f))
    .filter((f) => /sk-ant-(api|oat|admin)\d\d-|gh[pousr]_\w{36}|AKIA[0-9A-Z]{16}/.test(readFileSync(join(goc, f), 'utf8')));
  assert.deepEqual(co, []);
});
