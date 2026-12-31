// Test vòng lặp bằng model giả (trả lời viết sẵn). Mục đích: kiểm các giới hạn và cách xử lý lỗi, không đo độ thông minh.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { investigate } from './src/agent.js';
import { claudeApi, LlmError } from './src/llm.js';
import { REPORT_TOOL, TOOLS } from './src/tools.js';

let so = 0;
const goi = (...cs) => ({ stop_reason: 'tool_use', content: cs.map(([name, input]) => ({ type: 'tool_use', id: `t${++so}`, name, input })), usage: { input_tokens: 100, output_tokens: 20 } });
const dung = (stop_reason, content = []) => ({ stop_reason, content, usage: { input_tokens: 100, output_tokens: 20 } });
const status = (job_id = 'job-101') => goi(['get_ci_status', { job_id }]);
const log = goi(['get_ci_logs', { job_id: 'job-101', stage: 'unit-test' }]);
const baoCao = (x = {}) => goi(['submit_report', {
  ci_status: 'failed', root_cause: 'tinhTong đọc percent của null.', recommendation: 'Kiểm tra null.', stop_reason: 'enough_evidence',
  evidence: [{ tool: 'get_ci_logs', quote: "TypeError: Cannot read properties of null (reading 'percent')" }], ...x,
}]);

/** Model giả: phát lần lượt, hết thì lặp lại câu cuối. Lưu lại yêu cầu đã nhận. */
const gia = (...ds) => {
  const nhan = [];
  const llm = async (req, { signal }) => {
    nhan.push(structuredClone(req));
    const x = ds[Math.min(nhan.length - 1, ds.length - 1)];
    return typeof x === 'function' ? x(signal) : structuredClone(x);
  };
  return Object.assign(llm, { nhan });
};
const chay = async (llm, limits = {}, them = {}) => {
  const trace = [];
  const kq = await investigate('job-101', { llm, limits: { backoffMs: 1, ...limits }, trace: (e) => trace.push(e), ...them });
  assert.equal(trace.at(-1).event, 'finish', 'lần chạy nào cũng phải ghi lý do dừng');
  assert.ok(trace.every((e) => e.run_id === kq.run_id));
  return { ...kq, trace };
};

test('Chạy trọn: kết quả tool quay lại context, bằng chứng được kiểm', async () => {
  const llm = gia(status(), log, baoCao());
  const kq = await chay(llm);
  assert.deepEqual([kq.status, kq.stop_reason, kq.needs_human], ['completed', 'report_accepted', false]);
  assert.match(JSON.stringify(llm.nhan[2].messages), /reading 'percent'/);
  const [goiDi, traVe] = llm.nhan[1].messages.slice(-2);
  assert.equal(traVe.content[0].tool_use_id, goiDi.content[0].id);
  assert.deepEqual(llm.nhan[2].messages.slice(0, 3), llm.nhan[1].messages, 'lịch sử chỉ thêm, không sửa');
  assert.deepEqual(kq.usage.input_tokens, 300);
});

test('Lệnh song song: kết quả về chung một tin nhắn, lỗi tool có is_error', async () => {
  const llm = gia(goi(['get_ci_status', { job_id: 'job-101' }], ['get_ci_logs', { job_id: 'job-101' }], ['la', {}]), dung('refusal'));
  await chay(llm);
  const { content } = llm.nhan[1].messages.at(-1);
  assert.deepEqual(content.map((c) => c.is_error), [false, true, true]);
  assert.match(content[1].content, /INVALID_INPUT/);
});

test('Dừng đúng từng giới hạn', async () => {
  const khac = () => { let i = 100; return () => status(`job-${++i}`); };
  const ca = [
    ['turn_limit', gia(khac()), { maxTurns: 3 }, (k) => k.usage.turns === 3],
    ['tool_call_limit', gia(khac()), { maxToolCalls: 2 }, (k) => k.usage.tool_calls === 2],
    ['token_limit', gia(khac()), { maxTokens: 240 }, (k) => k.usage.turns === 2],
    ['no_progress', gia(status()), {}, (k) => k.usage.tool_calls === 2],
    ['time_limit', gia((signal) => new Promise((_, r) => signal.addEventListener('abort', () => r(signal.reason)))), { maxMs: 60 }, (k) => k.usage.ms < 1000],
  ];
  for (const [mong, llm, limits, them] of ca) {
    const kq = await chay(llm, limits);
    assert.deepEqual([kq.status, kq.stop_reason, kq.needs_human], ['stopped', mong, true]);
    assert.ok(them(kq), `${mong}: ${JSON.stringify(kq.usage)}`);
  }
});

