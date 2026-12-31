// Test bằng model giả: kiểm luồng, cổng và nhánh dự phòng.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { VIET } from './src/prompt.js';
import { chay, loiNoiDung, phatHanh } from './src/quy-trinh.js';

const input = JSON.parse(readFileSync(new URL('data/v1.4.0.json', import.meta.url), 'utf8'));
const ban = { model: 'm', prompt: 'viet-v1' };
const tam = () => mkdtempSync(join(tmpdir(), 'rn-'));
const SEC = { C1: 'feature', C2: 'fix', C4: 'performance', C5: 'breaking', C7: 'fix' };
const gia = (doi = {}) => { const goi = []; return { goi, llm: async (q, o) => { goi.push(q.vai); const tl = { phan_loai: { items: [{ id: 'C4', type: 'performance' }, { id: 'C6', type: 'internal' }] }, viet: { notes: Object.entries(SEC).map(([id, section]) => ({ id, section, text: `câu ${id.replace(/\d/, '')}` })) }, dung: { score: 2, suggestions: [] }, de_doc: { score: 1, suggestions: [{ id: 'C1', new_text: 'dễ', reason: '' }] }, rui_ro: { score: 1, suggestions: [{ id: 'C1', new_text: 'chắc', reason: '' }] }, hoa_giai: { decisions: [{ id: 'C1', final_text: 'chốt', took_from: ['rui_ro'], reason: '' }] }, ...doi }[q.vai]; return typeof tl === 'function' ? tl(q, o) : tl; } }; };
const lam = (m, them = {}) => chay(input, { llm: m.llm, dir: tam(), ghi() {}, ban, han: { backoffMs: 1, nhanhTimeoutMs: 40 }, ...them });

test('Đủ bước thì chờ người duyệt, chưa duyệt thì không phát hành', async () => {
  const r = await lam(gia()); const d = tam();
  assert.equal(r.status, 'waiting_approval');
  assert.throws(() => phatHanh(r.state, { hash: 'sai', nguoi: 'x' }, d));
  assert.throws(() => phatHanh(r.state, { hash: r.hash }, d));
  assert.equal(phatHanh(r.state, { hash: r.hash, nguoi: 'x' }, d).created, true);
  assert.equal(phatHanh(r.state, { hash: r.hash, nguoi: 'x' }, d).created, false);
  assert.match(readFileSync(join(d, '1.4.0.md'), 'utf8'), /- chốt/);
});
test('Loại lạ rơi vào nhánh unclear và dừng ở cổng 1, không viết gì', async () => {
  const m = gia({ phan_loai: { items: [{ id: 'C4', type: 'tuyệt vời' }, { id: 'C6', type: 'internal' }] } });
  const r = await lam(m);
  assert.deepEqual([r.status, r.step, m.goi], ['stopped', 'cong_1_du_thong_tin', ['phan_loai']]);
});
test('Bản nháp có số lạ thì dừng ở cổng 2', async () => {
  const r = await lam(gia({ viet: { notes: Object.entries(SEC).map(([id, section]) => ({ id, section, text: 'nhanh hơn 90%' })) } }));
  assert.equal(r.step, 'cong_2_noi_dung');
});
test('Cổng số: 0,7 giây khớp với 700 ms, còn 7 thì không khớp với 700', () => {
  const c = [{ id: 'C1', type: 'performance', title: 'perf: x', body: 'from 700 ms to 300 ms' }];
  const loi = (text) => loiNoiDung([{ id: 'C1', section: 'performance', text }], c).length;
  assert.deepEqual([loi('từ 0,7 giây còn 0,3 giây'), loi('từ 700 ms còn 300 ms'), loi('còn 0,2 giây'), loi('nhanh gấp 7 lần')], [0, 0, 1, 1]);
});
test('Nhánh dễ đọc treo thì vẫn xong, nhánh đúng treo thì dừng', async () => {
  const treo = (_, { signal }) => new Promise((_r, x) => { signal.onabort = () => x(signal.reason); });
  const a = await lam(gia({ de_doc: treo }));
  assert.deepEqual([a.status, a.missing], ['waiting_approval', ['de_doc']]);
  assert.equal((await lam(gia({ dung: treo }))).step, 'cong_nhanh');
});
test('Chạy lại sau khi lỗi giữa chừng thì không làm lại bước đã xong', async () => {
  const dir = tam(); let hong = true;
  const m = gia({ hoa_giai: () => { if (hong) throw new Error('x'); return { decisions: [{ id: 'C1', final_text: 'chốt', took_from: [], reason: '' }] }; } });
  assert.equal((await lam(m, { dir })).status, 'failed'); hong = false;
  assert.equal((await lam(m, { dir })).status, 'waiting_approval');
  assert.equal(m.goi.filter((x) => x === 'viet').length, 1);
});
test('Đổi phiên bản thì dùng đúng prompt đó, quay lại thì dùng lại prompt cũ, trạng thái hai bản không lẫn', async () => {
  const dir = tam(); const heThong = [];
  const m = gia({ viet: (q) => { heThong.push(q.system); return { notes: Object.entries(SEC).map(([id, section]) => ({ id, section, text: 'câu' })) }; } });
  const ids = [];
  for (const prompt of ['viet-v1', 'viet-v2', 'viet-v1']) ids.push((await lam(m, { dir, ban: { model: 'm', prompt } })).run_id);
  assert.deepEqual(heThong, [VIET['viet-v1'], VIET['viet-v2']]); // lần ba quay về v1: dùng lại kết quả v1 đã lưu
  assert.equal(ids[0], ids[2]); assert.notEqual(ids[0], ids[1]);
});
