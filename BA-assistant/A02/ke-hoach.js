// A02. Kế hoạch 5 bước, trạng thái nằm trong file. Tắt giữa chừng thì chạy tiếp, bước đã xong không làm lại.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { kiemKhuon } from '../src/chung.js';

export const BUOC = [
  { ma: 'stakeholder', viec: 'Xác định các bên liên quan và mối quan tâm của họ', can: [], xong_khi: 'Có ít nhất 3 bên' },
  { ma: 'business_rules', viec: 'Liệt kê quy tắc nghiệp vụ của đặt hàng, thanh toán và huỷ đơn', can: [], xong_khi: 'Mỗi nhóm đặt hàng, thanh toán, huỷ đơn có ít nhất một quy tắc' },
  { ma: 'user_flow', viec: 'Vẽ luồng người dùng bằng các bước đánh số, gồm một nhánh lỗi', can: ['stakeholder'], xong_khi: 'Có nhánh lỗi' },
  { ma: 'user_story', viec: 'Viết user story dựa trên bên liên quan, quy tắc và luồng', can: ['stakeholder', 'business_rules', 'user_flow'], xong_khi: 'Ít nhất 3 story' },
  { ma: 'acceptance_criteria', viec: 'Viết acceptance criteria cho từng user story', can: ['business_rules', 'user_story'], xong_khi: 'Mỗi story có ít nhất một tiêu chí' },
];
const PROMPT = `Bạn là BA, làm đúng một bước trong kế hoạch phân tích yêu cầu. Chỉ dùng yêu cầu gốc, câu trả lời của khách và kết quả các bước trước. Không tự nghĩ ra quy tắc hay con số.
Nếu yêu cầu gốc nói rõ một thông tin mà bước này bắt buộc phải có là chưa chốt, và khách chưa trả lời, thì để ket_qua rỗng và ghi câu hỏi vào "thieu". Nếu đủ thì "thieu" là null.
Chỉ trả JSON: {"ket_qua":[{"id":"...","noi_dung":"..."}],"thieu":null|"câu hỏi cho khách"}`;
const kiem = (d) => kiemKhuon(d, { ket_qua: 'array', thieu: 'any' }) ?? (!d.thieu && !(d.ket_qua.length && d.ket_qua.every((x) => x.id && x.noi_dung)) ? 'KET_QUA_RONG' : null);

const luu = (f, tt) => { mkdirSync(dirname(f), { recursive: true }); writeFileSync(`${f}.tam`, JSON.stringify(tt, null, 1)); renameSync(`${f}.tam`, f); };

/** tatSau: tên bước sẽ bị tắt đột ngột sau khi model trả lời mà chưa kịp lưu. Chỉ dùng để thử. */
export async function chayKeHoach(file, { mt, yeuCau, traLoi = {}, tatSau, tat = () => process.exit(137) }) {
  const cu = existsSync(file);
  const tt = cu ? JSON.parse(readFileSync(file, 'utf8')) : { muc_tieu: yeuCau, tra_loi: {}, buoc: Object.fromEntries(BUOC.map((b) => [b.ma, { trang_thai: 'Pending', lan_chay: 0 }])) };
  const doi = (ma, trang_thai, them = {}) => { const tu = tt.buoc[ma].trang_thai; Object.assign(tt.buoc[ma], { trang_thai, luc: new Date().toISOString() }, them); luu(file, tt); mt.ghi({ event: 'trang_thai', buoc: ma, tu, den: trang_thai, ...(them.cau_hoi && { cau_hoi: them.cau_hoi }) }); };
  mt.ghi({ event: cu ? 'khoi_phuc' : 'tao_ke_hoach', trang_thai: Object.fromEntries(Object.entries(tt.buoc).map(([k, v]) => [k, v.trang_thai])) });
  for (const [ma, tl] of Object.entries(traLoi)) if (tt.buoc[ma]?.trang_thai === 'Blocked') { tt.tra_loi[ma] = { hoi: tt.buoc[ma].cau_hoi, dap: tl }; doi(ma, 'Pending', { cau_hoi: undefined }); }
  for (const b of BUOC) {
    const s = tt.buoc[b.ma];
    if (s.trang_thai === 'Done') { mt.ghi({ event: 'bo_qua', buoc: b.ma, vi: 'đã Done' }); continue; }
    if (s.trang_thai === 'Blocked') { mt.ghi({ event: 'bo_qua', buoc: b.ma, vi: 'đang Blocked' }); continue; }
    const cho = b.can.filter((c) => tt.buoc[c].trang_thai !== 'Done');
    if (cho.length) { mt.ghi({ event: 'bo_qua', buoc: b.ma, vi: `chờ ${cho.join(', ')}` }); continue; }
    // In Progress nghĩa là lần trước bị tắt giữa chừng. Bước chỉ sinh chữ, không có tác dụng phụ, nên làm lại an toàn.
    doi(b.ma, 'In Progress', { lan_chay: s.lan_chay + 1 });
    const d = await mt.goi({ vai: 'ke_hoach', system: PROMPT, kiem, maxOut: 3000, user: JSON.stringify({ yeu_cau_goc: tt.muc_tieu, khach_tra_loi: tt.tra_loi, buoc: b.ma, viec: b.viec, xong_khi: b.xong_khi, ket_qua_buoc_truoc: Object.fromEntries(b.can.map((c) => [c, tt.buoc[c].ket_qua])) }, null, 1) });
    if (tatSau === b.ma) { mt.ghi({ event: 'bi_tat_dot_ngot', buoc: b.ma, chua_luu: true }); return tat(); }
    if (d.thieu) doi(b.ma, 'Blocked', { cau_hoi: d.thieu }); else doi(b.ma, 'Done', { ket_qua: d.ket_qua });
  }
  const dem = Object.groupBy(Object.values(tt.buoc), (x) => x.trang_thai);
  mt.ghi({ event: 'ket_thuc', xong: dem.Done?.length ?? 0, tong: BUOC.length, token: mt.ns.daDung });
  return tt;
}
export const bang = (tt) => `| Bước | Cần trước | Xong khi | Trạng thái | Số lần chạy |\n|---|---|---|---|---|\n${BUOC.map((b) => `| ${b.ma} | ${b.can.join(', ') || '-'} | ${b.xong_khi} | ${tt.buoc[b.ma].trang_thai} | ${tt.buoc[b.ma].lan_chay} |`).join('\n')}\n`;