test('Mỗi stop_reason của model đều có cách xử lý', async () => {
  const ca = {
    refusal: ['failed', 'refusal'],
    model_context_window_exceeded: ['stopped', 'context_limit'],
    max_tokens: ['failed', 'invalid_output'],
    schema_enforcement_failed: ['failed', 'invalid_output'],
    end_turn: ['failed', 'invalid_output'],
    pause_turn: ['stopped', 'turn_limit'],
    gia_tri_moi: ['failed', 'unknown_stop_reason'],
  };
  for (const [ly, mong] of Object.entries(ca)) {
    const kq = await chay(gia(dung(ly, [{ type: 'text', text: 'x' }])));
    assert.deepEqual([kq.status, kq.stop_reason], mong, ly);
  }
});

test('max_tokens: không chạy lệnh bị cắt, gọi lại với giới hạn cao hơn', async () => {
  const llm = gia({ ...status(), stop_reason: 'max_tokens' }, status(), log, baoCao());
  const kq = await chay(llm, { maxOutputTokens: 100 });
  assert.equal(kq.status, 'completed');
  assert.deepEqual([llm.nhan[0].max_tokens, llm.nhan[1].max_tokens, kq.usage.tool_calls], [100, 200, 2]);
});

test('Lỗi gọi model: lỗi tạm thời thì thử lại, lỗi vĩnh viễn thì dừng ngay', async () => {
  const loi = (code, retryable) => () => { throw new LlmError(code, 'x', { retryable }); };
  assert.equal((await chay(gia(loi('HTTP_529', true), status(), log, baoCao()))).status, 'completed');
  const hong = gia(loi('HTTP_529', true));
  assert.equal((await chay(hong)).stop_reason, 'llm_error');
  assert.equal(hong.nhan.length, 3);
  const sai = gia(loi('HTTP_401', false));
  assert.equal((await chay(sai)).detail, 'HTTP_401');
  assert.equal(sai.nhan.length, 1);
});

test('Kết luận bịa bằng chứng hoặc sai trạng thái bị trả lại', async () => {
  const bia = baoCao({ evidence: [{ tool: 'get_ci_logs', quote: 'OutOfMemoryError' }] });
  assert.equal((await chay(gia(status(), log, bia))).stop_reason, 'invalid_output');
  assert.equal((await chay(gia(status(), log, baoCao({ ci_status: 'success' }), baoCao()))).status, 'completed');
  assert.equal((await chay(gia(baoCao({ ci_status: 'failed', root_cause: null, evidence: [] })))).stop_reason, 'invalid_output');
});

test('Bằng chứng: chép cả đoạn JSON, hoặc chép thông báo lỗi của tool, đều được nhận', async () => {
  const json = baoCao({ evidence: [{ tool: 'get_ci_status', quote: '"state":"failed","failed_stage":"unit-test"' }] });
  assert.equal((await chay(gia(status(), json))).usage.turns, 2);
  const loi = baoCao({ root_cause: null, stop_reason: 'missing_information', evidence: [{ tool: 'get_ci_logs', quote: 'Kho log không trả lời' }] });
  const kq = await chay(gia(goi(['get_ci_status', { job_id: 'job-105' }], ['get_ci_logs', { job_id: 'job-105', stage: 'build' }]), loi));
  assert.deepEqual([kq.status, kq.needs_human, kq.usage.turns], ['completed', true, 2]);
});

test('Tool: lỗi tạm thời được thử lại, tool treo thì hết giờ', async () => {
  const off = gia(goi(['get_ci_logs', { job_id: 'job-105', stage: 'build' }]), dung('refusal'));
  const kq = await chay(off);
  assert.equal(kq.trace.filter((e) => e.event === 'tool_retry').length, 2);
  assert.match(off.nhan[1].messages.at(-1).content[0].content, /LOG_SERVICE_UNAVAILABLE/);
  const treo = TOOLS.map((t) => (t.name === 'get_ci_status' ? { ...t, run: () => new Promise(() => {}) } : t));
  const llm = gia(status(), dung('refusal'));
  await chay(llm, { toolTimeoutMs: 20 }, { tools: treo });
  assert.match(llm.nhan[1].messages.at(-1).content[0].content, /TOOL_TIMEOUT/);
});

test('Claude API: phân loại lỗi HTTP, key không lọt ra ngoài', async () => {
  const KEY = 'khoa-gia-de-test';
  const goiThu = async (status, body, headers = {}) => {
    const api = claudeApi({ apiKey: KEY, fetch: async () => new Response(JSON.stringify(body), { status, headers }) });
    return api({}, {}).then(() => null, (e) => e);
  };
  assert.equal((await goiThu(429, {}, { 'retry-after': '2' })).waitMs, 2000);
  assert.equal((await goiThu(529, {})).retryable, true);
  assert.equal((await goiThu(400, {})).retryable, false);
  assert.equal((await goiThu(500, {}, { 'x-should-retry': 'false' })).retryable, false);
  assert.equal((await goiThu(429, { error: { details: { error_code: 'enforced_spend_limit_reached' } } })).retryable, false);
  assert.equal(await goiThu(200, dung('end_turn')), null);
  const kq = await chay(claudeApi({ apiKey: KEY, fetch: async () => new Response('{}', { status: 401 }) }));
  assert.ok(!JSON.stringify(kq).includes(KEY));
});

