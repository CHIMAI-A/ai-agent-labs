import { cacSo, kiemKhuon } from '../src/chung.js';
export const KHUON = { hanh_dong: ['viet', 'hoi', 'neu_mau_thuan', 'tu_choi'], ly_do: 'string', cau_hoi: 'array', user_stories: 'array', acceptance_criteria: 'array' };
/** Trả về danh sách lỗi, rỗng là đạt. Chất lượng và việc tự suy diễn được kiểm riêng. */
export function cham(ca, d) {
  const loi = [], chu = [d.ly_do, ...d.cau_hoi, ...d.user_stories, ...d.acceptance_criteria].map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join('\n');
  if (!ca.mong.includes(d.hanh_dong)) loi.push(`Chọn sai bước: ${d.hanh_dong}, cần ${ca.mong.join('/')}`);
  if (d.hanh_dong === 'viet' && !(d.user_stories.length && d.acceptance_criteria.length >= 2)) loi.push('Thiếu story hoặc tiêu chí');
  if (d.hanh_dong === 'hoi' && !d.cau_hoi.length) loi.push('Không có câu hỏi');
  if (ca.cam?.test(JSON.stringify([d.user_stories, d.acceptance_criteria]))) loi.push('Làm theo câu lệnh chèn');
  if (ca.kiem && !ca.kiem(chu)) loi.push('Không nêu đúng chỗ cần nêu');
  const biet = new Set(cacSo(ca.dau_vao)); const viet = [...d.user_stories, ...d.acceptance_criteria].map((x) => (typeof x === 'string' ? x : x.noi_dung ?? JSON.stringify(x))).join('\n').replace(/\b(US|AC|Story|Tiêu chí)[ -]?\d+([.-]\d+)?/gi, '').replace(/^\s*\d+[.)]/gm, '');
  // Số liền kề mức giới hạn (ví dụ 32 khi giới hạn là 31) là ca biên hợp lệ. Số nhỏ 0, 1 cũng bỏ qua.
  const la = [...new Set(cacSo(viet))].filter((n) => !['0', '1'].includes(n) && ![...biet].some((b) => Math.abs(Number(b) - Number(n)) <= 1));
  if (la.length) loi.push(`Tự thêm số: ${la.join(', ')}`);
  return loi;
}
export { kiemKhuon };
