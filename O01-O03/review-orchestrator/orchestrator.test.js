// Test bằng model giả: chỉ kiểm phần điều phối, không kiểm chất lượng review.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { dang, dichVuComment } from './src/dang.js';
import { review } from './src/dieu-phoi.js';
import { LoiGoi, nganSach } from './src/goi.js';
import { TIEU_CHI, tongHop } from './src/tong-hop.js';

const lon = readFileSync(new URL('data/lon.diff', import.meta.url), 'utf8');
const nho = readFileSync(new URL('data/nho.diff', import.meta.url), 'utf8');
const F = (quote, file = 'src/thanh-toan.js') => ({ file, quote, severity: 'high', claim: 'x', fix: 'y' });
const chia = (...n) => ({ workers: n.map((name) => ({ name, focus: 'a', why: 'b' })) });
const nhanh = { backoffMs: 1, workerTimeoutMs: 80 };

test('Diff nhỏ chỉ gọi model một lần', async () => {
  const vai = [];
  const r = await review(nho, { llm: async (q) => { vai.push(q.vai); return { findings: [F('return Math.round((b - a) / 8640000);', 'src/ngay.js')] }; } });
  assert.deepEqual([vai, r.tuyen, r.findings.length], [['mot_lan'], 'mot_lan', 1]);
});

test('Trần worker và số chạy cùng lúc do code giữ, tên lạ bị bỏ', async () => {
  let dang = 0, dinh = 0; const goi = [];
  const r = await review(lon, { han: nhanh, llm: async ({ vai }) => {
    if (vai === 'chia_viec') return chia('bao_mat', 'xoa_repo', 'dung_sai', 'kiem_thu', 'hieu_nang', 'bao_mat');
    goi.push(vai); dinh = Math.max(dinh, ++dang); await new Promise((x) => setTimeout(x, 10)); dang--; return { findings: [] };
  } });
  assert.deepEqual([goi, dinh, r.status], [['bao_mat', 'dung_sai', 'kiem_thu'], 2, 'complete']);
});

test('Một worker hỏng: vẫn có kết quả của worker khác, và nêu tên phần hỏng', async () => {
  let n = 0;
  const r = await review(lon, { han: nhanh, llm: async ({ vai }, { signal }) => {
    if (vai === 'chia_viec') return chia('bao_mat', 'dung_sai', 'kiem_thu');
    if (vai === 'bao_mat') { if (n++ === 0) throw new LoiGoi('HTTP_429', { retryable: true }); return { findings: [F("console.log('thu lai', don.the.so, don.the.cvv);"), F('dòng này không có trong diff')] }; }
    if (vai === 'dung_sai') throw new LoiGoi('HTTP_400');
    return new Promise((_, x) => { signal.onabort = () => x(signal.reason); });
  } });
  assert.deepEqual([r.status, r.failed, r.findings.length, r.dropped.length, n], ['partial', ['dung_sai', 'kiem_thu'], 1, 1, 2]);
});

test('Hết ngân sách: dừng, trả phần đã có kèm trạng thái', async () => {
  const r = await review(lon, { han: { ...nhanh, nganSachToken: 3000, songSong: 1 }, llm: async ({ vai }) => (vai === 'chia_viec' ? chia('bao_mat', 'dung_sai', 'kiem_thu') : { findings: [F('cong.tru(don.the, don.tong)')] }) });
  assert.equal(r.status, 'partial'); assert.equal(r.stop_reason, 'BUDGET_EXHAUSTED');
  assert.ok(r.findings.length >= 1 && r.tokens <= 3000);
});

test('Hết ngân sách tiền: không gọi thêm, trả phần đã có, tổng tiền không vượt trần', async () => {
  const r = await review(lon, { han: { ...nhanh, nganSachUsd: 0.04, songSong: 1 }, llm: async ({ vai }) => (vai === 'chia_viec' ? chia('bao_mat', 'dung_sai', 'kiem_thu') : { findings: [F('cong.tru(don.the, don.tong)')] }) });
  assert.deepEqual([r.status, r.stop_reason], ['partial', 'COST_EXHAUSTED']);
  assert.ok(r.findings.length >= 1 && r.failed.length >= 1 && r.usd <= 0.04);
});

test('Đăng nhận xét: ghi xong mới timeout, thử lại không tạo bản thứ hai', async () => {
  const dv = dichVuComment({ timeoutSauKhiGhi: 1 });
  const r = await dang(dv, { run_id: 'r1', pr: 1, body: 'x' }, { ghi() {}, backoffMs: 1 });
  assert.deepEqual([dv.kho.size, r.created], [1, false]);
});

test('Tổng hợp: code bắt thiếu mã, dừng sau số vòng cho phép, giữ bản tốt nhất', async () => {
  const diem = (n) => ({ scores: Object.fromEntries(Object.keys(TIEU_CHI).map((k) => [k, n])), feedback: 'sửa' });
  let v = 0;
  const llm = async ({ vai }) => (vai === 'viet' ? [{ comment: 'v0', used: ['F1'] }, { comment: 'v1', used: ['F1', 'F2'] }, { comment: 'v2', used: ['F1', 'F2'] }][v++] : v === 2 ? diem(1) : { ...diem(1), scores: { ...diem(1).scores, thu_tu: 0 } });
  const r = await tongHop({ findings: [F('a'), F('b')] }, { llm, ns: nganSach(1e6), ghi() {}, han: nhanh });
  assert.deepEqual([r.comment, r.stop_reason, r.lichSu.map((x) => x.tong), v], ['v1', 'max_rounds', [0, 5, 4], 3]);
});