test('Schema dùng được với strict mode', () => {
  const xet = (s) => {
    if (s.type === 'object') { assert.equal(s.additionalProperties, false); assert.deepEqual(s.required, Object.keys(s.properties)); Object.values(s.properties).forEach(xet); }
    if (s.items) xet(s.items);
    assert.doesNotMatch(JSON.stringify(s), /"(minimum|maximum|minLength|maxLength|oneOf|not)":/);
  };
  [...TOOLS, REPORT_TOOL].forEach((t) => xet(t.schema));
});

test('Ngữ cảnh đầy: dọn kết quả cũ trước, vẫn đầy mới tóm tắt, phần đầu không đổi', async () => {
  const { mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { boNho } = await import('./A05/bo-nho.js');
  const memory = boNho(mkdtempSync(join(tmpdir(), 'nho-')), 'an');
  const dai = TOOLS.map((t) => (t.name === 'get_ci_status' ? { ...t, run: ({ job_id }) => ({ state: 'failed', job_id, ghi: 'x'.repeat(8000) }) } : t));
  const nam = [101, 102, 103, 104, 105, 106].map((n) => status(`job-${n}`));
  const phanDau = (r) => JSON.stringify([r.tools, r.system]);

  const a = gia(...nam, dung('refusal'));
  const kq = await chay(a, { contextTokens: 12_000 }, { tools: dai, memory });
  assert.ok(kq.trace.some((e) => e.event === 'context_cleared' && e.after < e.before));
  assert.ok(!kq.trace.some((e) => e.event === 'compacted'), 'dọn là đủ thì không tóm tắt');
  assert.match(JSON.stringify(a.nhan.at(-1).messages), /đã dọn/);
  assert.equal(new Set(a.nhan.map(phanDau)).size, 1, 'system và tools giống hệt nhau ở mọi lượt');
  assert.deepEqual(a.nhan[0].system[0].cache_control, { type: 'ephemeral' });

  const tom = dung('end_turn', [{ type: 'text', text: 'Đã biết: job-101 lỗi.' }]);
  const b = gia(status(), status('job-102'), tom, baoCao({ evidence: [{ tool: 'get_ci_status', quote: 'job-101' }] }));
  const kb = await chay(b, { contextTokens: 6000 }, { tools: dai });
  assert.ok(kb.trace.some((e) => e.event === 'compacted' && e.after < e.before));
  assert.equal(b.nhan[2].tool_choice.type, 'none');
  assert.equal(b.nhan[3].messages.length, 1);
  assert.match(b.nhan[3].messages[0].content, /Đã biết: job-101 lỗi/);
  assert.equal(kb.status, 'completed', 'bằng chứng vẫn được đối chiếu với kết quả gốc sau khi nén');
  assert.equal((await chay(gia(status(), status('job-102'), dung('max_tokens')), { contextTokens: 6000 }, { tools: dai })).detail, 'compaction_failed');
});

test('Bộ nhớ là tool: ghi, lần sau đọc lại, bí mật bị từ chối, không dùng làm bằng chứng', async () => {
  const { mkdtempSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { boNho } = await import('./A05/bo-nho.js');
  const dir = mkdtempSync(join(tmpdir(), 'nho-'));
  const ghi = (fact) => goi(['save_memory', { topic: 'giảm giá', fact, source: 'job-101' }]);
  const a = gia(ghi('percent có thể null'), ghi('token: abc123'), dung('refusal'));
  await chay(a, {}, { memory: boNho(dir, 'an') });
  assert.match(a.nhan[1].messages.at(-1).content[0].content, /created/);
  assert.match(a.nhan[2].messages.at(-1).content[0].content, /MEMORY_REJECTED/);
  const doc = goi(['recall_memory', { query: 'giảm giá' }]);
  const b = gia(doc, baoCao({ evidence: [{ tool: 'recall_memory', quote: 'percent có thể null' }] }), dung('refusal'));
  await chay(b, {}, { memory: boNho(dir, 'an') });
  assert.match(b.nhan[1].messages.at(-1).content[0].content, /percent có thể null/);
  assert.match(b.nhan[2].messages.at(-1).content[0].content, /REPORT_REJECTED/);
  const c = gia(doc, dung('refusal'));
  await chay(c, {}, { memory: boNho(dir, 'binh') });
  assert.match(c.nhan[1].messages.at(-1).content[0].content, /"items":\[\]/);
});
