// Trợ lý BA liền mạch: khám phá → viết nháp và vẽ quy trình sớm → lấy chỗ thiếu đi hỏi lại → viết bản cuối.
// Model làm theo skill của Phúc NT. Code giữ giới hạn số lượt hỏi, kiểm câu trích và ghi chỗ còn thiếu.
import { chuaXet, kiemSpec, locStory } from '../nang-cap/chot.js';
import { coTrong, kiemKhuon } from '../src/chung.js';
import { CHON, KHIA, khamPha, ra, story, TANG, ve } from './prompt.js';

const MO_HO = /(^|[\s,.])(nhanh chóng|phù hợp|hợp lý|thân thiện|dễ dùng|dễ sử dụng|v\.v)/i;
const NGUOI_CHUNG = /^(một )?(người dùng|user|mọi người)$/i;
const cauAC = (a) => `Nếu ${a.given}, khi ${a.when}, thì ${a.then}`;
/** Bốn điều trong checklist của skill mà code tự kiểm được. */
export function loiChatLuong(d) {
  const loi = chuaXet(d).map((x) => `chưa xét loại ${x}`);
  for (const u of d.user_stories) {
    if (NGUOI_CHUNG.test(u.la.trim())) loi.push(`${u.id}: vai "${u.la}" quá chung`);
    const n = d.acceptance_criteria.filter((a) => a.story === u.id).length;
    if (n > 8) loi.push(`${u.id}: ${n} tiêu chí, cần tách story`);
  }
  for (const a of d.acceptance_criteria) if (MO_HO.test(a.then)) loi.push(`${a.id}: kết quả dùng từ mơ hồ`);
  return loi;
}
const kiemStory = (d) => kiemKhuon(d, { user_stories: 'array', acceptance_criteria: 'array', cau_hoi: 'array', khong_ap_dung: 'array' })
  ?? (!d.user_stories.length ? 'KHONG_CO_STORY' : !d.user_stories.every((u) => u.id && u.la && u.muon && u.de && u.invest) ? 'STORY_THIEU_TRUONG'
    : !d.acceptance_criteria.every((a) => a.given && a.when && a.then && d.user_stories.some((u) => u.id === a.story)) ? 'AC_THIEU_TRUONG' : null);

const the = (ten, x) => (x ? `\n<${ten}>\n${typeof x === 'string' ? x : JSON.stringify(x)}\n</${ten}>` : '');
/** Gọi một lần, chương trình thấy lỗi thì nói rõ lỗi và cho sửa đúng một lần. */
async function goiVaSua(mt, q, timLoi) {
  const d = await mt.goi(q), loi = timLoi(d);
  if (!loi.length) return [d, []];
  mt.ghi({ event: 'yeu_cau_sua', vai: q.vai, loi });
  const d2 = await mt.goi({ ...q, user: `${q.user}${the('ban_truoc', d)}${the('chuong_trinh', `Cần sửa: ${loi.join('; ')}. Trả lại toàn bộ JSON, giữ phần đúng.`)}` });
  return [d2, timLoi(d2)];
}

/**
 * hoiKhach(cau_hoi) trả về lời khách. toiDaHoi là tổng số lượt hỏi, mỗi lượt tối đa 3 câu.
 * Luôn để dành lượt cho phần hỏi lại sau bản nháp.
 */
