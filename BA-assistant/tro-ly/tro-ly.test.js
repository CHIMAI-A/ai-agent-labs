import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { moiTruong, moVet } from '../src/chung.js';
import { coSkill, KHIA } from './prompt.js';
import { kiemBai } from './kiem.js';
import { xuatTaiLieu } from './tai-lieu.js';
import { loiChatLuong, troLyBA } from './tro-ly.js';

const bo = coSkill() ? false : 'chưa cài 3 skill của BA Zone';
const INV = { I: true, N: true, V: true, E: true, S: true, T: true };
const bai = (them = {}) => ({ user_stories: [{ id: 'US1', tieu_de: 'Duyệt', la: 'trưởng nhóm', muon: 'duyệt đơn', de: 'mua kịp', invest: INV, invest_ghi_chu: '' }],
  acceptance_criteria: [{ id: 'AC1', story: 'US1', loai: 'thuong', ten: 'duyệt', given: 'có đơn', when: 'bấm duyệt', then: 'đơn sang kế toán', trich: 'trưởng nhóm duyệt' }],
  cau_hoi: [{ story: 'US1', loai: 'bien', cau: 'Không ai duyệt thì sao?', quan_trong: true }], khong_ap_dung: [{ story: 'US1', loai: 'loi', ly_do: 'x' }], ...them });
const SPEC = { process_name: 'Xin mua', can_cu: [{ id: 'd', trich: 'trưởng nhóm duyệt' }], message_flows: [], pools: [{ id: 'p', name: 'Xưởng', nodes: [{ id: 's', type: 'startEvent', name: 'Đơn đã gửi' }, { id: 'd', type: 'userTask', name: 'Duyệt đơn' }, { id: 'e', type: 'endEvent', name: 'Đơn đã duyệt' }] }], flows: [{ source: 's', target: 'd' }, { source: 'd', target: 'e' }] };
const LOI = { cho: 'Duyệt đơn', muc: 'nghiem_trong', tinh_huong: 'Không ai duyệt.', hau_qua: 'Đơn treo.', de_xuat: 'Nhắc', cau_hoi: 'Bao lâu thì nhắc?' };
function gia(them = {}) {
  const goi = [], tra = { kham_pha: (n) => ({ y_dinh: 'Feature Request', hieu_la: 'x', thong_tin: [{ tang: 'chuc_nang', noi_dung: 'duyệt', trich: 'trưởng nhóm duyệt' }, { tang: 'chuc_nang', noi_dung: 'bịa', trich: 'giám đốc ký' }], gia_dinh: [], cau_hoi: [{ khia: Object.keys(KHIA)[n - 1], cau: 'Vướng gì?' }] }), viet_nhap: () => bai(), viet_cuoi: () => bai({ cau_hoi: [{ story: 'US1', loai: 'bien', cau: 'Khác?', quan_trong: false }] }), ve_nhap: () => SPEC, ve_cuoi: () => SPEC, ra_lo_hong: () => ({ lo_hong: [LOI, { ...LOI, cho: 'Bước không có' }] }), chon_cau_hoi: () => ({ cau_hoi: [{ cau: 'Bao lâu thì nhắc?' }] }), ...them };
  return { goi, mt: moiTruong(async (q) => { goi.push(q); return structuredClone(tra[q.vai](goi.filter((g) => g.vai === q.vai).length)); }, moVet(null, {}), { tong: 900_000, usd: 9, backoffMs: 1 }) };
}
const chay = (g, them = {}) => { const hoi = []; return troLyBA('Trưởng nhóm duyệt đơn trên máy', { mt: g.mt, hoiKhach: async (c) => { hoi.push(c.map((x) => x.cau)); return 'Nhắc sau 2 ngày'; }, ...them }).then((kq) => ({ kq, hoi })); };

