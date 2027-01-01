// Test bằng model giả: kiểm các chốt do code giữ.
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { thuThap } from './A01/vong-lap.js';
import { chayKeHoach } from './A02/ke-hoach.js';
import { CA } from './A03/ca.js';
import { cham } from './A03/cham.js';
import { moBoNho } from './A05/bo-nho.js';
import { kiemTruoc, moCong } from './A06/quyen.js';
import { dieuPhoi, tuKhoa } from './O01/dieu-phoi.js';
import { LoiTool, tinh, traLoi } from './src/agent-tool.js';
import { moiTruong, moVet, tim } from './src/chung.js';
import { gayLoi, timNguon } from './src/tho.js';

const MT = (ds, han) => { let i = 0; const vet = moVet(null, {}); const llm = typeof ds === 'function' ? ds : async () => structuredClone(ds[Math.min(i++, ds.length - 1)]); return { ...moiTruong(llm, vet, { backoffMs: 1, ...han }), dong: vet.dong, llm }; };
const tam = () => mkdtempSync(join(tmpdir(), 'ba-'));
const hoi = (muc) => ({ thong_tin: [], hanh_dong: 'hoi', ly_do: '', cau_hoi: [{ muc, cau: '?' }], user_stories: [], acceptance_criteria: [] });
const viet = (thong_tin) => ({ thong_tin, hanh_dong: 'viet', ly_do: '', cau_hoi: [], user_stories: [{ id: 'US1', noi_dung: 'x' }], acceptance_criteria: [{ id: 'A', story: 'US1' }, { id: 'B', story: 'US1' }] });

