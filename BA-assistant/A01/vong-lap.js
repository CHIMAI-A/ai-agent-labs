// A01. Vòng lặp: đánh giá thông tin → hỏi lại → nhận câu trả lời → lặp. Model chọn bước, code giữ giới hạn và kiểm bằng chứng.
import { coTrong, kiemKhuon } from '../src/chung.js';

export const MUC = {
  doi_tuong: 'Ai dùng chức năng này',
  pham_vi: 'Gồm những gì, không gồm những gì',
  quy_tac: 'Quy tắc nghiệp vụ: điều kiện, mức tiền, thời điểm',
  xu_ly_loi: 'Khi việc không thành công hoặc khách đổi ý thì xử lý sao',
  tieu_chi_xong: 'Dựa vào đâu để nói chức năng đã chạy đúng',
};
export const PROMPT = `Bạn là trợ lý cho BA, thu thập yêu cầu từ khách hàng.
Mỗi lượt bạn nhận toàn bộ hội thoại và danh sách mục còn thiếu do chương trình kiểm.

Các mục cần đủ trước khi viết:
${Object.entries(MUC).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

Cách làm:
1. Ghi vào thong_tin những gì khách đã nói. "trich" phải chép nguyên văn từ lời khách. Câu như "tuỳ em", "chưa rõ", "làm như chỗ khác" không phải thông tin.
2. Còn mục thiếu thì chọn hanh_dong "hoi", hỏi tối đa 3 câu, mỗi câu gắn với một mục. Hỏi ngắn, dễ trả lời, có ví dụ nếu cần. Khách đã trả lời mơ hồ thì hỏi lại theo cách khác, ví dụ đưa lựa chọn.
3. Đủ mọi mục thì chọn "viet": viết user story và ít nhất 2 acceptance criteria cho mỗi story, trong đó có ca lỗi. Chỉ dùng điều khách đã nói. Không tự thêm số, tên nhà cung cấp, thời hạn.

Chỉ trả JSON:
{"thong_tin":[{"muc":"...","gia_tri":"...","trich":"..."}],"hanh_dong":"hoi"|"viet","ly_do":"...","cau_hoi":[{"muc":"...","cau":"..."}],"user_stories":[{"id":"US1","noi_dung":"Là ..., tôi muốn ..., để ..."}],"acceptance_criteria":[{"id":"AC1","story":"US1","noi_dung":"Khi ..., nếu ..., thì ..."}]}
Trường không dùng thì để mảng rỗng.`;

const taoKiem = (muc) => (d) => kiemKhuon(d, { thong_tin: 'array', hanh_dong: ['hoi', 'viet'], ly_do: 'string', cau_hoi: 'array', user_stories: 'array', acceptance_criteria: 'array' })
  ?? (d.hanh_dong === 'hoi' && !(d.cau_hoi.length >= 1 && d.cau_hoi.length <= 3 && d.cau_hoi.every((c) => muc[c.muc] && c.cau)) ? 'CAU_HOI_SAI' : null);

const duStory = (d) => d.user_stories.length > 0 && d.user_stories.every((s) => d.acceptance_criteria.filter((a) => a.story === s.id).length >= 2);

/**
 * hoiKhach(cau_hoi) trả về lời khách. Đó có thể là người thật gõ ở bàn phím hoặc kịch bản.
 * muc, prompt, duBai cho phép bản nâng cấp dùng lại đúng vòng lặp này với bộ mục và cách viết khác.
 */
export async function thuThap(yeuCau, { mt, hoiKhach, toiDaVong = 5, hanMs = 30 * 60_000, muc = MUC, prompt = PROMPT, duBai = duStory }) {
  const kiem = taoKiem(muc);
  const loiKhach = [yeuCau], hoiThoai = [`Khách: ${yeuCau}`], biet = {}, t0 = Date.now();
  let phanHoi = '';
  const thieu = () => Object.keys(muc).filter((m) => !biet[m]);
  const dung = (ly_do, them = {}) => {
    const kq = { trang_thai: ly_do === 'du_thong_tin' ? 'hoan_thanh' : 'dung', ly_do_dung: ly_do, can_ba: ly_do !== 'du_thong_tin', da_biet: biet, con_thieu: thieu(), ...them };
    mt.ghi({ event: 'ket_thuc', ly_do_dung: ly_do, so_vong: kq.so_vong, con_thieu: kq.con_thieu, token: mt.ns.daDung });
    return kq;
  };
  for (let vong = 1; vong <= toiDaVong; vong++) {
    if (Date.now() - t0 > hanMs) return dung('het_thoi_gian', { so_vong: vong - 1 });
    let d;
    try {
      d = await mt.goi({ vai: 'thu_thap', system: prompt, user: `<hoi_thoai>\n${hoiThoai.join('\n')}\n</hoi_thoai>\n<con_thieu>${thieu().join(', ')}</con_thieu>${phanHoi}`, kiem, maxOut: 3000 });
    } catch (e) { return dung(e.code === 'BUDGET_EXHAUSTED' || e.code === 'COST_EXHAUSTED' ? 'het_ngan_sach' : 'loi_model', { so_vong: vong, loi: e.code }); }
    const biLoai = [];
    for (const t of d.thong_tin) {
      if (!muc[t.muc]) continue;
      if (coTrong(t.trich, loiKhach.join('\n'))) biet[t.muc] = { gia_tri: t.gia_tri, trich: t.trich }; else biLoai.push(t.muc);
    }
    mt.ghi({ event: 'danh_gia', vong, hanh_dong: d.hanh_dong, ly_do: d.ly_do, da_biet: Object.keys(biet), con_thieu: thieu(), trich_bi_loai: biLoai });
    phanHoi = '';
    if (d.hanh_dong === 'viet') {
      if (!thieu().length && duBai(d)) return dung('du_thong_tin', { so_vong: vong, user_stories: d.user_stories, acceptance_criteria: d.acceptance_criteria });
      phanHoi = `\n<chuong_trinh_tu_choi>${thieu().length ? `Chưa viết được, còn thiếu: ${thieu().join(', ')}. Trích dẫn phải đúng nguyên văn lời khách.` : 'Mỗi story cần ít nhất 2 acceptance criteria.'}</chuong_trinh_tu_choi>`;
      continue;
    }
    if (vong === toiDaVong) return dung('cham_gioi_han_vong', { so_vong: vong, cau_hoi_cho_ba: d.cau_hoi });
    const tl = await hoiKhach(d.cau_hoi);
    mt.ghi({ event: 'hoi_khach', vong, cau_hoi: d.cau_hoi, tra_loi: tl });
    loiKhach.push(tl);
    hoiThoai.push(`BA: ${d.cau_hoi.map((c) => c.cau).join(' ')}`, `Khách: ${tl}`);
  }
  return dung('cham_gioi_han_vong', { so_vong: toiDaVong });
}