test('Lỗ hổng và câu hỏi của bản nháp được mang đi hỏi khách, không quá 4 lượt', { skip: bo }, async () => {
  const g = gia(), { kq, hoi } = await chay(g);
  assert.equal(hoi.length, 4); assert.equal(kq.so_luot_hoi, 4);
  const chon = g.goi.find((q) => q.vai === 'chon_cau_hoi').user;
  assert.match(chon, /Bao lâu thì nhắc/); assert.match(chon, /Không ai duyệt thì sao/);
  assert.match(g.goi.find((q) => q.vai === 'viet_cuoi').user, /Nhắc sau 2 ngày/);
});
test('Điều không có câu trích đúng bị loại, lỗ hổng ở bước không có thật bị loại', { skip: bo }, async () => {
  const { kq } = await chay(gia({ viet_cuoi: () => bai({ acceptance_criteria: [{ ...bai().acceptance_criteria[0], trich: 'giám đốc ký' }] }) }));
  assert.ok(kq.da_biet.every((b) => b.noi_dung !== 'bịa'));
  assert.deepEqual([kq.acceptance_criteria.length, kq.bi_chuyen], [0, 1]);
  assert.deepEqual(kq.quy_trinh.lo_hong.map((l) => l.cho), ['Duyệt đơn']);
});
test('Vẽ hỏng thì vẫn có story', { skip: bo }, async () => {
  const dut = { ...SPEC, flows: SPEC.flows.slice(0, 1) }, { kq } = await chay(gia({ ve_nhap: () => dut, ve_cuoi: () => dut }));
  assert.equal(kq.quy_trinh, null); assert.equal(kq.user_stories.length, 1);
});
test('Khách không còn gì cần hỏi thì dừng sớm', { skip: bo }, async () => {
  const { hoi } = await chay(gia({ chon_cau_hoi: () => ({ cau_hoi: [] }) }));
  assert.equal(hoi.length, 3);
});
test('Code bắt lỗi chất lượng: thiếu loại, vai chung chung, từ mơ hồ', () => {
  assert.deepEqual(loiChatLuong(bai()), []);
  const x = bai({ khong_ap_dung: [] }); x.user_stories[0].la = 'người dùng'; x.acceptance_criteria[0].then = 'hiển thị phù hợp';
  assert.equal(loiChatLuong(x).length, 3);
});
test('Nạp đúng skill cho đúng bước, tài liệu có ghi nguồn tác giả', { skip: bo }, async () => {
  const g = gia(), { kq } = await chay(g), s = (v) => g.goi.find((q) => q.vai === v).system;
  assert.match(s('kham_pha'), /Ask Why — Senior BA/); assert.match(s('viet_nhap'), /Quality Checklist/); assert.match(s('ra_lo_hong'), /Rà lỗ hổng nghiệp vụ/);
  const d = mkdtempSync(join(tmpdir(), 'tl-')), md = xuatTaiLieu(kq, d);
  assert.match(md, /Phúc NT · BA Zone/); assert.ok(existsSync(join(d, 'quy-trinh.svg'))); assert.match(readFileSync(join(d, 'quy-trinh.bpmn'), 'utf8'), /Duyệt đơn/);
});
test('Bài viết tay trong Claude Code cũng qua cùng các chốt', () => {
  const d = { yeu_cau: 'x', hieu_la: 'x', so_luot_hoi: 1, loi_khach: ['trưởng nhóm duyệt'], da_biet: [{ tang: 'chuc_nang', noi_dung: 'duyệt', trich: 'trưởng nhóm duyệt' }], gia_dinh: [], ...bai(), quy_trinh: { spec: SPEC, lo_hong: [LOI] } };
  assert.deepEqual(kiemBai(d, { ve: () => null }).loi, []);
  const x = structuredClone(d); x.acceptance_criteria[0].trich = 'kế toán duyệt'; x.da_biet[0].tang = 'khac'; x.quy_trinh.lo_hong[0].cho = 'Bước lạ';
  const r = kiemBai(x, { ve: () => null });
  assert.equal(r.loi.length, 3); // tiêu chí, điều đã biết, lỗ hổng
  assert.deepEqual([r.kq.acceptance_criteria.length, r.kq.da_biet.length], [0, 0]);
  assert.deepEqual(kiemBai({}).loi, ['SAI_TRUONG_yeu_cau']);
});
test('Còn khía cạnh chưa hỏi mà agent đào sâu chỗ cũ thì code bắt hỏi lại', { skip: bo }, async () => {
  const d = (khia) => ({ y_dinh: 'x', hieu_la: 'x', thong_tin: [], gia_dinh: [], cau_hoi: [{ khia, cau: '?' }] });
  const g = gia({ kham_pha: (n) => d(['muc_tieu', 'muc_tieu', 'quyen', 'bao_tin'][n - 1] ?? 'doi_y') });
  await chay(g);
  assert.match(g.goi.filter((q) => q.vai === 'kham_pha')[2].user, /còn khía cạnh chưa hỏi: cach_hien_nay/);
});
