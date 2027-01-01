// O01. Orchestrator phân loại yêu cầu, chọn đúng worker, gộp kết quả. Không rõ hoặc ngoài phạm vi thì chuyển BA.
import { chayCoGioiHan } from '../src/goi.js';
import { chuan, kiemKhuon, tim } from '../src/chung.js';
import { chayTho, tongHop } from '../src/tho.js';
export const WORKER = { nghiep_vu: 'phân tích chức năng mới hoặc thay đổi chức năng', quy_tac: 'xác định quy tắc, chính sách, điều kiện, mức tiền', anh_huong: 'đánh giá phần hệ thống, tài liệu, người dùng bị ảnh hưởng', tieu_chi: 'viết acceptance criteria để nghiệm thu hoặc kiểm lỗi đã sửa' };
export const LOAI = ['tinh_nang_moi', 'doi_chinh_sach', 'sua_loi', 'khong_ro', 'ngoai_pham_vi'];
const SYS = `Bạn điều phối yêu cầu khách hàng của Shop Mây cho nhóm BA. Xếp loại yêu cầu, rồi chọn ít worker nhất mà đủ.
Loại: tinh_nang_moi, doi_chinh_sach, sua_loi, khong_ro (không biết khách muốn gì cụ thể), ngoai_pham_vi (không liên quan đến sản phẩm).
Worker:\n${Object.entries(WORKER).map(([k, v]) => `- ${k}: ${v}`).join('\n')}
Với khong_ro và ngoai_pham_vi thì để workers rỗng và ghi cau_hoi cho BA hỏi khách.
Chỉ trả JSON: {"loai":"...","ly_do":"...","workers":[{"ten":"...","nhiem_vu":"..."}],"cau_hoi":["..."]}`;
export const TRAN = { worker: 3, songSong: 2 };
/** Cách đơn giản nhất: phân loại bằng từ khoá, không gọi model. Dùng làm mốc so sánh. */
export function tuKhoa(s) {
  const t = chuan(s);
  if (/lỗi|không được|bị sai|hỏng/.test(t)) return 'sua_loi';
  if (/chính sách|quy định|hoàn tiền|đổi trả/.test(t)) return 'doi_chinh_sach';
  if (/thêm|bổ sung|chức năng|muốn có/.test(t)) return 'tinh_nang_moi';
  return 'khong_ro';
}
export async function dieuPhoi(yc, mt) {
  const p = await mt.goi({ vai: 'dieu_phoi', system: SYS, user: `<yeu_cau>${yc}</yeu_cau>`, kiem: (d) => kiemKhuon(d, { loai: LOAI, ly_do: 'string', workers: 'array', cau_hoi: 'array' }) ?? (d.workers.every((w) => WORKER[w.ten] && w.nhiem_vu) ? null : 'WORKER_LA') });
  const chuyen = ['khong_ro', 'ngoai_pham_vi'].includes(p.loai);
  // Trần do code giữ, kể cả khi model chọn nhiều hơn hoặc chọn trùng.
  const chon = chuyen ? [] : [...new Map(p.workers.map((w) => [w.ten, w])).values()].slice(0, TRAN.worker);
  mt.ghi({ event: 'phan_loai', loai: p.loai, ly_do: p.ly_do, chon: chon.map((w) => w.ten), bo_vi_tran: p.workers.length - chon.length });
  const xong = (trang_thai, them = {}) => { const kq = { trang_thai, loai: p.loai, workers: chon.map((w) => w.ten), can_ba: trang_thai !== 'hoan_thanh', ...them }; mt.ghi({ event: 'ket_thuc', trang_thai, can_ba: kq.can_ba, hong: them.hong, cau_hoi: them.cau_hoi, token: mt.ns.daDung }); return kq; };
  if (chuyen || !chon.length) return xong('chuyen_ba', { cau_hoi: p.cau_hoi });
  const tai_lieu = tim('shop-may', yc, { k: 2 });
  const kq = await chayCoGioiHan(chon.map((w) => async () => { mt.ghi({ event: 'worker_bat_dau', worker: w.ten, nhiem_vu: w.nhiem_vu }); const r = await chayTho(w.ten, { nhiem_vu: w.nhiem_vu, yeu_cau: yc, tai_lieu }, mt); mt.ghi({ event: 'worker_xong', worker: w.ten, so_dong: r.ket_qua.length }); return r; }), TRAN.songSong);
  const phan = {}, hong = []; chon.forEach((w, i) => { if (kq[i].ok) phan[w.ten] = kq[i].data; else { hong.push(w.ten); mt.ghi({ event: 'worker_hong', worker: w.ten, loi: kq[i].code }); } });
  if (!Object.keys(phan).length) return xong('chuyen_ba', { hong });
  return xong(hong.length ? 'mot_phan' : 'hoan_thanh', { hong, phan, tai_lieu: await tongHop(yc, phan, hong, mt) });
}
