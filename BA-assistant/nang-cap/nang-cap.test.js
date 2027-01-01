import assert from 'node:assert/strict';
import { test } from 'node:test';
import { thuThap } from '../A01/vong-lap.js';
import { moiTruong, moVet } from '../src/chung.js';
import { chuaXet, kiemDuong, locStory, vietStory } from './chot.js';
import { HOI, MUC } from './prompt.js';

const story = (them = {}) => ({ user_stories: [{ id: 'US1', noi_dung: 'x' }], acceptance_criteria: [{ id: 'AC1', story: 'US1', loai: 'thuong', noi_dung: 'đủ 5 thì khoá', trich: 'tối đa 5 địa chỉ' }], cau_hoi: [{ story: 'US1', loai: 'bien', cau: '?' }], khong_ap_dung: [{ story: 'US1', loai: 'loi', ly_do: 'x' }], ...them });
test('Story phải xét đủ ba loại, bằng tiêu chí, câu hỏi hoặc lý do', () => {
  assert.deepEqual(chuaXet(story()), []);
  assert.deepEqual(chuaXet(story({ khong_ap_dung: [] })), ['US1: loi']);
});
test('Thiếu một loại thì báo đúng chỗ thiếu, vẫn thiếu thì giữ bài và ghi chú', async () => {
  const thieu = story({ khong_ap_dung: [] }), yc = 'Lưu tối đa 5 địa chỉ', hoi = [];
  const chay = (ds) => { let i = 0; return vietStory(moiTruong(async (q) => { hoi.push(q.user); return structuredClone(ds[i++]); }, moVet(null, {}), { backoffMs: 1 }), 'moi', yc); };
  const r = await chay([thieu, story()]);
  assert.match(hoi[1], /chưa xét đủ ba loại: US1: loi/); assert.deepEqual(r.chua_xet, []);
  const r2 = await chay([thieu, thieu]);
  assert.deepEqual([r2.chua_xet, r2.user_stories.length], [['US1: loi'], 1]);
});
test('Tiêu chí không có căn cứ bị chuyển thành câu hỏi', () => {
  const r = locStory(story(), 'Lưu tối đa 3 địa chỉ');
  assert.deepEqual([r.acceptance_criteria.length, r.cau_hoi.length, r.bi_chuyen], [0, 2, 1]);
  assert.equal(locStory(story(), 'Lưu tối đa 5 địa chỉ').bi_chuyen, 0);
});
test('Bản nâng cấp chưa viết khi chưa biết mục tiêu, dù năm mục cũ đã đủ', async () => {
  const yc = 'khách mua hàng trả online';
  const d = { thong_tin: Object.keys(MUC).filter((m) => m !== 'muc_tieu').map((muc) => ({ muc, gia_tri: 'x', trich: 'khách mua hàng' })), hanh_dong: 'viet', ly_do: '', cau_hoi: [], user_stories: [], acceptance_criteria: [] };
  const mt = moiTruong(async () => structuredClone(d), moVet(null, {}), { backoffMs: 1 });
  const r = await thuThap(yc, { mt, hoiKhach: async () => '', muc: MUC, prompt: HOI.moi, duBai: () => true });
  assert.deepEqual([r.ly_do_dung, r.con_thieu], ['cham_gioi_han_vong', ['muc_tieu']]);
});
test('Quy trình: bắt được bước đứt đường và nhánh không tên', () => {
  const q = { process_name: 'x', can_cu: [], pools: [{ id: 'p', name: 'p', nodes: [{ id: 's', type: 'startEvent' }, { id: 'g', type: 'exclusiveGateway' }, { id: 'a', type: 'endEvent' }, { id: 'b', type: 'endEvent' }] }], flows: [{ source: 's', target: 'g' }, { source: 'g', target: 'a', name: 'có' }, { source: 'g', target: 'b', name: 'không' }] };
  assert.equal(kiemDuong(q), null);
  assert.equal(kiemDuong({ ...q, flows: q.flows.map(({ name, ...f }) => f) }), 'NHANH_KHONG_TEN_g');
  assert.match(kiemDuong({ ...q, flows: q.flows.slice(0, 2) }), /^DUT_DUONG_b/);
});