export async function troLyBA(yeuCau, { mt, hoiKhach, toiDaHoi = 4, luotKhamPha = 3, coVe = true }) {
  const noi = [yeuCau], thoai = [`Khách: ${yeuCau}`], biet = [];
  let giaDinh = [], chuaHoi = Object.keys(KHIA), soLuot = 0, hieu_la = '', y_dinh = '';
  const khach = () => noi.join('\n'), hoiThoai = () => the('hoi_thoai', thoai.join('\n'));
  const hoi = async (pha, cau_hoi) => {
    soLuot++;
    const tl = await hoiKhach(cau_hoi);
    mt.ghi({ event: 'hoi_khach', pha, luot: soLuot, cau_hoi: cau_hoi.map((c) => c.cau), tra_loi: tl });
    noi.push(tl); thoai.push(`BA: ${cau_hoi.map((c) => c.cau).join(' ')}`, `Khách: ${tl}`);
  };
  const khamPhaLuot = async (canHoi = true) => {
    const [d] = await goiVaSua(mt, { vai: 'kham_pha', system: khamPha(), user: `${hoiThoai()}${the('da_ghi', biet.map((b) => b.noi_dung))}${the('chua_hoi', chuaHoi.join(', ') || 'đã hỏi hết')}`, maxOut: 3000, kiem: (x) => kiemKhuon(x, { y_dinh: 'string', hieu_la: 'string', thong_tin: 'array', gia_dinh: 'array', cau_hoi: 'array' }) ?? (x.cau_hoi.length <= 3 ? null : 'QUA_3_CAU') }, (x) => (canHoi && chuaHoi.length && !x.cau_hoi.some((c) => chuaHoi.includes(c.khia)) ? [`còn khía cạnh chưa hỏi: ${chuaHoi.join(', ')}`] : []));
    const dung = d.thong_tin.filter((t) => TANG[t.tang] && coTrong(t.trich, khach()));
    biet.push(...dung); giaDinh = d.gia_dinh; hieu_la = d.hieu_la; y_dinh ||= d.y_dinh;
    mt.ghi({ event: 'kham_pha', y_dinh: d.y_dinh, ghi_nhan: dung.length, trich_bi_loai: d.thong_tin.length - dung.length, chua_hoi: chuaHoi, tang_trong: Object.keys(TANG).filter((t) => !biet.some((b) => b.tang === t)) });
    if (canHoi) chuaHoi = chuaHoi.filter((k) => !d.cau_hoi.some((c) => c.khia === k));
    return d.cau_hoi;
  };
  const viet = async (nhap) => {
    const [d, con] = await goiVaSua(mt, { vai: nhap ? 'viet_cuoi' : 'viet_nhap', system: story(), user: `${hoiThoai()}${the('ban_nhap', nhap)}`, kiem: kiemStory, maxOut: 8000 }, loiChatLuong);
    const loc = locStory({ ...d, acceptance_criteria: d.acceptance_criteria.map((a) => ({ ...a, noi_dung: cauAC(a) })) }, khach());
    return { ...loc, con_loi: con };
  };
  const quyTrinh = async (nhap) => {
    if (!coVe) return null;
    try {
      const [spec, loi] = await goiVaSua(mt, { vai: nhap ? 've_cuoi' : 've_nhap', system: ve(), user: `${hoiThoai()}${the('quy_trinh_nhap', nhap?.spec)}`, maxOut: 8000, kiem: (d) => kiemKhuon(d, { process_name: 'string', pools: 'array', flows: 'array', can_cu: 'array' }) }, (s) => [kiemSpec(s)].filter(Boolean));
      if (loi.length) { mt.ghi({ event: 've_hong', loi }); return nhap ? { ...nhap, cu: true } : null; }
      const nodes = spec.pools.flatMap((p) => p.nodes ?? []), ten = new Set(nodes.map((n) => n.name)), { can_cu, ...q } = spec;
      const khong_can_cu = nodes.filter((n) => /task/i.test(n.type) && !can_cu.some((c) => c.id === n.id && coTrong(c.trich, khach()))).map((n) => n.name);
      const { lo_hong } = await mt.goi({ vai: 'ra_lo_hong', system: ra(), user: `${hoiThoai()}${the('quy_trinh', q)}`, maxOut: 3000, kiem: (d) => kiemKhuon(d, { lo_hong: 'array' }) });
      return { spec, khong_can_cu, lo_hong: lo_hong.filter((x) => ten.has(x.cho)).slice(0, 5) };
    } catch (e) { mt.ghi({ event: 've_hong', loi: e.code ?? String(e) }); return nhap ? { ...nhap, cu: true } : null; }
  };

  for (let i = 0; i < luotKhamPha; i++) { const ch = await khamPhaLuot(); if (!ch.length) break; await hoi('kham_pha', ch); }
  let [bai, qt] = await Promise.all([viet(), quyTrinh()]);
  const nhap = bai;
  while (soLuot < toiDaHoi) {
    const ung = [...(qt?.lo_hong ?? []).map((l) => ({ nguon: 'lo_hong', muc: l.muc, tinh_huong: l.tinh_huong, cau: l.cau_hoi })), ...bai.cau_hoi.map((c) => ({ nguon: 'story', muc: c.quan_trong ? 'nghiem_trong' : 'nen_xem', cau: c.cau }))];
    const { cau_hoi } = await mt.goi({ vai: 'chon_cau_hoi', system: CHON, user: `${hoiThoai()}${the('ung_vien', ung)}`, maxOut: 1500, kiem: (d) => kiemKhuon(d, { cau_hoi: 'array' }) ?? (d.cau_hoi.length <= 3 ? null : 'QUA_3_CAU') });
    if (!cau_hoi.length) break;
    await hoi('hoi_lai', cau_hoi);
  }
  await khamPhaLuot(false); // ghi nhận nốt các câu trả lời, không hỏi nữa
  const { bi_chuyen, con_loi, noi_dung, ...banNhap } = nhap;
  [bai, qt] = await Promise.all([viet(banNhap), quyTrinh(qt)]);
  mt.ghi({ event: 'ket_thuc', so_luot_hoi: soLuot, stories: bai.user_stories.length, tieu_chi: bai.acceptance_criteria.length, cau_hoi_con: bai.cau_hoi.length, token: mt.ns.daDung });
  return { yeu_cau: yeuCau, y_dinh, hieu_la, so_luot_hoi: soLuot, hoi_thoai: thoai, loi_khach: noi, da_biet: biet, gia_dinh: giaDinh, ...bai, quy_trinh: qt };
}