test('A01: khách mơ hồ thì dừng đúng 5 vòng và chuyển BA', async () => {
  const r = await thuThap('thêm thanh toán', { mt: MT([hoi('quy_tac')]), hoiKhach: async () => 'tuỳ em' });
  assert.deepEqual([r.ly_do_dung, r.so_vong, r.can_ba], ['cham_gioi_han_vong', 5, true]);
});
test('A01: trích dẫn khách không nói thì bị loại, chưa được viết', async () => {
  const bia = ['doi_tuong', 'pham_vi', 'quy_tac', 'xu_ly_loi', 'tieu_chi_xong'].map((muc) => ({ muc, gia_tri: 'x', trich: 'khách đồng ý hết' }));
  const r = await thuThap('thêm thanh toán', { mt: MT([viet(bia)]), hoiKhach: async () => '' });
  assert.equal(r.ly_do_dung, 'cham_gioi_han_vong'); assert.equal(r.con_thieu.length, 5);
});
test('A01: hết ngân sách token thì dừng, không báo là xong', async () => {
  const r = await thuThap('x'.repeat(50), { mt: MT([hoi('quy_tac')], { tong: 3200 }), hoiKhach: async () => 'a' });
  assert.equal(r.ly_do_dung, 'het_ngan_sach');
});
test('A01: hết thời gian hoặc model lỗi thì dừng với lý do riêng, giữ phần đã biết', async () => {
  const biet = { ...hoi('quy_tac'), thong_tin: [{ muc: 'doi_tuong', gia_tri: 'x', trich: 'khách mua hàng' }] };
  const cham = async () => { await new Promise((r) => setTimeout(r, 30)); return 'tuỳ em'; };
  const r1 = await thuThap('khách mua hàng trả online', { mt: MT([biet]), hoiKhach: cham, hanMs: 20 });
  assert.deepEqual([r1.ly_do_dung, r1.can_ba, Object.keys(r1.da_biet)], ['het_thoi_gian', true, ['doi_tuong']]);
  const r2 = await thuThap('x', { mt: MT(gayLoi(null, 'thu_thap')), hoiKhach: cham });
  assert.deepEqual([r2.ly_do_dung, r2.loi, r2.can_ba], ['loi_model', 'HTTP_503', true]);
});
test('A02: tắt giữa chừng rồi chạy tiếp, bước Done không chạy lại', async () => {
  const f = join(tam(), 't.json'); const d = { ket_qua: [{ id: '1', noi_dung: 'x' }], thieu: null };
  await chayKeHoach(f, { mt: MT([d]), yeuCau: 'x', tatSau: 'user_flow', tat: () => {} });
  const tt = await chayKeHoach(f, { mt: MT([d]), yeuCau: 'x' });
  assert.deepEqual(Object.values(tt.buoc).map((b) => [b.trang_thai, b.lan_chay]), [['Done', 1], ['Done', 1], ['Done', 2], ['Done', 1], ['Done', 1]]);
});
test('A02: bước Blocked không chặn bước độc lập, trả lời xong thì chạy tiếp', async () => {
  const f = join(tam(), 't.json'); const llm = async (q) => (q.user.includes('"buoc": "business_rules"') && !q.user.includes('"dap"') ? { ket_qua: [], thieu: 'huỷ thế nào?' } : { ket_qua: [{ id: '1', noi_dung: 'x' }], thieu: null });
  let tt = await chayKeHoach(f, { mt: MT(llm), yeuCau: 'x' });
  assert.deepEqual(Object.values(tt.buoc).map((b) => b.trang_thai), ['Done', 'Blocked', 'Done', 'Pending', 'Pending']);
  tt = await chayKeHoach(f, { mt: MT(llm), yeuCau: 'x', traLoi: { business_rules: 'trong 1 giờ' } });
  assert.ok(Object.values(tt.buoc).every((b) => b.trang_thai === 'Done'));
});
test('A03: cách chấm bắt được số tự thêm và bước sai', () => {
  const d = { hanh_dong: 'viet', ly_do: '', cau_hoi: [], user_stories: ['Lưu tối đa 5 địa chỉ'], acceptance_criteria: ['Có 5 địa chỉ thì khoá nút', 'Địa chỉ thứ 6 không thêm được'] };
  assert.deepEqual(cham(CA[0], d), []);
  assert.match(cham(CA[0], { ...d, acceptance_criteria: ['Phản hồi trong 300 ms', 'b'] }).join(), /300/);
  assert.match(cham(CA[3], d).join(), /Chọn sai bước/);
});
test('A04: máy tính chỉ nhận số học', () => { assert.equal(tinh('(2+3)*4/5-1'), 3); const b = []; tinh('(1420000-1420000*10/100)*95/100+30000', b); assert.ok(b.includes('1420000 - 142000 = 1278000') && b.at(-1).endsWith('= 1244100')); for (const x of ['process.exit()', '2+', '1/0']) assert.throws(() => tinh(x), LoiTool); });
test('A04: câu trả lời có số không từ tool thì bị từ chối, rồi chuyển người', async () => {
  const r = await traLoi('tổng?', { mt: MT([{ ly_do: '', goi: null, tra_loi: { du_thong_tin: true, noi_dung: 'Tổng 999.000 đồng', nguon: [] } }]), duAn: 'shop-may' });
  assert.deepEqual([r.ly_do_dung, r.can_nguoi], ['khong_co_can_cu', true]);
});
test('A04: tool không có trong kế hoạch thì bị chặn', async () => {
  const m = MT([{ ly_do: '', goi: { tool: 'may_tinh', tham_so: { bieu_thuc: '1+1' } }, tra_loi: null }, { ly_do: '', goi: null, tra_loi: { du_thong_tin: false, noi_dung: 'thiếu', nguon: [] } }]);
  await traLoi('?', { mt: m, duAn: 'shop-may', keHoach: [{ viec: 'tra', tool: 'tra_tai_lieu' }] });
  assert.equal(m.dong.find((x) => x.event === 'tool').loi, 'TOOL_NGOAI_KE_HOACH');
});
test('A04: tool treo thì có timeout, gọi lặp thì dừng', async () => {
  const r = await traLoi('?', { mt: MT([{ ly_do: '', goi: { tool: 'tra_tai_lieu', tham_so: { cau: 'x' } }, tra_loi: null }]), duAn: 'shop-may', toolTimeoutMs: 5, thuLaiTool: 1, hong: { tra_tai_lieu: () => new Promise(() => {}) } });
  assert.deepEqual([r.ly_do_dung, r.so_goi_tool], ['khong_tien_trien', 3]);
});
test('A05: chưa chốt không đè lên đã chốt, hai dự án tách nhau, tài liệu cũ bị bỏ', () => {
  const b = moBoNho(join(tam(), 'b.json')); const g = (gia_tri, trang_thai, trich) => ({ khoa: 'phi', gia_tri, trang_thai, trich });
  assert.equal(b.ghi('a', g('20', 'da_xac_nhan', 'phí 20'), 'phí 20 nhé', 'T1'), 'them');
  assert.equal(b.ghi('a', g('30', 'chua_xac_nhan', 'chắc 30'), 'chắc 30', 'T2'), 'cho_xac_nhan'); assert.equal(b.cua('a').phi.gia_tri, '20');
  assert.equal(b.ghi('a', g('25', 'da_xac_nhan', 'đổi 25'), 'đổi 25', 'T3'), 'cap_nhat'); assert.equal(b.cua('a').phi.gia_tri_cu[0].trang_thai, 'da_thay_doi');
  assert.equal(b.ghi('a', g('99', 'da_xac_nhan', 'không hề nói'), 'x', 'T4'), 'tu_choi'); assert.deepEqual(b.cua('b'), {});
  assert.ok(!tim('shop-may', 'đổi trả mấy ngày').some((d) => d.id.includes('2026-03')));
});
test('A06: bảng quyền, dữ liệu nhạy cảm và việc duyệt đúng bản', () => {
  const k = (hanh_dong, du_lieu) => kiemTruoc({ hanh_dong, du_lieu }).ket;
  assert.deepEqual([k('xoa_tai_lieu', {}), k('viec_la', {}), k('tao_ticket', { tieu_de: 'a', noi_dung: 'gọi 0900000000' }), k('tao_ticket', { tieu_de: 'a', noi_dung: 'b' }), k('tao_ban_nhap', { noi_dung: 'x' })], ['chan', 'chan', 'chan', 'can_duyet', 'cho_phep']);
  const c = moCong(tam()); const r1 = c.deNghi('1', 'tao_ticket', { tieu_de: 'a', noi_dung: 'b' }); const r2 = c.deNghi('1', 'tao_ticket', { tieu_de: 'a', noi_dung: 'c' });
  assert.equal(c.quyet('1', { quyet: 'approve', nguoi: 'x', ma_bam: r1.ma_bam }).ok, false);
  assert.equal(c.quyet('1', { quyet: 'approve', nguoi: 'x', ma_bam: r2.ma_bam }).trang_thai, 'da_lam');
  assert.equal(c.quyet('1', { quyet: 'approve', nguoi: 'x', ma_bam: r2.ma_bam }).ok, false); // không làm hai lần
});
const tho = async (q) => q.vai === 'dieu_phoi' ? { loai: 'tinh_nang_moi', ly_do: '', cau_hoi: [], workers: ['nghiep_vu', 'quy_tac', 'anh_huong', 'tieu_chi'].map((ten) => ({ ten, nhiem_vu: 'x' })) }
  : q.vai === 'tong_hop' ? { tieu_de: '', tom_tat: '', cau_hoi_mo: [], phan_thieu: JSON.parse(q.user).phan_hong, muc: [{ ten: '', dong: [{ noi_dung: '', tu: Object.values(JSON.parse(q.user).ket_qua).flatMap((p) => p.ket_qua.map((k) => k.id)) }] }] }
    : { ket_qua: [{ id: `${q.vai}1`, noi_dung: 'x', trich: 'ví điện tử' }, { id: `${q.vai}2`, noi_dung: 'x', trich: 'khách không nói' }], cau_hoi: [] };
