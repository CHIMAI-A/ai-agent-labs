// Các agent con: mỗi agent một file prompt, một ngữ cảnh riêng, không có tool, cùng một khuôn đầu ra.
import { coTrong, docFile, kiemKhuon } from './chung.js';
import { LoiGoi } from './goi.js';

/** Một phiên Claude riêng cho mỗi cột, nên các agent chạy song song không thấy việc của nhau. */
export const HOP = { nghiep_vu: 'w1', quy_tac: 'w2', user_story: 'w2', tieu_chi: 'w3', test_case: 'w3', anh_huong: 'w4', rui_ro: 'w4' };
export const hop = (vai) => HOP[vai] ?? 'chinh';
/** Câu trích lấy từ đâu: id tài liệu, hoặc tên phần đầu vào. Code ghi, không hỏi model, để agent sau biết ý nào là của khách. */
export const timNguon = (trich, dauVao) => {
  if (typeof dauVao === 'string') return 'tài liệu yêu cầu';
  const tl = (dauVao.tai_lieu ?? []).find((t) => coTrong(trich, t.noi_dung));
  const co = (k) => dauVao[k] && coTrong(trich, typeof dauVao[k] === 'string' ? dauVao[k] : JSON.stringify(dauVao[k]));
  return co('yeu_cau') ? 'yêu cầu của khách' : tl ? `tài liệu hiện hành ${tl.id}, ngày ${tl.ngay}` : co('ket_qua_truoc') ? 'kết quả agent trước' : 'phiếu giao việc';
};
/** Giả lỗi cho một vai, để thử việc cô lập lỗi. */
export const gayLoi = (llm, vaiHong, code = 'HTTP_503') => async (q, o) => { if (q.vai === vaiHong) throw new LoiGoi(code, { retryable: code !== 'HTTP_400' }); return llm(q, o); };

export async function chayTho(vai, dauVao, { goi, ghi }) {
  const vanBan = typeof dauVao === 'string' ? dauVao : JSON.stringify(dauVao, null, 1);
  const d = await goi({ vai, system: docFile(`prompts/${vai}.md`), user: vanBan, maxOut: 3000,
    kiem: (x) => kiemKhuon(x, { ket_qua: 'array', cau_hoi: 'array' }) ?? (x.ket_qua.length && x.ket_qua.every((k) => k.id && k.noi_dung && k.trich) ? null : 'KET_QUA_SAI') });
  const chu = typeof dauVao === 'string' ? dauVao : Object.values(dauVao).map((v) => (typeof v === 'string' ? v : JSON.stringify(v))).join('\n');
  const loai = d.ket_qua.filter((k) => !coTrong(k.trich, chu));
  if (loai.length) ghi({ event: 'loai_vi_khong_co_can_cu', vai, ds: loai.map((k) => ({ id: k.id, trich: k.trich })) });
  return { ket_qua: d.ket_qua.filter((k) => !loai.includes(k)).map((k) => ({ ...k, nguon: timNguon(k.trich, dauVao) })), cau_hoi: d.cau_hoi, bi_loai: loai.length };
}

const TONG_HOP = `Bạn là người điều phối, gộp kết quả của các agent con thành một tài liệu thống nhất cho BA.
- Mọi mã kết quả phải xuất hiện ít nhất một lần trong "tu". Hai kết quả trùng ý thì gộp thành một dòng và ghi cả hai mã.
- Chỉ dùng ý có trong kết quả của agent con. Không thêm ý mới.
- "nguon" cho biết ý đó từ khách hay từ tài liệu hiện hành. Ý từ tài liệu hiện hành là quy định đang áp dụng, ghi rõ tên tài liệu.
- Hai kết quả trái nhau thì không tự chọn, ghi vào cau_hoi_mo.
- Gộp các câu hỏi trùng nhau vào cau_hoi_mo.
- Phần nào bị hỏng thì nêu tên trong phan_thieu.
Chỉ trả JSON: {"tieu_de":"...","tom_tat":"...","muc":[{"ten":"...","dong":[{"noi_dung":"...","tu":["BA1"]}]}],"cau_hoi_mo":["..."],"phan_thieu":["..."]}`;
export async function tongHop(yeuCau, phan, hong, { goi }) {
  const ma = new Set(Object.values(phan).flatMap((p) => p.ket_qua.map((k) => k.id)));
  return goi({ vai: 'tong_hop', system: TONG_HOP, user: JSON.stringify({ yeu_cau: yeuCau, ket_qua: phan, phan_hong: hong }, null, 1), maxOut: 5000, kiem: (d) => {
    const s = kiemKhuon(d, { tieu_de: 'string', tom_tat: 'string', muc: 'array', cau_hoi_mo: 'array', phan_thieu: 'array' }); if (s) return s;
    const dung = d.muc.flatMap((m) => m.dong.flatMap((x) => x.tu)); const thieu = [...ma].filter((x) => !dung.includes(x)), la = dung.filter((x) => !ma.has(x));
    return thieu.length ? `BO_SOT_${thieu.join('_')}` : la.length ? `MA_LA_${la.join('_')}` : hong.some((h) => !d.phan_thieu.join(' ').includes(h)) ? 'KHONG_NEU_PHAN_HONG' : null;
  } });
}
export const raMarkdown = (d) => `# ${d.tieu_de}\n\n${d.tom_tat}\n\n${d.muc.map((m) => `## ${m.ten}\n\n${m.dong.map((x) => `- ${x.noi_dung} _(${x.tu.join(', ')})_`).join('\n')}`).join('\n\n')}\n\n## Câu hỏi còn mở\n\n${d.cau_hoi_mo.map((x) => `- ${x}`).join('\n') || '- Không có'}\n${d.phan_thieu.length ? `\n## Phần chưa có\n\n${d.phan_thieu.map((x) => `- ${x}`).join('\n')}\n` : ''}`;