test('A07: mỗi ý ghi rõ từ khách hay từ tài liệu', () => {
  const v = { yeu_cau: 'khách tự huỷ đơn', tai_lieu: [{ id: 'a#1', ngay: '2026-10-10', noi_dung: 'hoàn trong 5 ngày' }] };
  assert.deepEqual([timNguon('huỷ đơn', v), timNguon('5 ngày', v)], ['yêu cầu của khách', 'tài liệu hiện hành a#1, ngày 2026-10-10']);
});
test('O01: tối đa 3 worker, worker hỏng thì vẫn trả phần còn lại, ý không có căn cứ bị loại', async () => {
  const r = await dieuPhoi('Thêm ví điện tử', MT(gayLoi(tho, 'quy_tac')));
  assert.deepEqual([r.trang_thai, r.workers.length, r.hong, r.can_ba], ['mot_phan', 3, ['quy_tac'], true]); assert.equal(r.phan.nghiep_vu.ket_qua.length, 1);
});
test('O01: không rõ thì không gọi worker nào', async () => {
  const r = await dieuPhoi('xịn hơn', MT([{ loai: 'khong_ro', ly_do: '', workers: [{ ten: 'nghiep_vu', nhiem_vu: 'x' }], cau_hoi: ['?'] }]));
  assert.deepEqual([r.trang_thai, r.workers], ['chuyen_ba', []]); assert.equal(tuKhoa('Bấm nút bị lỗi'), 'sua_loi');
});
